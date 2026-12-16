import {useEffect,useMemo} from 'react'
import {useGLTF} from '@react-three/drei'
import {Color,Mesh,Matrix4,Plane,Vector3,DoubleSide} from 'three'
import {visibleMeshRaycast} from '../core/picking'
import {segmentGeometry,explodedOffset,type Subpart} from '../core/subparts'
import {sectionCoordinate,sectionNormal,type Section} from '../core/section'
import {getTissueBumpMap,tissueMaterialProps} from '../core/materials'
import {resolveQuality,useExplorer} from '../core/store'
import {SectionCap} from '../components/SectionCap'
import type {ModelFrame} from '../core/framing'
export interface ColoredSubpart extends Subpart {color:string}
interface Props {file:string;parts:ColoredSubpart[];hidden:ReadonlySet<string>;selected:string;dimOthers?:boolean;seeThrough?:boolean;section:Section|null;sectionFrame:ModelFrame;explosion?:number;realistic?:boolean;onSelect:(id:string)=>void}
const OUTER_SHELL_RE=/atrium|ventricle|cortex|frontal|parietal|temporal|occipital|sclera|cornea|capsule|lobe/i
export function SegmentedAtlas({file,parts,hidden,selected,dimOthers=false,seeThrough=false,section,sectionFrame,explosion=0,realistic=true,onSelect}:Props){
 const {scene}=useGLTF('/models/'+file+'.glb',false,true)
 const tier=resolveQuality(useExplorer(s=>s.quality))
 const partsKey=parts.map(p=>p.id).join('|')
 const meshes=useMemo(()=>{
  scene.updateMatrixWorld(true)
  return parts.flatMap(part=>{const mesh=scene.getObjectByName(part.meshId);return mesh instanceof Mesh?[{part,geometry:segmentGeometry(mesh,part.ranges),matrix:new Matrix4().copy(mesh.matrixWorld)}]:[]})
 },[scene,partsKey])
 useEffect(()=>()=>meshes.forEach(m=>m.geometry.dispose()),[meshes])
 const explodedMatrices=useMemo(()=>explosion?meshes.map(({part,matrix})=>new Matrix4().makeTranslation(...explodedOffset(part,sectionFrame,explosion)).multiply(matrix)):null,[explosion,meshes,sectionFrame])
 const planes=useMemo(()=>section?[new Plane(new Vector3(...sectionNormal(section.axis)),sectionCoordinate(sectionFrame,section))]:[],[section,sectionFrame.center.join(','),sectionFrame.size.join(',')])
 const capItems=useMemo(()=>meshes.map(({part,geometry,matrix},i)=>{const isSelected=Boolean(selected)&&(selected===part.id||selected===part.meshId);const spec=tissueMaterialProps(part);const baseColor=realistic?spec.color:part.color;const capColor=isSelected?'#43b89f':('#'+new Color(baseColor).lerp(new Color('#742e38'),0.32).getHexString());const ghosted=seeThrough&&!isSelected&&OUTER_SHELL_RE.test(part.name);return {id:part.id,geometry,matrix:explodedMatrices?.[i]??matrix,color:capColor,visible:!hidden.has(part.id)&&(!dimOthers||isSelected)&&!ghosted}}),[meshes,explodedMatrices,selected,realistic,hidden,dimOthers,seeThrough])
 return <group>{meshes.map(({part,geometry,matrix},i)=>{const isSelected=Boolean(selected)&&(selected===part.id||selected===part.meshId);const spec=tissueMaterialProps(part);const bump=realistic&&tier!=='low'?getTissueBumpMap(spec.bumpKind):null;const baseColor=realistic?spec.color:part.color;const ghosted=seeThrough&&!isSelected&&OUTER_SHELL_RE.test(part.name);const transparent=(dimOthers&&!isSelected)||ghosted;const opacity=dimOthers&&!isSelected?.18:ghosted?.26:1;return <mesh key={part.id} name={part.id} geometry={geometry} matrix={explodedMatrices?.[i]??matrix} matrixAutoUpdate={false} visible={!hidden.has(part.id)} raycast={visibleMeshRaycast} onDoubleClick={e=>{if(e.delta>6||hidden.has(part.id))return;e.stopPropagation();onSelect(part.id)}}><meshStandardMaterial color={isSelected?'#57d9bd':baseColor} emissive={isSelected?'#16483d':'#000000'} emissiveIntensity={.38} side={DoubleSide} roughness={realistic?spec.roughness:.56} metalness={spec.metalness} {...(bump?{bumpMap:bump,bumpScale:spec.bumpScale}:{})} transparent={transparent} opacity={opacity} depthWrite={!transparent} clippingPlanes={ghosted?[]:planes}/></mesh>})}<SectionCap items={capItems} section={section} frame={sectionFrame}/></group>
}
