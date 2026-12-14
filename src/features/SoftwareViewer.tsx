import { useEffect,useMemo,useRef,useState } from 'react'
import { Box3, Color, Matrix4, Mesh, Vector3, Euler, Quaternion, SphereGeometry, CylinderGeometry, TorusGeometry, BoxGeometry, TubeGeometry, CatmullRomCurve3, type BufferGeometry, type Object3D } from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { MeshoptSimplifier } from 'meshoptimizer'
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js'
import { Minus, Plus, RotateCcw, Maximize2 } from 'lucide-react'
import { useExplorer } from '../core/store'
import { pointInScreenTriangle,pickBodyPart,type BodyHit } from '../core/picking'
import { chamberShell } from '../core/geometry'
import { clipTriangle,sectionCoordinate,type Section } from '../core/section'
import type { ModelFrame } from '../core/framing'
import {indicesForRanges,type TriangleRange} from '../core/subparts'
import type { Point3 } from '../core/types'
interface SoftwareSegment {id:string;meshId:string;ranges?:TriangleRange[];color:string;offset?:Point3}
interface SoftwareAsset {file:string; names?:string[]; opacity?:number; color?:string;segments?:SoftwareSegment[]}
interface Triangle {points:[Point3,Point3,Point3];name:string;color:string;alpha:number}
interface ScreenTriangle {points:[Point3,Point3,Point3];name:string;color:string;alpha:number;depth:number}
const CACHE=new Map<string,Promise<Object3D>>()
const TRIANGLE_CACHE=new Map<string,Promise<Triangle[]>>()
const PALETTE=new Map<string,string[]>()
function shadeColor(color:string,shade:number){let colors=PALETTE.get(color);if(!colors){colors=Array.from({length:10},(_,i)=>"#"+new Color(color).multiplyScalar(.55+i*.05).getHexString());PALETTE.set(color,colors)}return colors[Math.max(0,Math.min(9,Math.floor((shade-.55)/.05)))]!}
function loadModel(file:string){let item=CACHE.get(file);if(!item){const loader=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);item=loader.loadAsync('/models/'+file+'.glb').then(g=>g.scene);CACHE.set(file,item)}return item}
function colorFor(name:string,file:string):string{
 if(file==='skeletal')return '#d9cfb4'
 if(file==='integumentary')return '#8aaab7'
 if(file==='nervous')return '#e5b94d'
 if(file==='respiratory')return '#b88c9f'
 if(file==='other')return '#b8bc8c'
 if(file==='muscular')return '#b56e61'
 if(name.includes('vein')||name.includes('vena')||name.includes('pulmonary-arter'))return '#4c8cca'
 return name==='heart'?'#b75359':'#d25357'
}
async function collect(scene:Object3D,asset:SoftwareAsset,budget:number):Promise<Triangle[]>{
 await MeshoptSimplifier.ready
 const result:Triangle[]=[];scene.updateMatrixWorld(true)
 const items:{mesh:Mesh;name:string;indices:Uint32Array;color:string;offset:Point3}[]=[]
 const collectNode=(node:Mesh,name:string,ranges?:TriangleRange[],color?:string,offset:Point3=[0,0,0])=>{items.push({mesh:node,name,indices:indicesForRanges(node.geometry,ranges),color:color??asset.color??colorFor(node.name,asset.file),offset})}
 if(asset.segments){for(const segment of asset.segments){const node=scene.getObjectByName(segment.meshId);if(node instanceof Mesh)collectNode(node,segment.id,segment.ranges,segment.color,segment.offset)}}
 else scene.traverse(node=>{if(node instanceof Mesh&&(!asset.names||asset.names.includes(node.name)))collectNode(node,node.name)})
 const total=items.reduce((n,x)=>n+x.indices.length,0)
 for(const item of items){
 const node=item.mesh,attr=node.geometry.getAttribute('position'),count=item.indices.length
 const target=Math.min(count,Math.max(120,Math.floor(budget*count/Math.max(1,total))*3))
 let indices=item.indices
 if(MeshoptSimplifier.supported&&target<count){
  const positions=new Float32Array(attr.count*3)
  for(let i=0;i<attr.count;i++){positions[i*3]=attr.getX(i);positions[i*3+1]=attr.getY(i);positions[i*3+2]=attr.getZ(i)}
  try{const [simplified]=MeshoptSimplifier.simplify(indices,positions,3,target,.08,['Prune']);if(simplified.length>=3)indices=simplified}catch(error){console.warn('Could not simplify mesh',node.name,error)}
 }
 const p=new Vector3(),vertices=new Map<number,Point3>();const get=(i:number):Point3=>{const v=vertices.get(i);if(v)return v;p.fromBufferAttribute(attr,i).applyMatrix4(node.matrixWorld);const result:Point3=[p.x+item.offset[0],p.y+item.offset[1],p.z+item.offset[2]];vertices.set(i,result);return result}
 for(let i=0;i+2<indices.length;i+=3)result.push({points:[get(indices[i]!),get(indices[i+1]!),get(indices[i+2]!)],name:item.name,color:item.color,alpha:asset.opacity??1})
 }
 return result
}
export interface SoftwareShape {name:string;pos:Point3;scale:Point3;color:string;type?:'sphere'|'cylinder'|'torus'|'box'|'shell';rotation?:Point3;thickness?:number}
interface SoftwareTube {name:string;points:Point3[];color:string;radius:number}
interface Props{assets?:SoftwareAsset[];shapes?:SoftwareShape[];tubes?:SoftwareTube[];flow?:Point3[];frame?:ModelFrame;selectedName?:string;dimOthers?:boolean;onReset?:()=>void;onSelect?:(name:string)=>void;label?:string;isBody?:boolean;resetKey?:number;section?:Section|null;onHover?:((name:string)=>void)|undefined;identify?:boolean;hiddenNames?:readonly string[];sectionFrame?:ModelFrame}
export function SoftwareViewer({assets,shapes,tubes,flow,frame,selectedName,dimOthers=false,onReset,onSelect,label,isBody=false,resetKey=0,section,onHover,identify=false,hiddenNames=[],sectionFrame}:Props){
 const canvas=useRef<HTMLCanvasElement>(null),container=useRef<HTMLDivElement>(null),[loaded,setLoaded]=useState<Triangle[]>([]),[error,setError]=useState(false),[angle,setAngle]=useState(0),[pitch,setPitch]=useState(0),[zoom,setZoom]=useState(1),[center,setCenter]=useState<Point3|null>(null)
 const [overlay,setOverlay]=useState<{flow:Point3[];width:number;height:number}>({flow:[],width:1,height:1})
 const hits=useRef<ScreenTriangle[]>([]),drag=useRef<{x:number;y:number;angle:number;pitch:number;isMoving:boolean}|null>(null)
 const quality=useExplorer(s=>s.quality)
 const assetKey=JSON.stringify(assets??[])
 useEffect(()=>{if(!assets?.length){setLoaded([]);return}let active=true;setError(false);Promise.all(assets.map(a=>{const budget=Math.floor((quality==="efficient"?(isBody?22000:24000):(isBody?42000:60000))/assets.length),key=JSON.stringify([a,budget]);let item=TRIANGLE_CACHE.get(key);if(!item){item=loadModel(a.file).then(s=>collect(s,a,budget));if(TRIANGLE_CACHE.size>=20)TRIANGLE_CACHE.delete(TRIANGLE_CACHE.keys().next().value!);TRIANGLE_CACHE.set(key,item)}return item})).then(r=>{if(active)setLoaded(r.flat())}).catch(e=>{console.error('Software 3D asset load',e);if(active)setError(true)});return()=>{active=false}},[assetKey,quality,isBody])
 const frameKey=JSON.stringify(frame??null)
 useEffect(()=>{setAngle(0);setPitch(0);setCenter(frame?.center??null);setZoom(1)},[frameKey,resetKey])
 const shapeKey=JSON.stringify(shapes??[]),tubeKey=JSON.stringify(tubes??[]),flowKey=JSON.stringify(flow??[])
 const triangles=useMemo(()=>shapes!==undefined||tubes!==undefined?[...(shapes??[]).flatMap(s=>shapeTriangles(s)),...(tubes??[]).flatMap(t=>tubeTriangles(t))]:loaded,[shapeKey,tubeKey,loaded])
 const bounds=useMemo(()=>{const b=new Box3();const v=new Vector3();for(const t of triangles)for(const p of t.points)b.expandByPoint(v.set(...p));return b},[triangles])
 const sectionKey=JSON.stringify(section??null)
 const hiddenKey=JSON.stringify(hiddenNames),sectionFrameKey=JSON.stringify(sectionFrame??null)
 const cutTriangles=useMemo(()=>{const hidden=new Set(hiddenNames),visible=triangles.filter(t=>!hidden.has(t.name));if(!section||bounds.isEmpty())return visible;const actualFrame=sectionFrame??frame??{center:bounds.getCenter(new Vector3()).toArray() as Point3,size:bounds.getSize(new Vector3()).toArray() as Point3};const coordinate=sectionCoordinate(actualFrame,section);return visible.flatMap(t=>clipTriangle(t.points,section.axis,coordinate).map(points=>({...t,points:points as Triangle["points"]})))},[triangles,bounds,sectionKey,frameKey,hiddenKey,sectionFrameKey])
 useEffect(()=>{
 const el=canvas.current;hits.current=[];onHover?.("");if(!el||!triangles.length)return
 const draw=()=>{const ctx=el.getContext('2d');if(!ctx)return;const w=el.clientWidth,h=el.clientHeight;if(!w||!h)return;if(el.width!==w)el.width=w;if(el.height!==h)el.height=h;ctx.clearRect(0,0,w,h)
 const size=frame?new Vector3(...frame.size):bounds.getSize(new Vector3()),c=center?new Vector3(...center):bounds.getCenter(new Vector3());const scale=Math.min(w/(Math.max(size.x,.001)*1.35),h/(Math.max(size.y,.001)*1.3))*zoom;const matrix=new Matrix4().makeRotationY(angle).multiply(new Matrix4().makeRotationX(pitch))
 const m=matrix.elements;const project=(p:Point3):Point3=>{const x=p[0]-c.x,y=p[1]-c.y,z=p[2]-c.z;return [w/2+(m[0]!*x+m[4]!*y+m[8]!*z)*scale,h/2-(m[1]!*x+m[5]!*y+m[9]!*z)*scale,m[2]!*x+m[6]!*y+m[10]!*z]}
 const screen:ScreenTriangle[]=cutTriangles.map(t=>{const pts=t.points.map(project) as [Point3,Point3,Point3];return {points:pts,name:t.name,color:identify&&t.name===selectedName?"#57d9bd":t.color,alpha:dimOthers?(t.name===selectedName?1:.22):t.alpha,depth:(pts[0][2]+pts[1][2]+pts[2][2])/3}}).filter(t=>t.points.some(p=>p[0]>=-30&&p[0]<=w+30&&p[1]>=-30&&p[1]<=h+30)).sort((a,b)=>a.depth-b.depth)
 for(const t of screen){const [a,b,c2]=t.points;const ux=b[0]-a[0],uy=b[1]-a[1],uz=(b[2]-a[2])*scale,vx=c2[0]-a[0],vy=c2[1]-a[1],vz=(c2[2]-a[2])*scale,nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx;const shade=.60+.38*Math.abs(nz)/(Math.hypot(nx,ny,nz)||1);ctx.fillStyle=shadeColor(t.color,shade);ctx.globalAlpha=t.alpha;ctx.beginPath();ctx.moveTo(a[0],a[1]);ctx.lineTo(b[0],b[1]);ctx.lineTo(c2[0],c2[1]);ctx.closePath();ctx.fill()}
 ctx.globalAlpha=1;hits.current=screen
 if(flow)setOverlay({flow:flow.map(project),width:w,height:h})
 }
 let raf=0;const schedule=()=>{cancelAnimationFrame(raf);raf=requestAnimationFrame(draw)};schedule();const observer=new ResizeObserver(schedule);observer.observe(el);return()=>{cancelAnimationFrame(raf);observer.disconnect()}
 },[triangles,cutTriangles,bounds,angle,pitch,zoom,center,shapeKey,tubeKey,flowKey,frameKey,selectedName,dimOthers,identify])
 const reset=()=>{setAngle(0);setPitch(0);setZoom(1);setCenter(frame?.center??null);onReset?.()}
 const locate=(x:number,y:number)=>{const r=canvas.current?.getBoundingClientRect();if(!r)return;const px=x-r.left,py=y-r.top;if(px<0||py<0||px>=r.width||py>=r.height)return "";const matching=function*():IterableIterator<BodyHit>{const seen=new Set<string>();for(let i=hits.current.length-1;i>=0;i--){const t=hits.current[i];if(t&&t.alpha>.09&&!seen.has(t.name)&&pointInScreenTriangle(px,py,t.points)){seen.add(t.name);yield {name:t.name,opacity:t.alpha}}}};return isBody?pickBodyPart(matching())?.id??"":matching().next().value?.name??""}
 return <div className="software-view" ref={container}><canvas ref={canvas} aria-label="Interactive software-rendered 3D anatomy" onPointerDown={e=>{onHover?.("");e.currentTarget.setPointerCapture(e.pointerId);drag.current={x:e.clientX,y:e.clientY,angle,pitch,isMoving:false}}} onPointerMove={e=>{const d=drag.current;if(!d){if(onHover)onHover(locate(e.clientX,e.clientY)??"");return}const dx=e.clientX-d.x,dy=e.clientY-d.y;if(Math.abs(dx)+Math.abs(dy)>5)d.isMoving=true;if(d.isMoving){setAngle(d.angle+dx*.011);setPitch(Math.max(-1.4,Math.min(1.4,d.pitch+dy*.01)))}}} onPointerUp={e=>{if(drag.current&&!drag.current.isMoving){const name=locate(e.clientX,e.clientY);if(name)onSelect?.(name)}drag.current=null}} onPointerLeave={()=>onHover?.("")} onPointerCancel={()=>{drag.current=null;onHover?.("")}} onLostPointerCapture={()=>{drag.current=null;onHover?.("")}} onWheel={e=>{onHover?.("");setZoom(v=>Math.max(.5,Math.min(8,v*(e.deltaY>0?.9:1.1))))}}/>
 {flow&&overlay.flow.length>0&&<FlowOverlay points={overlay.flow} width={overlay.width} height={overlay.height}/>}
 
 {!triangles.length&&<div className="canvas-message">{error?'3D asset unavailable.':'Loading 3D anatomy…'}</div>}
 <div className="software-tag">Software 3D preview</div>{label&&<div className="software-selection">{label}</div>}
 <div className="viewer-controls"><button aria-label="Zoom in" onClick={()=>setZoom(v=>Math.min(8,v*1.2))}><Plus size={18}/></button><button aria-label="Zoom out" onClick={()=>setZoom(v=>Math.max(.5,v*.83))}><Minus size={18}/></button><button aria-label="Reset camera" onClick={reset}><RotateCcw size={18}/></button><button aria-label="Fullscreen" onClick={()=>{if(document.fullscreenElement)void document.exitFullscreen();else void container.current?.requestFullscreen().catch(console.error)}}><Maximize2 size={17}/></button></div>{isBody&&<div className="body-hint">Drag to rotate · Click anatomy</div>}</div>
}
function geometryTriangles(geo:BufferGeometry,name:string,color:string,matrix:Matrix4):Triangle[]{
 const arr=geo.getAttribute('position'),idx=geo.index,count=idx?idx.count:arr.count,output:Triangle[]=[]
 const point=(i:number):Point3=>{const p=new Vector3().fromBufferAttribute(arr,idx?idx.getX(i):i).applyMatrix4(matrix);return [p.x,p.y,p.z]}
 for(let i=0;i+2<count;i+=3)output.push({points:[point(i),point(i+1),point(i+2)],name,color,alpha:1})
 geo.dispose();return output
}
function shapeTriangles(s:SoftwareShape):Triangle[]{
 const geo=s.type==='shell'?chamberShell(s.thickness,20):s.type==='torus'?new TorusGeometry(1,.29,12,32):s.type==='cylinder'?new CylinderGeometry(1,1,2,28):s.type==='box'?new BoxGeometry(1,1,1):new SphereGeometry(1,24,16)
 const matrix=new Matrix4().compose(new Vector3(...s.pos),new Quaternion().setFromEuler(new Euler(...(s.rotation??[0,0,0]))),new Vector3(...s.scale))
 return geometryTriangles(geo,s.name,s.color,matrix)
}
function tubeTriangles(t:SoftwareTube):Triangle[]{return geometryTriangles(new TubeGeometry(new CatmullRomCurve3(t.points.map(p=>new Vector3(...p))),20,t.radius,8,false),t.name,t.color,new Matrix4())}
function FlowOverlay({points,width,height}:{points:Point3[];width:number;height:number}){
 const progress=useExplorer(s=>s.progress),i=Math.floor(progress*points.length),fraction=progress*points.length-i,a=points[i],b=points[(i+1)%points.length]
 if(!a||!b)return null
 return <svg className="software-flow" viewBox={`0 0 ${width} ${height}`}><polyline points={points.slice(0,7).map(p=>p.slice(0,2).join(',')).join(' ')} fill="none" stroke="#6ea8ff" strokeWidth="3" strokeDasharray="5 5"/><polyline points={points.slice(6).map(p=>p.slice(0,2).join(',')).join(' ')} fill="none" stroke="#ff8a91" strokeWidth="3" strokeDasharray="5 5"/><circle cx={a[0]+(b[0]-a[0])*fraction} cy={a[1]+(b[1]-a[1])*fraction} r="7" fill={i<6?'#73b0ff':'#ff8c91'} stroke="#ffffff" strokeWidth="2"/></svg>
}
let supported:boolean|undefined
export function hasWebGL(){if(supported!==undefined)return supported;try{const gl=document.createElement('canvas').getContext('webgl2');supported=!!gl;gl?.getExtension('WEBGL_lose_context')?.loseContext()}catch{supported=false}return supported}
