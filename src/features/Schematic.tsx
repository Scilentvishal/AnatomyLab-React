import type {ThreeEvent} from '@react-three/fiber'
import { visibleMeshRaycast } from '../core/picking'
import { useFrame,useThree } from '@react-three/fiber'
import { useEffect,useMemo,useRef } from 'react'
import { CatmullRomCurve3, Vector3, type Group, type Mesh, MeshBasicMaterial, Box3, DoubleSide, Plane } from 'three'
import { chamberShell, ventricleShell, valveLeafletRing, beanShell, lungLobeShell, stomachShell } from '../core/geometry'
import { sectionCoordinate,sectionNormal,type Section } from '../core/section'
import { frameFromBounds, type ModelFrame } from '../core/framing'
import type { Point3 } from '../core/types'
import { useExplorer } from '../core/store'
import type { ModelKind } from '../modules/syllabus/lessons'
export interface Shape {name:string;motionId?:string;pos:Point3;scale:Point3;color:string;type?:'sphere'|'cylinder'|'torus'|'box'|'shell'|'capsule'|'cone'|'ventricle'|'valve'|'bean'|'lung'|'stomach';rotation?:Point3;thickness?:number;cusps?:number}
export interface Tube {name:string;points:Point3[];color:string;radius:number}
export interface Diagram {shapes:Shape[];tubes:Tube[]}
const S=(name:string,pos:Point3,scale:Point3,color:string,type:Shape['type']='sphere',rotation:Point3=[0,0,0]):Shape=>({name,pos,scale,color,type,rotation})
const T=(name:string,points:Point3[],color:string,radius=.045):Tube=>({name,points,color,radius})
const red='#d95760',blue='#4c8de0',gold='#dec09a',green='#60bca0',nerve='#f5c15d'
const heart:Diagram={shapes:[
 {...S('Right atrium',[-.56,.42,.04],[.46,.40,.40],'#3f7cc4','shell'),thickness:.11},
 {...S('Left atrium',[.50,.46,.04],[.44,.38,.40],'#cf4b55','shell'),thickness:.11},
 {...S('Right ventricle',[-.36,-.52,.05],[.50,.78,.48],'#3570b8','ventricle',[0,0,.18]),thickness:.16},
 {...S('Left ventricle',[.36,-.60,.04],[.54,.90,.52],'#c83f4a','ventricle',[0,0,-.14]),thickness:.28},
 {...S('Tricuspid valve',[-.46,.04,.14],[.24,.16,.22],gold,'valve',[0,0,.12]),cusps:3},
 {...S('Mitral valve',[.44,.05,.14],[.23,.16,.21],gold,'valve',[0,0,-.10]),cusps:2},
 {...S('Pulmonary valve',[-.18,.38,.24],[.14,.14,.14],gold,'valve',[.25,0,.18]),cusps:3},
 {...S('Aortic valve',[.14,.34,.14],[.14,.14,.14],gold,'valve',[.15,0,-.15]),cusps:3},
 S('Interventricular septum',[.02,-.56,-.02],[.14,.72,.34],'#a84a58','capsule',[0,0,-.04]),
 S('Papillary muscles',[-.46,-.82,.02],[.075,.16,.075],'#7a93c4','cone'),
 S('Papillary muscles',[.24,-.96,.02],[.08,.18,.08],'#d8888d','cone'),
 S('Papillary muscles',[.54,-.94,.02],[.08,.18,.08],'#d8888d','cone')
],tubes:[
 T('Aorta',[[.14,.34,.06],[.08,.88,-.02],[.24,1.34,-.14],[.56,1.32,-.24],[.72,.92,-.32],[.68,-.95,-.36]],red,.15),
 T('Aorta',[[.12,1.24,-.09],[-.04,1.66,-.08]],red,.068),
 T('Aorta',[[.30,1.33,-.16],[.28,1.72,-.16]],red,.058),
 T('Aorta',[[.48,1.31,-.22],[.56,1.68,-.24]],red,.058),
 T('Pulmonary trunk & arteries',[[-.24,-.10,.18],[-.18,.42,.22],[-.12,.92,.14],[-.55,1.04,.02],[-1.05,1.02,-.08]],blue,.125),
 T('Pulmonary trunk & arteries',[[-.12,.92,.14],[.46,.98,.02],[.98,.94,-.08]],blue,.11),
 T('Pulmonary veins',[[1.18,.66,-.12],[.84,.60,-.04],[.56,.50,.02]],red,.085),
 T('Pulmonary veins',[[1.16,.36,-.12],[.84,.38,-.04],[.56,.40,.02]],red,.085),
 T('Venae cavae',[[-.78,1.56,-.06],[-.74,.98,-.04],[-.62,.52,.02]],blue,.135),
 T('Venae cavae',[[-.92,-1.18,-.14],[-.84,-.28,-.10],[-.64,.32,.00]],blue,.13),
 T('Chordae tendineae',[[-.46,-.68,.04],[-.47,-.34,.10],[-.50,.00,.14]],'#f3d6ab',.015),
 T('Chordae tendineae',[[-.46,-.68,.04],[-.40,-.34,.10],[-.36,.00,.14]],'#f3d6ab',.015),
 T('Chordae tendineae',[[.24,-.80,.04],[.28,-.36,.10],[.34,.01,.14]],'#f3d6ab',.015),
 T('Chordae tendineae',[[.54,-.78,.04],[.54,-.36,.10],[.52,.01,.14]],'#f3d6ab',.015)
]}
export const diagrams:Record<ModelKind,Diagram>={
heart,
joint:{shapes:[S('Femur',[0,1.01,0],[.39,.85,.38],gold,'cylinder'),S('Femur',[-.33,.3,0],[.42,.38,.43],gold),S('Femur',[.33,.3,0],[.42,.38,.43],gold),S('Articular cartilage',[-.32,.08,.02],[.43,.13,.43],'#8dd5d7'),S('Articular cartilage',[.32,.08,.02],[.43,.13,.43],'#8dd5d7'),S('Joint cavity',[0,-.09,0],[.65,.09,.49],'#71c6dd'),S('Tibia',[0,-1.05,0],[.39,.81,.39],gold,'cylinder'),S('Tibia',[0,-.36,0],[.66,.25,.45],gold)],tubes:[T('Ligament',[[-.56,.48,.13],[-.66,.08,.16],[-.54,-.5,.13]],'#ead9b2',.09),T('Ligament',[[.56,.48,.13],[.66,.08,.16],[.54,-.5,.13]],'#ead9b2',.09)]},
blood:{shapes:[S('Plasma',[0,0,-.35],[1.55,1.17,.5],'#db9a58','sphere'),...Array.from({length:12},(_,i)=>S('Red blood cells',[Math.sin(i*2.4)*1.18,Math.cos(i*2.4)*.92,.32+Math.sin(i)*.17],[.24,.09,.24],red,'torus',[.8+i*.3,.5,0])),S('White blood cell',[.3,.08,.79],[.32,.32,.29],'#e2dce8'),S('White blood cell',[.23,.1,1.01],[.13,.14,.09],'#9988c3'),...Array.from({length:6},(_,i)=>S('Platelets',[-.68+i*.22,-.46+Math.sin(i)*.15,.78],[.065,.05,.055],'#ead5a6'))],tubes:[]},
marrow:{shapes:[S('Bone marrow',[0,0,-.33],[1.3,1.32,.47],gold,'cylinder'),S('Stem cell',[0,.85,.5],[.35,.35,.31],'#d3a8db'),S('Red cell lineage',[-.84,-.7,.5],[.29,.17,.29],red,'torus',[.6,0,0]),S('White cell lineage',[0,-.8,.5],[.32,.32,.3],'#e6e0ec'),S('Platelet lineage',[.85,-.75,.5],[.16,.16,.16],'#e3bc79')],tubes:[T('Red cell lineage',[[0,.55,.4],[-.5,.1,.5],[-.84,-.5,.5]],red),T('White cell lineage',[[0,.55,.4],[0,-.55,.5]],'#c9a6e2'),T('Platelet lineage',[[0,.55,.4],[.5,.1,.5],[.85,-.55,.5]],gold)]},
hemoglobin:{shapes:[S('Alpha globin',[-.6,.57,0],[.72,.66,.58],red),S('Beta globin',[.6,.57,0],[.72,.66,.58],blue),S('Beta globin',[-.6,-.57,0],[.72,.66,.58],blue),S('Alpha globin',[.6,-.57,0],[.72,.66,.58],red),...[-.6,.6].flatMap(x=>[-.57,.57].flatMap(y=>[S('Heme group',[x,y,.52],[.26,.26,.1],gold,'torus'),S('Iron',[x,y,.58],[.09,.09,.09],'#f8dc63')]))],tubes:[]},
clot:{shapes:[S('Vessel wall',[0,0,-.4],[1.35,1.15,.4],red),...Array.from({length:8},(_,i)=>S('Platelets',[Math.cos(i*2)*.55,Math.sin(i*2)*.48,.45],[.16,.1,.15],gold)),...Array.from({length:5},(_,i)=>S('Red blood cells',[Math.cos(i*2.2)*1.05,Math.sin(i*2.2)*.8,.2],[.23,.08,.23],red,'torus',[.8,0,0]))],tubes:Array.from({length:7},(_,i)=>T('Fibrin mesh',[[-.7,-.7+i*.21,.63],[0,.2*Math.cos(i),.8],[.8,.7-i*.23,.61]],'#efc1a0',.025))},
bloodgroup:{shapes:[S('Red cell membrane',[0,0,0],[1.1,.85,.3],red,'torus'),...Array.from({length:12},(_,i)=>S(i%3===0?'Antigen A':i%3===1?'Antigen B':'Rh D antigen',[Math.cos(i*Math.PI/6)*1.12,Math.sin(i*Math.PI/6)*.86,.24],[.13,.13,.13],i%3===0?gold:i%3===1?blue:green,i%3===0?'box':'sphere'))],tubes:[]},
lymph:{shapes:[S('Lymph node',[-.58,.35,.1],[.52,.74,.42],green),S('Spleen',[.78,-.63,0],[.49,.7,.32],'#aa688d'),S('Thymus',[.78,.81,0],[.39,.47,.28],'#c7a17b')],tubes:[T('Lymph vessel',[[-1.08,-1.25,0],[-.6,-.35,0],[-.58,.5,.1],[-.4,1.25,0],[.4,1.39,0]],green,.105),T('Lymph vessel',[[.8,-.6,0],[.2,-.25,0],[-.56,.35,0]],green,.06)]},
nerve:{shapes:[S('Spinal cord',[-.68,0,0],[.4,1.36,.4],gold,'cylinder'),S('Ganglion',[.22,.55,.08],[.28,.22,.21],nerve)],tubes:[T('Sensory root',[[-.68,.55,0],[-.15,.68,.06],[.22,.55,.08],[.65,.1,.05]],'#8ce2cf',.09),T('Motor root',[[-.68,-.52,0],[-.12,-.55,0],[.65,.1,.05]],nerve,.09),T('Peripheral nerve',[[.65,.1,.05],[.99,.06,.06],[1.54,-.38,.15]],nerve,.14)]},
eye:{shapes:[S('Retina',[0,0,-.25],[1.12,1.12,.95],'#bb7659'),S('Cornea',[0,0,.63],[.67,.67,.38],'#81c9db'),S('Iris',[0,0,.9],[.45,.45,.08],'#589994','torus'),S('Lens',[0,0,1.01],[.25,.25,.14],'#b5e6ec'),S('Optic nerve',[.55,-.1,-1.05],[.2,.2,.65],gold,'cylinder',[Math.PI/2,0,0])],tubes:[]},
ear:{shapes:[S('External canal',[-.9,.05,0],[.58,.34,.36],'#c8978b','cylinder',[0,0,Math.PI/2]),S('Tympanic membrane',[-.32,.05,.02],[.08,.39,.37],gold),S('Ossicles',[0,.27,.07],[.18,.18,.17],gold),S('Ossicles',[.23,.2,.05],[.16,.14,.14],gold),S('Cochlea',[.85,-.36,0],[.48,.45,.28],'#bf8c78','torus'),S('Vestibular canals',[.74,.5,0],[.43,.43,.28],'#d3a38a','torus'),S('Vestibular canals',[1.01,.56,.02],[.36,.38,.26],'#d3a38a','torus',[0,1.2,0])],tubes:[T('Ossicles',[[-.25,.19,0],[.06,.25,0],[.45,-.05,0]],gold,.06)]},
nose:{shapes:[S('Nasal cavity',[0,0,-.23],[1.1,1.25,.38],'#cfa08e'),S('Olfactory epithelium',[.06,.72,.19],[.64,.12,.26],nerve),S('Olfactory bulb',[.06,1.02,.2],[.32,.18,.24],nerve)],tubes:[T('Turbinates',[[-.82,.45,.36],[-.1,.43,.36],[.58,.25,.36]],'#dc9e9a',.12),T('Turbinates',[[-.82,.07,.36],[-.1,.04,.36],[.58,-.14,.36]],'#dc9e9a',.13),T('Turbinates',[[-.72,-.3,.36],[-.1,-.34,.36],[.65,-.5,.36]],'#dc9e9a',.14)]},
tongue:{shapes:[S('Tongue muscle',[0,0,0],[.95,1.35,.38],'#c97578'),...Array.from({length:18},(_,i)=>S('Papillae',[Math.sin(i*2.4)*.7,Math.cos(i*2.4)*1,.35],[.09,.09,.1],'#e8a3a3')),S('Taste bud',[.55,.65,.59],[.19,.26,.16],gold)],tubes:[T('Sensory nerve',[[.55,.65,.59],[.45,.15,.41],[.15,-.9,.25]],nerve,.06)]},
vessel:{shapes:[S('Artery',[-.85,0,0],[.45,1.22,.45],red,'cylinder'),S('Vein',[.8,0,0],[.52,1.22,.52],blue,'cylinder'),S('Vessel wall',[-.85,.65,0],[.45,.45,.12],gold,'torus',[Math.PI/2,0,0])],tubes:Array.from({length:6},(_,i)=>T('Capillary',[[-.6,.6-i*.23,.03],[0,.5-i*.2,.25],[.55,.45-i*.22,0]],'#ba82bd',.035))},
conduction:{shapes:[...heart.shapes.slice(0,4),S('SA node',[-.8,.7,.53],[.12,.12,.1],nerve),S('AV node',[-.1,.12,.53],[.11,.11,.1],nerve)],tubes:[T('AV bundle',[[-.8,.7,.55],[-.18,.15,.56],[0,-.24,.6]],nerve,.045),T('Bundle branches',[[0,-.24,.6],[-.33,-.56,.61],[-.5,-.97,.61]],nerve,.04),T('Bundle branches',[[0,-.24,.6],[.34,-.56,.65],[.55,-1.15,.6]],nerve,.04),T('Purkinje fibers',[[-.5,-.97,.61],[-.85,-.73,.52],[-.96,-.32,.51]],nerve,.035),T('Purkinje fibers',[[.55,-1.15,.6],[.9,-.78,.62],[1,-.35,.5]],nerve,.035)]}
}
export function Solid({shape,selected,onSelect,onHover,dim=false,planes}:{shape:Shape;selected:string;onSelect:(name:string)=>void;onHover?:((name:string)=>void)|undefined;dim?:boolean;planes?:Plane[]}){
 const color=shape.name===selected?'#57d9bd':shape.color
 const customGeo=useMemo(()=>{
  switch(shape.type){
   case 'shell':return chamberShell(shape.thickness)
   case 'ventricle':return ventricleShell(shape.thickness)
   case 'valve':return valveLeafletRing(shape.cusps)
   case 'bean':return beanShell(shape.thickness)
   case 'lung':return lungLobeShell()
   case 'stomach':return stomachShell(shape.thickness)
   default:return null
  }
 },[shape.type,shape.thickness,shape.cusps])
 useEffect(()=>()=>customGeo?.dispose(),[customGeo])
 return <mesh position={shape.pos} scale={shape.scale} rotation={shape.rotation??[0,0,0]} raycast={visibleMeshRaycast} {...(onHover ? {onPointerMove:(e:ThreeEvent<PointerEvent>)=>{if(planes?.some(p=>p.distanceToPoint(e.point)<0))return;e.stopPropagation();onHover(shape.name)},onPointerOut:()=>onHover('')} : {})} onDoubleClick={e=>{if(e.delta>6||planes?.some(p=>p.distanceToPoint(e.point)<0))return;e.stopPropagation();onSelect(shape.name)}}>{customGeo?<primitive object={customGeo} attach="geometry"/>:shape.type==='cylinder'?<cylinderGeometry args={[1,1,2,40]}/>:shape.type==='torus'?<torusGeometry args={[1,.29,20,48]}/>:shape.type==='box'?<boxGeometry args={[1,1,1]}/>:shape.type==='capsule'?<capsuleGeometry args={[.7,1.1,12,24]}/>:shape.type==='cone'?<coneGeometry args={[1,2,28]}/>:<sphereGeometry args={[1,36,24]}/>}<meshPhysicalMaterial color={color} side={DoubleSide} clippingPlanes={planes??[]} roughness={.38} metalness={.02} clearcoat={.28} clearcoatRoughness={.42} transparent={dim} opacity={dim?.22:1} depthWrite={!dim} emissive={shape.name===selected?'#2a5a4e':'#000000'} emissiveIntensity={.32}/></mesh>
}
export function Path({tube,onSelect,selected,onHover,dim=false,planes}:{tube:Tube;onSelect:(name:string)=>void;selected:string;onHover?:((name:string)=>void)|undefined;dim?:boolean;planes?:Plane[]}){
 const curve=useMemo(()=>new CatmullRomCurve3(tube.points.map(p=>new Vector3(...p))),[tube.points])
 const segments=Math.max(16,Math.min(72,tube.points.length*6))
 return <mesh raycast={visibleMeshRaycast} {...(onHover ? {onPointerMove:(e:ThreeEvent<PointerEvent>)=>{if(planes?.some(p=>p.distanceToPoint(e.point)<0))return;e.stopPropagation();onHover(tube.name)},onPointerOut:()=>onHover('')} : {})} onDoubleClick={e=>{if(e.delta>6||planes?.some(p=>p.distanceToPoint(e.point)<0))return;e.stopPropagation();onSelect(tube.name)}}><tubeGeometry args={[curve,segments,tube.radius,16,false]}/><meshPhysicalMaterial color={tube.name===selected?'#57d9bd':tube.color} side={DoubleSide} clippingPlanes={planes??[]} roughness={.36} metalness={.02} clearcoat={.3} clearcoatRoughness={.4} transparent={dim} opacity={dim?.22:1} depthWrite={!dim} emissive={tube.name===selected?'#2a5a4e':'#000000'} emissiveIntensity={.32}/></mesh>
}
export const flowPoints:Point3[]=[[-.76,1.52,.25],[-.56,.42,.38],[-.46,.04,.44],[-.36,-.52,.44],[-.18,.38,.46],[-.14,.92,.38],[-1.02,1.02,.25],[1.12,.62,.25],[.50,.46,.38],[.44,.05,.44],[.36,-.60,.44],[.14,.34,.42],[.24,1.34,.22]]
const FLOW_PATHS:Tube[]=[
 T('Deoxygenated path',[[-.76,1.52,.20],[-.56,.42,.34],[-.46,.04,.40],[-.36,-.52,.40],[-.18,.38,.42],[-.14,.92,.34],[-1.02,1.02,.20]],blue,.022),
 T('Oxygenated path',[[1.12,.62,.20],[.50,.46,.34],[.44,.05,.40],[.36,-.60,.40],[.14,.34,.38],[.24,1.34,.18],[.72,.92,.14]],red,.022)
]
function Particles({tube,playing,speed}:{tube:Tube;playing:boolean;speed:number}){
 const ref=useRef<Mesh>(null),time=useRef(0),curve=useMemo(()=>new CatmullRomCurve3(tube.points.map(p=>new Vector3(...p))),[tube])
 useFrame((_,dt)=>{if(playing)time.current=(time.current+dt*.19*speed)%1;ref.current?.position.copy(curve.getPointAt(time.current))})
 return <><mesh><tubeGeometry args={[curve,48,tube.radius,8,false]}/><meshBasicMaterial color={tube.color} transparent opacity={.43}/></mesh><mesh ref={ref}><sphereGeometry args={[.085,16,12]}/><meshBasicMaterial color={tube.color}/></mesh></>
}
export function diagramParts(kind:ModelKind){return [...new Set([...diagrams[kind].shapes.map(s=>s.name),...diagrams[kind].tubes.map(t=>t.name)])]}
export function diagramFrame(kind:ModelKind,selected?:string):ModelFrame{
 const diagram = diagrams[kind]
 return geometryFrame(diagram, selected) ?? geometryFrame(diagram)!
}
export function geometryFrame(diagram: Diagram, selected?: string): ModelFrame | undefined {
 const shapes = diagram.shapes.filter(shape => !selected || shape.name === selected)
 const tubes = diagram.tubes.filter(tube => !selected || tube.name === selected)
 const box = new Box3()
 for(const s of shapes){const sx=s.scale[0],sy=s.scale[1],sz=s.scale[2],factor=s.type==='torus'?1.3:1
 // Conservative rotated bounds, keeping slender structures inside the viewport.
 const radius=Math.max(sx,sy,sz)*factor
 const rotated=s.rotation?.some(x=>x!==0)
 const bounds=rotated?[radius,radius,radius]:[sx*factor,sy*factor,sz*factor]
 box.expandByPoint(new Vector3(s.pos[0]-(bounds[0]??0),s.pos[1]-(bounds[1]??0),s.pos[2]-(bounds[2]??0)))
 box.expandByPoint(new Vector3(s.pos[0]+(bounds[0]??0),s.pos[1]+(bounds[1]??0),s.pos[2]+(bounds[2]??0)))
 }
 for(const t of tubes)for(const p of t.points){box.expandByPoint(new Vector3(p[0]-t.radius,p[1]-t.radius,p[2]-t.radius));box.expandByPoint(new Vector3(p[0]+t.radius,p[1]+t.radius,p[2]+t.radius))}
 if(box.isEmpty())return undefined
 return frameFromBounds(box.min.toArray() as Point3,box.max.toArray() as Point3)
}
interface SchematicProps{kind:ModelKind;selected:string;onSelect:(label:string)=>void;onHover?:((label:string)=>void)|undefined;isolated:boolean;playing:boolean;animate:boolean;speed:number;flow:boolean;section?:Section|null;frame?:ModelFrame;identify?:boolean;hiddenNames?:readonly string[]}
export function Schematic({kind,selected,onSelect,onHover,isolated,playing,animate,speed,flow,section,frame,identify=true,hiddenNames=[]}:SchematicProps){
 const diagram=diagrams[kind],group=useRef<Group>(null),time=useRef(0),hasSelection=diagramParts(kind).includes(selected)
 const invalidate=useThree(s=>s.invalidate)
 const planes=useMemo(()=>section&&frame?[new Plane(new Vector3(...sectionNormal(section.axis)),sectionCoordinate(frame,section))]:[],[section,frame])
 useEffect(()=>{invalidate()},[playing,animate,speed,selected,section,invalidate])
 useFrame((_,dt)=>{if(playing&&animate){time.current+=dt*speed;invalidate();}if(!group.current)return;const pulse=animate&&kind==='heart'?1+Math.sin(time.current*5.5)*.025:1;group.current.scale.setScalar(pulse);group.current.rotation.z=animate&&kind==='joint'?Math.sin(time.current*1.6)*.13:0})
 return <group ref={group}>{diagram.shapes.filter(shape=>!hiddenNames.includes(shape.name)&&(!isolated||!hasSelection||shape.name===selected)).map((shape,i)=><Solid key={shape.name+i} shape={shape} selected={identify?selected:''} onSelect={onSelect} onHover={onHover} dim={identify&&hasSelection&&!isolated&&shape.name!==selected} planes={planes}/>)}{diagram.tubes.filter(tube=>!hiddenNames.includes(tube.name)&&(!isolated||!hasSelection||tube.name===selected)).map((tube,i)=><Path key={tube.name+i} tube={tube} selected={identify?selected:''} onSelect={onSelect} onHover={onHover} dim={identify&&hasSelection&&!isolated&&tube.name!==selected} planes={planes}/>)}
 {flow&&kind==='heart'&&<SynchronizedFlow/>}
 {animate&&kind!=='heart'&&(kind==='nerve'||kind==='lymph'||kind==='conduction'||kind==='clot')&&diagram.tubes.slice(0,2).map(t=><Particles key={t.name+JSON.stringify(t.points)} tube={t} playing={playing} speed={speed}/>)}
 </group>
}

function SynchronizedFlow(){
 const dot=useRef<Mesh>(null)
 const invalidate=useThree(s=>s.invalidate)
 useEffect(()=>useExplorer.subscribe((state,prev)=>{if(state.progress!==prev.progress)invalidate()}),[invalidate])
 const curve=useMemo(()=>new CatmullRomCurve3(flowPoints.map(p=>new Vector3(...p)),true),[])
 useFrame(()=>{const {progress}=useExplorer.getState();if(!dot.current)return;dot.current.position.copy(curve.getPoint(progress));const material=dot.current.material;if(material instanceof MeshBasicMaterial)material.color.set(progress<6/13?'#659fff':'#ff777d')})
 return <group>{FLOW_PATHS.map(t=><Path key={t.name} tube={t} selected="" onSelect={()=>{}}/>)}<mesh ref={dot}><sphereGeometry args={[.09,20,16]}/><meshBasicMaterial color="#659fff"/></mesh></group>
}
