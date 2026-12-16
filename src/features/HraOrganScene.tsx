import { useGLTF } from '@react-three/drei'
import { useEffect, useMemo } from 'react'
import {
  Box3,
  Color,
  DoubleSide,
  Matrix4,
  Mesh,
  Plane,
  Vector3,
  type BufferGeometry,
} from 'three'
import { SectionCap } from '../components/SectionCap'
import { frameFromBounds, type ModelFrame } from '../core/framing'
import { HRA_ORGANS, type HraOrganSpec, type HraPartSpec } from '../core/hra-organs'
import { getTissueBumpMap } from '../core/materials'
import { visibleMeshRaycast } from '../core/picking'
import { sectionCoordinate, sectionNormal, type Section } from '../core/section'
import { resolveQuality, useExplorer } from '../core/store'

interface BakedPartMesh {
  key: string
  part: HraPartSpec
  geometry: BufferGeometry
  center: Vector3
}

interface PreparedOrgan {
  meshes: BakedPartMesh[]
  frame: ModelFrame
}

const DEFAULT_FRAME: ModelFrame = { center: [0, 0, 0], size: [2.2, 2.2, 1.5] }

function flipGeometryX(geo: BufferGeometry): void {
  const pos = geo.getAttribute('position')
  for (let i = 0; i < pos.count; i++) {
    pos.setX(i, -pos.getX(i))
  }
  pos.needsUpdate = true
  const index = geo.index
  if (index) {
    for (let i = 0; i + 2 < index.count; i += 3) {
      const b = index.getX(i + 1)
      const c = index.getX(i + 2)
      index.setX(i + 1, c)
      index.setX(i + 2, b)
    }
    index.needsUpdate = true
  } else {
    const arr = pos.array as Float32Array
    for (let i = 0; i + 8 < arr.length; i += 9) {
      for (let k = 0; k < 3; k++) {
        const tmp = arr[i + 3 + k]!
        arr[i + 3 + k] = arr[i + 6 + k]!
        arr[i + 6 + k] = tmp
      }
    }
  }
  geo.computeVertexNormals()
}

interface Props {
  spec: HraOrganSpec
  selected: string
  hidden?: ReadonlySet<string>
  dimOthers?: boolean
  isolated?: boolean
  explosion?: number
  realistic?: boolean
  ghostOuter?: boolean
  section: Section | null
  sliceOuterOnly?: boolean
  flipX?: boolean
  onSelect: (partId: string) => void
  onFrameChange?: (frame: ModelFrame) => void
}

export function HraOrganScene({
  spec,
  selected,
  hidden,
  dimOthers = false,
  isolated = false,
  explosion = 0,
  realistic = true,
  ghostOuter = false,
  section,
  sliceOuterOnly = false,
  flipX = false,
  onSelect,
  onFrameChange,
}: Props) {
  const { scene } = useGLTF(spec.file, false, true)
  const tier = resolveQuality(useExplorer(s => s.quality))

  const prepared: PreparedOrgan = useMemo(() => {
    scene.updateMatrixWorld(true)
    const box = new Box3()
    const rawMeshes: { part: HraPartSpec; mesh: Mesh; key: string }[] = []

    for (const part of spec.parts) {
      for (const meshName of part.meshNames) {
        const obj = scene.getObjectByName(meshName)
        if (obj instanceof Mesh) {
          box.expandByObject(obj)
          rawMeshes.push({ part, mesh: obj, key: `${part.id}:${meshName}` })
        }
      }
    }

    if (box.isEmpty()) {
      return { meshes: [], frame: DEFAULT_FRAME }
    }

    const rawCenter = box.getCenter(new Vector3())
    const rawSize = box.getSize(new Vector3())
    const scale = 2.2 / Math.max(rawSize.x, rawSize.y, rawSize.z, 0.001)
    const normMatrix = new Matrix4()
      .makeRotationY(spec.defaultRotationY ?? 0)
      .multiply(new Matrix4().makeScale(scale, scale, scale))
      .multiply(new Matrix4().makeTranslation(-rawCenter.x, -rawCenter.y, -rawCenter.z))

    const totalBox = new Box3()
    const meshes: BakedPartMesh[] = rawMeshes.map(({ part, mesh, key }) => {
      const geo = mesh.geometry.clone()
      const bakedMatrix = new Matrix4().copy(normMatrix).multiply(mesh.matrixWorld)
      if (part.shellScale && part.shellScale !== 1) {
        geo.applyMatrix4(new Matrix4().makeScale(part.shellScale, part.shellScale, part.shellScale).multiply(bakedMatrix))
      } else {
        geo.applyMatrix4(bakedMatrix)
      }
      if (flipX) flipGeometryX(geo)
      geo.computeBoundingBox()
      const partBox = geo.boundingBox ?? new Box3()
      totalBox.union(partBox)
      return {
        key,
        part,
        geometry: geo,
        center: partBox.getCenter(new Vector3()),
      }
    })

    const frame = totalBox.isEmpty()
      ? DEFAULT_FRAME
      : frameFromBounds(
          [totalBox.min.x, totalBox.min.y, totalBox.min.z],
          [totalBox.max.x, totalBox.max.y, totalBox.max.z],
        )

    return { meshes, frame }
  }, [scene, spec, flipX])

  useEffect(() => {
    onFrameChange?.(prepared.frame)
  }, [prepared.frame, onFrameChange])

  useEffect(() => {
    return () => {
      for (const item of prepared.meshes) {
        item.geometry.dispose()
      }
    }
  }, [prepared])

  const planes = useMemo(
    () =>
      section
        ? [
            new Plane(
              new Vector3(...sectionNormal(section.axis)),
              sectionCoordinate(prepared.frame, section),
            ),
          ]
        : [],
    [section, prepared.frame],
  )

  const identity = useMemo(() => new Matrix4(), [])
  const frameCenter = useMemo(
    () => new Vector3(...prepared.frame.center),
    [prepared.frame],
  )

  const matrices = useMemo(() => {
    if (!explosion) return null
    return prepared.meshes.map(item => {
      const dir = item.center.clone().sub(frameCenter)
      if (dir.lengthSq() < 0.0001) return identity
      dir.normalize().multiplyScalar(0.32 * explosion)
      return new Matrix4().makeTranslation(dir.x, dir.y, dir.z)
    })
  }, [explosion, prepared.meshes, frameCenter, identity])

  const hasSelection = Boolean(selected) && spec.parts.some(p => p.id === selected)

  const capItems = useMemo(
    () =>
      prepared.meshes.map((item, i) => {
        const isHidden =
          Boolean(hidden?.has(item.part.id)) ||
          (isolated && hasSelection && item.part.id !== selected)
        const isSelected = hasSelection && item.part.id === selected
        const isGhosted = ghostOuter && Boolean(item.part.outerWall) && !isolated && !isSelected
        const isClipped = Boolean(section) && !isGhosted && (!sliceOuterOnly || Boolean(item.part.outerWall))
        const dimmed = dimOthers && hasSelection && !isolated && !isSelected
        return {
          id: item.key,
          geometry: item.geometry,
          matrix: matrices?.[i] ?? identity,
          color: isSelected
            ? '#43b89f'
            : realistic
              ? item.part.cutColor
              : '#' + new Color(item.part.eduColor).lerp(new Color('#3a252a'), 0.25).getHexString(),
          visible:
            !isHidden &&
            isClipped &&
            !dimmed &&
            !(item.part.id === 'Renal capsule' && !isolated && !isSelected),
        }
      }),
    [prepared.meshes, matrices, identity, hidden, isolated, hasSelection, selected, section, sliceOuterOnly, dimOthers, realistic, ghostOuter],
  )

  return (
    <group>
      {prepared.meshes.map((item, i) => {
        const isHidden =
          Boolean(hidden?.has(item.part.id)) ||
          (isolated && hasSelection && item.part.id !== selected)
        if (isHidden) return null
        const partIdx = spec.parts.indexOf(item.part)
        const isSelected = hasSelection && item.part.id === selected
        const isGhosted = ghostOuter && Boolean(item.part.outerWall) && !isolated && !isSelected
        const dimmed = dimOthers && hasSelection && !isolated && !isSelected
        const isEnvelope = item.part.id === 'Renal capsule' && !isolated && !isSelected
        const clipped = !isGhosted && (!sliceOuterOnly || Boolean(item.part.outerWall))
        const baseColor = realistic ? item.part.color : item.part.eduColor
        const bump = realistic && tier !== 'low' ? getTissueBumpMap(item.part.bumpKind) : null
        const transparent = dimmed || isGhosted || isEnvelope
        const opacity = dimmed ? 0.16 : isGhosted ? 0.18 : isEnvelope ? 0.24 : 1
        return (
          <mesh
            key={item.key}
            name={item.part.id}
            geometry={item.geometry}
            matrix={matrices?.[i] ?? identity}
            matrixAutoUpdate={false}
            raycast={visibleMeshRaycast}
            onDoubleClick={e => {
              if (e.delta > 6) return
              e.stopPropagation()
              onSelect(item.part.id)
            }}
          >
            <meshStandardMaterial
              color={isSelected ? '#57d9bd' : baseColor}
              emissive={isSelected ? '#16483d' : '#000000'}
              emissiveIntensity={0.38}
              side={DoubleSide}
              roughness={realistic ? 0.56 : 0.48}
              metalness={0.02}
              {...(spec.id === 'kidney'
                ? { polygonOffset: true, polygonOffsetFactor: partIdx * 0.6, polygonOffsetUnits: partIdx }
                : {})}
              {...(bump ? { bumpMap: bump, bumpScale: 0.008 } : {})}
              transparent={transparent}
              opacity={opacity}
              depthWrite={!transparent}
              clippingPlanes={clipped ? planes : []}
            />
          </mesh>
        )
      })}
      <SectionCap items={capItems} section={section} frame={prepared.frame} />
    </group>
  )
}

export function preloadHraOrgans(): void {
  Object.values(HRA_ORGANS).forEach(spec => useGLTF.preload(spec.file))
}
