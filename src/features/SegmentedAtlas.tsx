import {useEffect,useMemo} from 'react'
import {useGLTF} from '@react-three/drei'
import {Mesh,Matrix4,Plane,Vector3,DoubleSide} from 'three'
import {visibleMeshRaycast} from '../core/picking'
import {segmentGeometry,explodedOffset,type Subpart} from '../core/subparts'
import {sectionCoordinate,sectionNormal,type Section} from '../core/section'
import type {ModelFrame} from '../core/framing'
export interface ColoredSubpart extends Subpart {color:string}
interface Props {file:string;parts:ColoredSubpart[];hidden:ReadonlySet<string>;selected:string;dimOthers?:boolean;section:Section|null;sectionFrame:ModelFrame;explosion?:number;onSelect:(id:string)=>void}
export function SegmentedAtlas({file,parts,hidden,selected,dimOthers=false,section,sectionFrame,explosion=0,onSelect}:Props){
 const {scene}=useGLTF('/models/'+file+'.glb',false,true)
 const partsKey=parts.map(p=>p.id).join('|')
 const meshes=useMemo(()=>{
  scene.updateMatrixWorld(true)
  return parts.flatMap(part=>{const mesh=scene.getObjectByName(part.meshId);return mesh instanceof Mesh?[{part,geometry:segmentGeometry(mesh,part.ranges),matrix:new Matrix4().copy(mesh.matrixWorld)}]:[]})
 },[scene,partsKey])
 useEffect(()=>()=>meshes.forEach(m=>m.geometry.dispose()),[meshes])
 const explodedMatrices=useMemo(()=>explosion?meshes.map(({part,matrix})=>new Matrix4().makeTranslation(...explodedOffset(part,sectionFrame,explosion)).multiply(matrix)):null,[explosion,meshes,sectionFrame])
 const planes=useMemo(()=>section?[new Plane(new Vector3(...sectionNormal(section.axis)),sectionCoordinate(sectionFrame,section))]:[],[section,sectionFrame.center.join(','),sectionFrame.size.join(',')])
 return <group>{meshes.map(({part,geometry,matrix},i)=>{const isSelected=Boolean(selected)&&(selected===part.id||selected===part.meshId);return <mesh key={part.id} name={part.id} geometry={geometry} matrix={explodedMatrices?.[i]??matrix} matrixAutoUpdate={false} visible={!hidden.has(part.id)} raycast={visibleMeshRaycast} onClick={e=>{if(hidden.has(part.id))return;e.stopPropagation();onSelect(part.id)}}><meshStandardMaterial color={isSelected?'#57d9bd':part.color} emissive={isSelected?'#16483d':'#000000'} emissiveIntensity={.4} side={DoubleSide} roughness={.5} metalness={.02} transparent={dimOthers&&!isSelected} opacity={dimOthers&&!isSelected ? .25 : 1} depthWrite={!dimOthers||isSelected} clippingPlanes={planes}/></mesh>})}</group>
}
