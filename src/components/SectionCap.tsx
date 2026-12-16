import { useMemo } from 'react'
import {
  AlwaysStencilFunc,
  BackSide,
  DecrementWrapStencilOp,
  DoubleSide,
  FrontSide,
  IncrementWrapStencilOp,
  NotEqualStencilFunc,
  Plane,
  Vector3,
  ZeroStencilOp,
  type BufferGeometry,
  type Matrix4,
} from 'three'
import type { ModelFrame } from '../core/framing'
import { sectionCoordinate, sectionNormal, type Section } from '../core/section'
import { resolveQuality, useExplorer } from '../core/store'

export interface SectionCapItem {
  id: string
  geometry: BufferGeometry
  matrix: Matrix4
  color: string
  visible: boolean
}

interface Props {
  items: readonly SectionCapItem[]
  section: Section | null
  frame: ModelFrame
  baseOrder?: number
}

export function SectionCap({ items, section, frame, baseOrder = 12 }: Props) {
  const tier = resolveQuality(useExplorer(s => s.quality))

  const plane = useMemo(
    () =>
      section
        ? new Plane(new Vector3(...sectionNormal(section.axis)), sectionCoordinate(frame, section))
        : null,
    [section, frame.center.join(','), frame.size.join(',')],
  )

  if (!section || !plane || tier === 'low') return null

  const coord = sectionCoordinate(frame, section)
  const span = Math.max(...frame.size, 0.05) * 2.8
  const position: [number, number, number] =
    section.axis === 'x'
      ? [coord, frame.center[1], frame.center[2]]
      : section.axis === 'y'
        ? [frame.center[0], coord, frame.center[2]]
        : [frame.center[0], frame.center[1], coord]
  const rotation: [number, number, number] =
    section.axis === 'x'
      ? [0, Math.PI / 2, 0]
      : section.axis === 'y'
        ? [-Math.PI / 2, 0, 0]
        : [0, 0, 0]

  return (
    <group>
      {items.map((item, i) => {
        if (!item.visible) return null
        const order = baseOrder + i * 3
        return (
          <group key={item.id}>
            <mesh
              geometry={item.geometry}
              matrix={item.matrix}
              matrixAutoUpdate={false}
              renderOrder={order}
            >
              <meshBasicMaterial
                depthWrite={false}
                depthTest={false}
                colorWrite={false}
                stencilWrite
                stencilFunc={AlwaysStencilFunc}
                side={BackSide}
                stencilFail={IncrementWrapStencilOp}
                stencilZFail={IncrementWrapStencilOp}
                stencilZPass={IncrementWrapStencilOp}
                clippingPlanes={[plane]}
              />
            </mesh>
            <mesh
              geometry={item.geometry}
              matrix={item.matrix}
              matrixAutoUpdate={false}
              renderOrder={order + 1}
            >
              <meshBasicMaterial
                depthWrite={false}
                depthTest={false}
                colorWrite={false}
                stencilWrite
                stencilFunc={AlwaysStencilFunc}
                side={FrontSide}
                stencilFail={DecrementWrapStencilOp}
                stencilZFail={DecrementWrapStencilOp}
                stencilZPass={DecrementWrapStencilOp}
                clippingPlanes={[plane]}
              />
            </mesh>
            <mesh
              position={position}
              rotation={rotation}
              renderOrder={order + 2}
            >
              <planeGeometry args={[span, span]} />
              <meshStandardMaterial
                color={item.color}
                roughness={0.62}
                metalness={0.02}
                side={DoubleSide}
                stencilWrite
                stencilRef={0}
                stencilFunc={NotEqualStencilFunc}
                stencilFail={ZeroStencilOp}
                stencilZFail={ZeroStencilOp}
                stencilZPass={ZeroStencilOp}
              />
            </mesh>
          </group>
        )
      })}
    </group>
  )
}
