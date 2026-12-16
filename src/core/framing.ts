import type { Point3 } from './types'
export interface ModelFrame {center:Point3;size:Point3}
export function frameFromBounds(min:Point3,max:Point3):ModelFrame{
 return {center:[(min[0]+max[0])/2,(min[1]+max[1])/2,(min[2]+max[2])/2],size:[Math.max(max[0]-min[0],.001),Math.max(max[1]-min[1],.001),Math.max(max[2]-min[2],.001)]}
}
export function cameraDistance(size:Point3,aspect:number,fov=35,margin=1.10){
 const tangent=Math.tan(fov*Math.PI/360)
 return Math.max(size[1]/(2*tangent),size[0]/(2*tangent*Math.max(aspect,.1)))*margin+size[2]/2
}
export const FULL_BODY_FRAME:ModelFrame={center:[0,.855,0],size:[.68,1.71,.294]}
