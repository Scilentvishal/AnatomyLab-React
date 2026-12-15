import { useGLTF } from '@react-three/drei'
import { useEffect, useLayoutEffect, useMemo } from 'react'
import { Box3, Color, Mesh, MeshStandardMaterial, Vector3, Plane, DoubleSide, type Material, type Object3D } from 'three'
import { visibleMeshRaycast, pickBodyPart, bodyHitFromIntersection } from '../core/picking'
import { useThree, type ThreeEvent } from '@react-three/fiber'
import { Viewer } from '../components/Viewer'
import { SoftwareViewer,hasWebGL } from './SoftwareViewer'
import { getAtlasPart, teachingOrgans, atlasFrame, type AtlasPart, type GroupId } from '../core/catalog'
import { sectionCoordinate,sectionNormal,type Section } from '../core/section'
import { FULL_BODY_FRAME, type ModelFrame } from '../core/framing'
import { moduleMeta, type ModuleId } from '../modules/syllabus/lessons'
import { useExplorer } from '../core/store'
import type { Layer } from '../core/types'
const roots:Record<Layer,string>={skin:'integumentary',skeleton:'skeletal',circulation:'cardiovascular',respiratory:'respiratory',nervous:'nervous',other:'other',muscular:'muscular'}
const groupLayer:Record<GroupId,Layer>={skin:'skin',joints:'skeleton',muscular:'muscular',cardiovascular:'circulation',vessels:'circulation',blood:'circulation',respiratory:'respiratory',brain:'nervous',nervous:'nervous',senses:'other',lymph:'other',glands:'other',digestive:'other',urinary:'other',reproductive:'other'}
function anatomyColor(kind:Layer,name:string){
 return kind==='skeleton'?'#e4d5ba':kind==='skin'?'#a5b9c4':kind==='nervous'?'#e3b65d':kind==='respiratory'?'#bb8c9c':kind==='muscular'?'#ac625c':kind==='other'?'#a2b98a':name.includes('vein')||name.includes('vena')||name.includes('pulmonary-arter')?'#427cbf':name.includes('heart')?'#ac454d':'#d65355'
}
function opacityFor(kind:Layer,group:GroupId,selected:boolean,highlight:boolean){
 if(highlight)return selected?(kind==='skin'?.65:1):.22
 if(groupLayer[group]===kind)return kind==='skin'?.65:1
 if((group==='digestive'||group==='urinary'||group==='reproductive')&&kind!=='other')return kind==='skin'?.10:.24
 return kind==='skin'?.10:kind==='skeleton'?.48:kind==='respiratory'?.28:kind==='muscular'?.35:1
}
interface AtlasLayerProps {kind:Layer;group:GroupId;selectedId?:string;teachingNames?:string[]}
function AtlasLayer({kind,group,selectedId,teachingNames}:AtlasLayerProps){
 const {scene}=useGLTF('/models/'+(teachingNames?'teaching-organs':roots[kind])+'.glb',false,true)
 const invalidate=useThree(state=>state.invalidate)
 const clone=useMemo(()=>{
 const object=scene.clone(true)
 object.traverse(node=>{
 if(!(node instanceof Mesh))return
 node.raycast=visibleMeshRaycast
 const color=teachingNames&&node.material instanceof MeshStandardMaterial?node.material.color:new Color(anatomyColor(kind,node.name.toLowerCase()))
 node.material=new MeshStandardMaterial({color,roughness:.5,metalness:.04,emissive:'#3a594f'})
 })
 return object
 },[scene,kind,!!teachingNames])
 useLayoutEffect(()=>{
 clone.traverse(node=>{
 if(!(node instanceof Mesh)||!(node.material instanceof MeshStandardMaterial))return
 node.visible=!teachingNames||teachingNames.includes(node.name)
 const selected=node.name.toLowerCase()===selectedId
 const opacity=opacityFor(kind,group,selected,Boolean(selectedId))
 const transparent=opacity<1
 if(node.material.transparent!==transparent){
  node.material.transparent=transparent
  node.material.needsUpdate=true
 }
 node.material.opacity=opacity
 node.material.depthWrite=!transparent
 node.material.emissiveIntensity=selected?.32:0
 })
 invalidate()
 },[clone,kind,group,selectedId,teachingNames,invalidate])
 useEffect(()=>()=>{clone.traverse(node=>{if(node instanceof Mesh && node.material instanceof MeshStandardMaterial)node.material.dispose()})},[clone])
 return <primitive object={clone}/>
}
interface BodyProps {group:GroupId;module:ModuleId;part:AtlasPart|null;onSelect:(part:AtlasPart)=>void;onReset:()=>void}
export function BodyExplorer({group,module,part,onSelect,onReset}:BodyProps){
 const layers=useExplorer(s=>s.layers),focused=useExplorer(s=>s.isFocused),frameRevision=useExplorer(s=>s.frameRevision)
 const visible=(Object.keys(roots) as Layer[]).filter(layer=>layers[layer]||groupLayer[group]===layer||part?.system===roots[layer])
 const teachingNames=useMemo(()=>teachingOrgans.filter(organ=>{
  if(organ.variant)return group==='reproductive'&&organ.variant===(part?.variant??'ovarian')
  return layers.other||organ.group===group
 }).map(organ=>organ.id),[group,layers.other,part?.variant])
 const frame:ModelFrame=focused?part?atlasFrame(part):{center:moduleMeta[module].anchor,size:[.46,.47,.32]}:FULL_BODY_FRAME
 if(!hasWebGL()){
 const assets=[...visible.map(layer=>({file:roots[layer],opacity:opacityFor(layer,group,false,false)})),...(teachingNames.length?[{file:'teaching-organs',names:teachingNames}]:[])]
 return <div className="viewer body-view"><SoftwareViewer assets={assets} frame={frame} {...(part?{selectedName:part.id,dimOthers:focused,identify:true}:{})} resetKey={frameRevision} isBody onReset={onReset} onSelect={name=>{const selected=getAtlasPart(name);if(selected)onSelect(selected)}}/></div>
 }
 return <Viewer camera={[0,.855,3.5]} target={[0,.855,0]} frame={frame} revision={frameRevision} grid={!focused} onReset={onReset} className="body-view" overlay={<><div className="viewport-tag">ANATOMICAL ATLAS</div><div className="body-hint">Drag to rotate · Scroll to zoom<br/>Click a body part to explore it</div></>}>
 <group onClick={(event:ThreeEvent<MouseEvent>)=>{event.stopPropagation();const item=pickBodyPart(event.intersections.map(bodyHitFromIntersection));if(item)onSelect(item)}}>
 {teachingNames.length>0&&<AtlasLayer kind="other" group={group} teachingNames={teachingNames} {...(focused&&part?{selectedId:part.id}:{})}/>}
 {visible.map(kind=><AtlasLayer key={kind} kind={kind} group={group} {...(focused&&part?{selectedId:part.id}:{})}/>)}
 </group>
 </Viewer>
}
export function IsolatedAtlas({file,names,onSelect,onHover,section,frame}:{file:string;names:string[];onSelect?:(name:string)=>void;onHover?:(name:string)=>void;section?:Section|null;frame?:ModelFrame}){
 const {scene}=useGLTF('/models/'+file+'.glb',false,true)
 const namesKey=names.join('|')
 const materials=useMemo(()=>new Map<Material,Material>(),[scene,namesKey])
 const model=useMemo(()=>{
 const out=scene.clone(true);out.updateMatrixWorld(true);const box=new Box3()
 out.traverse(node=>{if(node instanceof Mesh){node.raycast=visibleMeshRaycast;node.visible=names.includes(node.name);if(node.visible){const copy=(mat:Material)=>{if(!materials.has(mat)){const m=mat.clone();m.side=DoubleSide;materials.set(mat,m)}return materials.get(mat)!};node.material=Array.isArray(node.material)?node.material.map(copy):copy(node.material);node.geometry.computeBoundingBox();if(node.geometry.boundingBox)box.union(node.geometry.boundingBox.clone().applyMatrix4(node.matrixWorld))}}})
 if(box.isEmpty())return out
 const center=box.getCenter(new Vector3()),size=box.getSize(new Vector3()),scale=2.7/Math.max(size.x,size.y,size.z,.001)
 out.scale.setScalar(scale);out.position.copy(center.multiplyScalar(-scale));return out
 },[scene,namesKey,materials])
 useEffect(()=>()=>materials.forEach(m=>m.dispose()),[materials])
 useEffect(()=>{const planes=section&&frame?[new Plane(new Vector3(...sectionNormal(section.axis)),sectionCoordinate(frame,section))]:[];materials.forEach(m=>{m.clippingPlanes=planes;m.needsUpdate=true})},[materials,section,frame?.center.join(','),frame?.size.join(',')])
 return <primitive object={model} onPointerMove={(e:{stopPropagation:()=>void;object:Object3D})=>{e.stopPropagation();onHover?.(getAtlasPart(e.object.name)?.name??e.object.name)}} onPointerOut={()=>onHover?.('')}  onClick={(event:{stopPropagation:()=>void;object:Object3D})=>{if(onSelect&&event.object.visible){event.stopPropagation();onSelect(event.object.name)}}}/>
}
