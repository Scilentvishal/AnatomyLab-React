import {Mesh, type Intersection, type Raycaster} from 'three'
import type {Point3} from './types'
import {getAtlasPart,type AtlasPart} from './catalog'

/** Three's raycaster does not automatically honor every rendering visibility rule. */
export function isVisibleMeshHit(hit:Intersection):boolean {
 let node=hit.object
 while(node){
  if(!node.visible)return false
  if(!node.parent)break
  node=node.parent
 }
 if(!(hit.object instanceof Mesh))return true
 const material=Array.isArray(hit.object.material)
  ?hit.object.material[hit.face?.materialIndex??0]
  :hit.object.material
 if(!material?.visible||material.opacity<=.001)return false
 const planes=material.clippingPlanes
 if(!planes?.length)return true
 const clipped=(plane:(typeof planes)[number])=>plane.distanceToPoint(hit.point)<-1e-7
 return !(material.clipIntersection?planes.every(clipped):planes.some(clipped))
}

/** Filter before R3F deduplicates intersections, retaining visible surfaces behind cuts. */
export function visibleMeshRaycast(this:Mesh,raycaster:Raycaster,intersects:Intersection[]):void {
 if(!this.visible)return
 const start=intersects.length
 Mesh.prototype.raycast.call(this,raycaster,intersects)
 let write=start
 for(let read=start;read<intersects.length;read++){const hit=intersects[read]!;if(isVisibleMeshHit(hit))intersects[write++]=hit}
 intersects.length=write
}

/** Screen-space pick for the software renderer; reject degenerate or edge-on triangles. */
export function pointInScreenTriangle(x:number,y:number,p:[Point3,Point3,Point3]):boolean {
 const [a,b,c]=p
 const cross=(ax:number,ay:number,bx:number,by:number)=>ax*by-ay*bx
 const area=cross(b[0]-a[0],b[1]-a[1],c[0]-a[0],c[1]-a[1])
 if(!Number.isFinite(area)||Math.abs(area)<1e-8)return false
 if(x<Math.min(a[0],b[0],c[0])||x>Math.max(a[0],b[0],c[0])||y<Math.min(a[1],b[1],c[1])||y>Math.max(a[1],b[1],c[1]))return false
 const u=cross(x-a[0],y-a[1],c[0]-a[0],c[1]-a[1])/area
 const v=cross(b[0]-a[0],b[1]-a[1],x-a[0],y-a[1])/area
 return u>=0&&v>=0&&u+v<=1
}


/** A visible, nearest-first hit. Ghosted context should not intercept a solid part. */
export interface BodyHit {name:string;opacity:number}
export function pickBodyPart(hits:Iterable<BodyHit>):AtlasPart|undefined{
 let context:AtlasPart|undefined,skin:AtlasPart|undefined
 for(const hit of hits){
  if(hit.opacity<=.09)continue
  const part=getAtlasPart(hit.name)
  if(!part)continue
  // The body-wide skin shell is transparent context, not the organ below it.
  if(part.system==='integumentary'){skin??=part;continue}
  if(hit.opacity>=.6)return part
  context??=part
 }
 return context??skin
}

export function bodyHitFromIntersection(hit:Intersection):BodyHit{
 const mesh=hit.object
 const material=mesh instanceof Mesh?(Array.isArray(mesh.material)?mesh.material[hit.face?.materialIndex??0]:mesh.material):undefined
 return {name:mesh.name,opacity:material?.opacity??1}
}
