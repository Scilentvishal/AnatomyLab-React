import { SphereGeometry, RingGeometry, type BufferGeometry } from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
// Teaching shell: rear outer wall, inner wall and the visible cut rim.
// Not an anatomical scan; wall thickness is a relative schematic representation.
export function chamberShell(thickness=.18,segments=24):BufferGeometry{
 const inner=Math.max(.35,1-thickness)
 const outer=new SphereGeometry(1,segments,16,Math.PI,Math.PI)
 const cavity=new SphereGeometry(inner,segments,16,Math.PI,Math.PI)
 const rim=new RingGeometry(inner,1,segments*2)
 const merged=mergeGeometries([outer,cavity,rim])
 outer.dispose();cavity.dispose();rim.dispose()
 if(!merged)throw new Error('Chamber geometry could not be built')
 return merged
}
