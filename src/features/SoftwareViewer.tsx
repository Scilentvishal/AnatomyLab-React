import { useEffect,useMemo,useRef,useState } from 'react'
import { Box3, Color, Matrix4, Mesh, Vector3, Euler, Quaternion, SphereGeometry, CylinderGeometry, TorusGeometry, BoxGeometry, CapsuleGeometry, ConeGeometry, TubeGeometry, CatmullRomCurve3, type BufferGeometry, type Object3D, type BufferAttribute, type InterleavedBufferAttribute } from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { MeshoptSimplifier } from 'meshoptimizer'
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js'
import { Minus, Plus, RotateCcw, Maximize2 } from 'lucide-react'
import { resolveQuality, useExplorer } from '../core/store'
import { pointInScreenTriangle,pickBodyPart,type BodyHit } from '../core/picking'
import { chamberShell, ventricleShell, valveLeafletRing, beanShell, lungLobeShell, stomachShell } from '../core/geometry'
import { axisIndex,clipTriangle,sectionCoordinate,type Section } from '../core/section'
import type { ModelFrame } from '../core/framing'
import {indicesForRanges,type TriangleRange} from '../core/subparts'
import type { Point3 } from '../core/types'
interface SoftwareSegment {id:string;meshId:string;ranges?:TriangleRange[];color:string;offset?:Point3}
interface SoftwareAsset {file:string; names?:string[]; opacity?:number; color?:string;segments?:SoftwareSegment[]}
interface Triangle {points:[Point3,Point3,Point3];name:string;color:string;alpha:number}
interface ScreenTriangle {points:[Point3,Point3,Point3];name:string;color:string;alpha:number;depth:number}
const CACHE=new Map<string,Promise<Object3D>>()
const TRIANGLE_CACHE=new Map<string,Promise<Triangle[]>>()
const positionCache=new WeakMap<BufferAttribute|InterleavedBufferAttribute,Float32Array>()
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
 const collectNode=(node:Mesh,name:string,ranges?:TriangleRange[],color?:string,offset:Point3=[0,0,0])=>{items.push({mesh:node,name,indices:indicesForRanges(node.geometry,ranges),color:color??asset.color??(asset.file==='teaching-organs'&&!Array.isArray(node.material)&&'color' in node.material&&node.material.color instanceof Color?'#'+node.material.color.getHexString():colorFor(node.name,asset.file)),offset})}
 if(asset.segments){for(const segment of asset.segments){const node=scene.getObjectByName(segment.meshId);if(node instanceof Mesh)collectNode(node,segment.id,segment.ranges,segment.color,segment.offset)}}
 else scene.traverse(node=>{if(node instanceof Mesh&&(!asset.names||asset.names.includes(node.name)))collectNode(node,node.name)})
 const total=items.reduce((n,x)=>n+x.indices.length,0)
 for(const item of items){
 const node=item.mesh,attr=node.geometry.getAttribute('position'),count=item.indices.length
 const target=Math.min(count,Math.max(120,Math.floor(budget*count/Math.max(1,total))*3))
 let indices=item.indices
 if(MeshoptSimplifier.supported&&target<count){
  let positions=positionCache.get(attr)
  if(!positions){
   positions=new Float32Array(attr.count*3)
   for(let i=0;i<attr.count;i++){positions[i*3]=attr.getX(i);positions[i*3+1]=attr.getY(i);positions[i*3+2]=attr.getZ(i)}
   positionCache.set(attr,positions)
  }
  try{const [simplified]=MeshoptSimplifier.simplify(indices,positions,3,target,.08,['Prune']);if(simplified.length>=3)indices=simplified}catch(error){console.warn('Could not simplify mesh',node.name,error)}
 }
 const p=new Vector3(),vertices=new Map<number,Point3>();const get=(i:number):Point3=>{const v=vertices.get(i);if(v)return v;p.fromBufferAttribute(attr,i).applyMatrix4(node.matrixWorld);const result:Point3=[p.x+item.offset[0],p.y+item.offset[1],p.z+item.offset[2]];vertices.set(i,result);return result}
 for(let i=0;i+2<indices.length;i+=3)result.push({points:[get(indices[i]!),get(indices[i+1]!),get(indices[i+2]!)],name:item.name,color:item.color,alpha:asset.opacity??1})
 }
 return result
}
export interface SoftwareShape {name:string;pos:Point3;scale:Point3;color:string;type?:'sphere'|'cylinder'|'torus'|'box'|'shell'|'capsule'|'cone'|'ventricle'|'valve'|'bean'|'lung'|'stomach';rotation?:Point3;thickness?:number;cusps?:number}
interface SoftwareTube {name:string;points:Point3[];color:string;radius:number}
interface Props{assets?:SoftwareAsset[];shapes?:SoftwareShape[];tubes?:SoftwareTube[];flow?:Point3[];frame?:ModelFrame;selectedName?:string;dimOthers?:boolean;onReset?:()=>void;onSelect?:(name:string)=>void;label?:string;isBody?:boolean;resetKey?:number;section?:Section|null;onHover?:((name:string)=>void)|undefined;identify?:boolean;hiddenNames?:readonly string[];sectionFrame?:ModelFrame}
export function SoftwareViewer({assets,shapes,tubes,flow,frame,selectedName,dimOthers=false,onReset,onSelect,label,isBody=false,resetKey=0,section,onHover,identify=false,hiddenNames=[],sectionFrame}:Props){
 const canvas=useRef<HTMLCanvasElement>(null),container=useRef<HTMLDivElement>(null),[loaded,setLoaded]=useState<Triangle[]>([]),[error,setError]=useState(false)
 const [overlay,setOverlay]=useState<{flow:Point3[];width:number;height:number}>({flow:[],width:1,height:1})
 const hits=useRef<ScreenTriangle[]>([]),drag=useRef<{x:number;y:number;angle:number;pitch:number;isMoving:boolean}|null>(null)
 const view=useRef({angle:0,pitch:0,zoom:1})
 const requestDraw=useRef(()=>{})
 const renderFrame=useRef<(now:number)=>void>(()=>{})
 const cameraFrame=useRef<ModelFrame|undefined>(undefined)
 const lastDraw=useRef(0)
 const reducedMotion=useMemo(()=>window.matchMedia('(prefers-reduced-motion: reduce)').matches,[])
 const quality=useExplorer(s=>s.quality),tier=resolveQuality(quality)
 const assetKey=JSON.stringify(assets??[])
 useEffect(()=>{if(!assets?.length){setLoaded([]);return}let active=true;setError(false);Promise.all(assets.map(a=>{const budget=Math.floor((tier==='low'?(isBody?10000:12000):tier==='medium'?(isBody?18000:22000):(isBody?32000:42000))/assets.length),key=JSON.stringify([a,budget]);let item=TRIANGLE_CACHE.get(key);if(!item){item=loadModel(a.file).then(s=>collect(s,a,budget));if(TRIANGLE_CACHE.size>=20)TRIANGLE_CACHE.delete(TRIANGLE_CACHE.keys().next().value!);TRIANGLE_CACHE.set(key,item)}return item})).then(r=>{if(active)setLoaded(r.flat())}).catch(e=>{console.error('Software 3D asset load',e);if(active)setError(true)});return()=>{active=false}},[assetKey,tier,isBody])
 const frameKey=JSON.stringify(frame??null)
 useEffect(()=>{
  view.current={angle:0,pitch:0,zoom:1}
  if(reducedMotion||!frame||!cameraFrame.current)cameraFrame.current=frame
  requestDraw.current()
 },[frameKey,resetKey,reducedMotion])
 const shapeCache=useMemo(()=>new WeakMap<SoftwareShape,Triangle[]>(),[tier])
 const tubeCache=useMemo(()=>new WeakMap<SoftwareTube,Triangle[]>(),[tier])
 const triangles=useMemo(()=>{
  if(shapes===undefined&&tubes===undefined)return loaded
  return [
   ...(shapes??[]).flatMap(shape=>{
    let result=shapeCache.get(shape)
    if(!result){result=shapeTriangles(shape,tier==='high');shapeCache.set(shape,result)}
    return result
   }),
   ...(tubes??[]).flatMap(tube=>{
    let result=tubeCache.get(tube)
    if(!result){result=tubeTriangles(tube,tier==='high');tubeCache.set(tube,result)}
    return result
   }),
  ]
 },[shapes,tubes,loaded,tier,shapeCache,tubeCache])
 const bounds=useMemo(()=>{const b=new Box3();const v=new Vector3();if(!frame||section&&!sectionFrame)for(const t of triangles)for(const p of t.points)b.expandByPoint(v.set(...p));return b},[triangles,frameKey,sectionFrame,section])
 const sectionKey=JSON.stringify(section??null)
 const hiddenKey=JSON.stringify(hiddenNames),sectionFrameKey=JSON.stringify(sectionFrame??null)
 const cutTriangles=useMemo(()=>{
  const hidden=new Set(hiddenNames),visible=hidden.size?triangles.filter(t=>!hidden.has(t.name)):triangles
  if(!section)return visible
  const actualFrame=sectionFrame??frame??{center:bounds.getCenter(new Vector3()).toArray() as Point3,size:bounds.getSize(new Vector3()).toArray() as Point3}
  const coordinate=sectionCoordinate(actualFrame,section),axis=axisIndex(section.axis)
  const clipped:Triangle[]=[]
  for(const triangle of visible){
   const [a,b,c]=triangle.points
   if(Math.max(a[axis],b[axis],c[axis])<=coordinate)clipped.push(triangle)
   else if(Math.min(a[axis],b[axis],c[axis])<=coordinate){
    for(const points of clipTriangle(triangle.points,section.axis,coordinate)){
     clipped.push({...triangle,points:points as Triangle['points']})
    }
   }
  }
  return clipped
 },[triangles,bounds,sectionKey,frameKey,hiddenKey,sectionFrameKey])
 useEffect(()=>{
  const el=canvas.current
  if(!el)return
  let raf=0
  const schedule=()=>{
   if(!raf)raf=requestAnimationFrame(now=>{raf=0;renderFrame.current(now)})
  }
  requestDraw.current=schedule
  const observer=new ResizeObserver(schedule)
  observer.observe(el)
  return()=>{cancelAnimationFrame(raf);observer.disconnect();requestDraw.current=()=>{}}
 },[])
 useEffect(()=>{
 const el=canvas.current;if(!el)return
 if(!triangles.length){
  renderFrame.current=()=>{el.getContext('2d')?.clearRect(0,0,el.width,el.height);hits.current=[]}
  requestDraw.current()
  return
 }
 renderFrame.current=(now:number)=>{const ctx=el.getContext('2d');if(!ctx)return;const w=el.clientWidth,h=el.clientHeight;if(!w||!h)return;if(el.width!==w)el.width=w;if(el.height!==h)el.height=h;ctx.clearRect(0,0,w,h)
 const {angle,pitch,zoom}=view.current
 let moving=false
 if(frame&&cameraFrame.current!==frame){
  const previous=cameraFrame.current??frame
  const factor=1-Math.exp(-Math.min(50,Math.max(12,now-lastDraw.current))/65)
  const interpolate=(start:Point3,end:Point3):Point3=>[
   start[0]+(end[0]-start[0])*factor,
   start[1]+(end[1]-start[1])*factor,
   start[2]+(end[2]-start[2])*factor,
  ]
  const center=interpolate(previous.center,frame.center),size=interpolate(previous.size,frame.size)
  const tolerance=Math.max(...frame.size)*.007
  moving=[center,size].some((values,index)=>values.some((value,i)=>Math.abs(value-(index===0?frame.center[i]!:frame.size[i]!))>tolerance))
  cameraFrame.current=moving?{center,size}:frame
 }
 lastDraw.current=now
 const fitted=cameraFrame.current
 const size=fitted?new Vector3(...fitted.size):bounds.getSize(new Vector3()),c=fitted?new Vector3(...fitted.center):bounds.getCenter(new Vector3());const scale=Math.min(w/(Math.max(size.x,.001)*1.35),h/(Math.max(size.y,.001)*1.3))*zoom;const matrix=new Matrix4().makeRotationY(angle).multiply(new Matrix4().makeRotationX(pitch))
 const m=matrix.elements;const project=(p:Point3):Point3=>{const x=p[0]-c.x,y=p[1]-c.y,z=p[2]-c.z;return [w/2+(m[0]!*x+m[4]!*y+m[8]!*z)*scale,h/2-(m[1]!*x+m[5]!*y+m[9]!*z)*scale,m[2]!*x+m[6]!*y+m[10]!*z]}
 const projected=new Map<Point3,Point3>()
 const vertex=(point:Point3)=>{
  let result=projected.get(point)
  if(!result){result=project(point);projected.set(point,result)}
  return result
 }
 const screen:ScreenTriangle[]=[]
 for(const t of cutTriangles){
  const a=vertex(t.points[0]),b=vertex(t.points[1]),c=vertex(t.points[2])
  if(Math.max(a[0],b[0],c[0])<0||Math.min(a[0],b[0],c[0])>w||
     Math.max(a[1],b[1],c[1])<0||Math.min(a[1],b[1],c[1])>h)continue
  const selected=t.name===selectedName
  screen.push({points:[a,b,c],name:t.name,color:identify&&selected?'#57d9bd':t.color,
   alpha:dimOthers?(selected?1:.22):t.alpha,depth:(a[2]+b[2]+c[2])/3})
 }
 screen.sort((a,b)=>a.depth-b.depth)
 for(const t of screen){const [a,b,c2]=t.points;const ux=b[0]-a[0],uy=b[1]-a[1],uz=(b[2]-a[2])*scale,vx=c2[0]-a[0],vy=c2[1]-a[1],vz=(c2[2]-a[2])*scale,nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx;const shade=.60+.38*Math.abs(nz)/(Math.hypot(nx,ny,nz)||1);ctx.fillStyle=shadeColor(t.color,shade);ctx.globalAlpha=t.alpha;ctx.beginPath();ctx.moveTo(a[0],a[1]);ctx.lineTo(b[0],b[1]);ctx.lineTo(c2[0],c2[1]);ctx.closePath();ctx.fill()}
 ctx.globalAlpha=1;hits.current=screen
 if(flow)setOverlay({flow:flow.map(project),width:w,height:h})
 if(moving)requestDraw.current()
 }
 requestDraw.current()
 },[cutTriangles,triangles.length,bounds,flow,frameKey,selectedName,dimOthers,identify])
 const changeZoom=(factor:number)=>{
  view.current.zoom=Math.max(.5,Math.min(8,view.current.zoom*factor))
  requestDraw.current()
 }
 const reset=()=>{view.current={angle:0,pitch:0,zoom:1};requestDraw.current();onReset?.()}
 const locate=(x:number,y:number)=>{const r=canvas.current?.getBoundingClientRect();if(!r)return;const px=x-r.left,py=y-r.top;if(px<0||py<0||px>=r.width||py>=r.height)return "";const matching=function*():IterableIterator<BodyHit>{const seen=new Set<string>();for(let i=hits.current.length-1;i>=0;i--){const t=hits.current[i];if(t&&t.alpha>.09&&!seen.has(t.name)&&pointInScreenTriangle(px,py,t.points)){seen.add(t.name);yield {name:t.name,opacity:t.alpha}}}};return isBody?pickBodyPart(matching())?.id??"":matching().next().value?.name??""}
 return <div className="software-view" ref={container}><canvas ref={canvas} aria-label="Interactive software-rendered 3D anatomy" onPointerDown={e=>{onHover?.("");e.currentTarget.setPointerCapture(e.pointerId);drag.current={x:e.clientX,y:e.clientY,angle:view.current.angle,pitch:view.current.pitch,isMoving:false}}} onPointerMove={e=>{const d=drag.current;if(!d){if(onHover)onHover(locate(e.clientX,e.clientY)??"");return}const dx=e.clientX-d.x,dy=e.clientY-d.y;if(Math.abs(dx)+Math.abs(dy)>5)d.isMoving=true;if(d.isMoving){view.current.angle=d.angle+dx*.011;view.current.pitch=Math.max(-1.4,Math.min(1.4,d.pitch+dy*.01));requestDraw.current()}}} onPointerUp={()=>{drag.current=null}} onDoubleClick={e=>{const name=locate(e.clientX,e.clientY);if(name)onSelect?.(name)}} onPointerLeave={()=>onHover?.("")} onPointerCancel={()=>{drag.current=null;onHover?.("")}} onLostPointerCapture={()=>{drag.current=null;onHover?.("")}} onWheel={e=>{onHover?.("");changeZoom(Math.exp(-Math.max(-60,Math.min(60,e.deltaY*(e.deltaMode===1?16:1)))*.002))}}/>
 {flow&&overlay.flow.length>0&&<FlowOverlay points={overlay.flow} width={overlay.width} height={overlay.height}/>}
 
 {!triangles.length&&<div className="canvas-message">{error?'3D asset unavailable.':'Loading 3D anatomy…'}</div>}
 <div className="software-tag">Software 3D preview</div>{label&&<div className="software-selection">{label}</div>}
 <div className="viewer-controls"><button aria-label="Zoom in" onClick={()=>changeZoom(1.2)}><Plus size={18}/></button><button aria-label="Zoom out" onClick={()=>changeZoom(1/1.2)}><Minus size={18}/></button><button aria-label="Reset camera" onClick={reset}><RotateCcw size={18}/></button><button aria-label="Fullscreen" onClick={()=>{if(document.fullscreenElement)void document.exitFullscreen();else void container.current?.requestFullscreen().catch(console.error)}}><Maximize2 size={17}/></button></div>{isBody&&<div className="body-hint">Drag to rotate · Double-click anatomy</div>}</div>
}
function geometryTriangles(geo:BufferGeometry,name:string,color:string,matrix:Matrix4):Triangle[]{
 const arr=geo.getAttribute('position'),idx=geo.index,count=idx?idx.count:arr.count,output:Triangle[]=[]
 const vertices:Point3[]=Array.from({length:arr.count},(_,i)=>{
  const point=new Vector3().fromBufferAttribute(arr,i).applyMatrix4(matrix)
  return [point.x,point.y,point.z]
 })
 const point=(i:number)=>vertices[idx?idx.getX(i):i]!
 for(let i=0;i+2<count;i+=3)output.push({points:[point(i),point(i+1),point(i+2)],name,color,alpha:1})
 geo.dispose();return output
}
function shapeTriangles(s:SoftwareShape,detailed:boolean):Triangle[]{
 const geo=s.type==='shell'?chamberShell(s.thickness,detailed?20:14):s.type==='ventricle'?ventricleShell(s.thickness,detailed?20:14):s.type==='valve'?valveLeafletRing(s.cusps,detailed?20:14):s.type==='bean'?beanShell(s.thickness,detailed?22:14):s.type==='lung'?lungLobeShell(detailed?20:14):s.type==='stomach'?stomachShell(s.thickness,detailed?20:14):s.type==='torus'?new TorusGeometry(1,.29,detailed?12:8,detailed?32:20):s.type==='cylinder'?new CylinderGeometry(1,1,2,detailed?28:18):s.type==='box'?new BoxGeometry(1,1,1):s.type==='capsule'?new CapsuleGeometry(.7,1.1,detailed?8:5,detailed?20:12):s.type==='cone'?new ConeGeometry(1,2,detailed?24:14):new SphereGeometry(1,detailed?24:16,detailed?16:10)
 const matrix=new Matrix4().compose(new Vector3(...s.pos),new Quaternion().setFromEuler(new Euler(...(s.rotation??[0,0,0]))),new Vector3(...s.scale))
 return geometryTriangles(geo,s.name,s.color,matrix)
}
function tubeTriangles(t:SoftwareTube,detailed:boolean):Triangle[]{return geometryTriangles(new TubeGeometry(new CatmullRomCurve3(t.points.map(p=>new Vector3(...p))),Math.max(detailed?20:12,Math.min(64,t.points.length)),t.radius,detailed?8:6,false),t.name,t.color,new Matrix4())}
function FlowOverlay({points,width,height}:{points:Point3[];width:number;height:number}){
 const progress=useExplorer(s=>s.progress),i=Math.floor(progress*points.length),fraction=progress*points.length-i,a=points[i],b=points[(i+1)%points.length]
 if(!a||!b)return null
 return <svg className="software-flow" viewBox={`0 0 ${width} ${height}`}><polyline points={points.slice(0,7).map(p=>p.slice(0,2).join(',')).join(' ')} fill="none" stroke="#6ea8ff" strokeWidth="3" strokeDasharray="5 5"/><polyline points={points.slice(6).map(p=>p.slice(0,2).join(',')).join(' ')} fill="none" stroke="#ff8a91" strokeWidth="3" strokeDasharray="5 5"/><circle cx={a[0]+(b[0]-a[0])*fraction} cy={a[1]+(b[1]-a[1])*fraction} r="7" fill={i<6?'#73b0ff':'#ff8c91'} stroke="#ffffff" strokeWidth="2"/></svg>
}
let supported:boolean|undefined
export function hasWebGL(){if(supported!==undefined)return supported;try{const gl=document.createElement('canvas').getContext('webgl2');supported=!!gl;gl?.getExtension('WEBGL_lose_context')?.loseContext()}catch{supported=false}return supported}
