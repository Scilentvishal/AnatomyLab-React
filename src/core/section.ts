import type { ModelFrame } from './framing'
import type { Point3 } from './types'
export type SectionAxis='x'|'y'|'z'
export interface Section {axis:SectionAxis;depth:number}
export const DEFAULT_SECTION:Section={axis:'z',depth:50}
export const axisIndex=(axis:SectionAxis)=>axis==='x'?0:axis==='y'?1:2
export function sectionCoordinate(frame:ModelFrame,section:Section){
 const i=axisIndex(section.axis)
 return frame.center[i]+frame.size[i]*(.5-Math.max(0,Math.min(100,section.depth))/100)
}
export function sectionNormal(axis:SectionAxis):Point3{
 return axis==='x'?[-1,0,0]:axis==='y'?[0,-1,0]:[0,0,-1]
}
// Keep the portion at or below the selected coordinate; interpolate intersections.
export function clipTriangle(points:[Point3,Point3,Point3],axis:SectionAxis,coordinate:number):Point3[][]{
 const i=axisIndex(axis),polygon:Point3[]=[]
 for(let j=0;j<3;j++){
  const a=points[j]!,b=points[(j+1)%3]!,insideA=a[i]<=coordinate,insideB=b[i]<=coordinate
  if(insideA)polygon.push(a)
  if(insideA!==insideB){const t=(coordinate-a[i])/(b[i]-a[i]);polygon.push(a.map((v,k)=>v+(b[k]!-v)*t) as Point3)}
 }
 if(polygon.length<3)return []
 return polygon.length===3?[polygon]:[[polygon[0]!,polygon[1]!,polygon[2]!],[polygon[0]!,polygon[2]!,polygon[3]!]]
}
