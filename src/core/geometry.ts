import { SphereGeometry, RingGeometry, TorusGeometry, type BufferGeometry } from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'

function mergeParts(parts: BufferGeometry[]): BufferGeometry {
 const allIndexed = parts.every(p => p.index !== null)
 const normalized = allIndexed ? parts : parts.map(part => {
  const g = part.index ? part.toNonIndexed() : part.clone()
  if (g.getAttribute('uv')) g.deleteAttribute('uv')
  return g
 })
 const merged = mergeGeometries(normalized)
 parts.forEach(p => p.dispose())
 if (!allIndexed) normalized.forEach(p => p.dispose())
 if (!merged) throw new Error('Anatomical geometry could not be built')
 return merged
}

function sculpt(geo: BufferGeometry, fn: (x: number, y: number, z: number) => [number, number, number]): BufferGeometry {
 const pos = geo.getAttribute('position')
 for (let i = 0; i < pos.count; i++) {
  const [x, y, z] = fn(pos.getX(i), pos.getY(i), pos.getZ(i))
  pos.setXYZ(i, x, y, z)
 }
 pos.needsUpdate = true
 geo.computeVertexNormals()
 geo.computeBoundingBox()
 geo.computeBoundingSphere()
 return geo
}

// Teaching shell: rear outer wall, inner wall and the visible cut rim.
// Not an anatomical scan; wall thickness is a relative schematic representation.
export function chamberShell(thickness = .18, segments = 32): BufferGeometry {
 const inner = Math.max(.35, 1 - thickness)
 const outer = new SphereGeometry(1, segments, 22, Math.PI, Math.PI)
 const cavity = new SphereGeometry(inner, segments, 22, Math.PI, Math.PI)
 const rim = new RingGeometry(inner, 1, segments * 2)
 return mergeParts([outer, cavity, rim])
}

/** Tapered open-front ventricular chamber with broad base and pointed cardiac apex. */
export function ventricleShell(thickness = .22, segments = 32): BufferGeometry {
 return sculpt(chamberShell(thickness, segments), (x, y, z) => {
  if (y >= 0) return [x * (1 - 0.08 * y * y), y * 0.88, z]
  const t = Math.min(1, -y)
  const taperX = 1 - 0.64 * t * t
  const taperZ = 1 - 0.38 * t * t
  return [x * taperX, y * 1.08, z * taperZ]
 })
}

/** Fibrous annulus ring with delicate inward-pointing valve cusps. */
export function valveLeafletRing(cusps = 3, segments = 32): BufferGeometry {
 const annulus = new TorusGeometry(0.9, 0.13, 12, segments)
 annulus.rotateX(Math.PI / 2)
 const parts: BufferGeometry[] = [annulus]
 for (let i = 0; i < cusps; i++) {
  const angle = (i * Math.PI * 2) / cusps
  const flap = new SphereGeometry(0.46, 14, 10, 0, Math.PI, 0, Math.PI * 0.55)
  flap.scale(1.05, 0.34, 0.85)
  flap.rotateX(0.32)
  flap.rotateY(angle)
  flap.translate(Math.sin(angle) * 0.42, -0.08, Math.cos(angle) * 0.42)
  parts.push(flap)
 }
 const merged = mergeParts(parts)
 merged.computeVertexNormals()
 return merged
}

/** Open-front kidney-bean shell with convex lateral border and medial hilum indentation. */
export function beanShell(thickness = .22, segments = 36): BufferGeometry {
 return sculpt(chamberShell(thickness, segments), (x, y, z) => {
  const hilum = x > 0 ? 0.46 * Math.exp(-(y * y) * 3.4) * Math.min(1, x / 0.45) : 0
  const nx = (x < 0 ? x * 1.06 : x - hilum)
  return [nx, y * 1.06, z]
 })
}

/** Conical-domed lung lobe: narrow rounded apex, broad costal curve, concave diaphragmatic base. */
export function lungLobeShell(segments = 32): BufferGeometry {
 const base = new SphereGeometry(1, segments, 24)
 return sculpt(base, (x, y, z) => {
  const apexTaper = y > 0 ? 1 - 0.52 * Math.pow(y, 1.3) : 1 + 0.14 * Math.sin(Math.PI * (-y))
  const ny = y < -0.58 ? -0.58 - (y + 0.58) * 0.28 : y
  return [x * apexTaper, ny, z * apexTaper]
 })
}

/** Open-front J-shaped stomach pouch with superior fundus, greater/lesser curvatures, and pyloric taper. */
export function stomachShell(thickness = .16, segments = 32): BufferGeometry {
 return sculpt(chamberShell(thickness, segments), (x, y, z) => {
  const lesserIndent = x > 0 ? 0.24 * Math.exp(-y * y * 2.4) : 0
  const pylorusHook = y < -0.3 ? 0.42 * Math.pow(-y - 0.3, 1.15) : 0
  const fundusBulge = y > 0.15 && x < 0 ? 1.1 : 1
  const ny = y < -0.45 && x > 0 ? -0.45 - (y + 0.45) * 0.5 : y
  return [x * fundusBulge - lesserIndent + pylorusHook, ny, z * (y < -0.5 ? 0.72 : 1)]
 })
}
