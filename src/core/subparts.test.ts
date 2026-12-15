import {describe,it,expect} from 'vitest'
import {atlasParts,getAtlasPart} from './catalog'
import {anatomyDetail,detailFrame,subpartsFor,sourceReferenceNames,outsideSlice,revealInSlice,indicesForRanges,segmentGeometry,systemContextParts} from './subparts'
import { BoxGeometry,Mesh,MeshBasicMaterial } from 'three'
import {anatomyProfile} from '../modules/syllabus/study-profiles'
import {subpartStudy} from '../modules/syllabus/subpart-info'
describe('selectable anatomical segments',()=>{
 it('provides all 22 skull bones with distinct identifiers, descriptions and non-overlapping ranges',()=>{
  const skull=getAtlasPart('skull')!,parts=anatomyDetail(skull)
  expect(parts.length).toBe(22)
  expect(parts.find(p=>p.name==='Frontal bone')?.ranges).toEqual([[1079,2420]])
  expect(parts.find(p=>p.name==='Mandible')?.meshId).toBe('mandible')
  expect(new Set(parts.map(p=>p.id)).size).toBe(parts.length)
  expect(subpartStudy(parts.find(p=>p.name==='Frontal bone')!).function).toContain('anterior brain')
 })
 it('provides profiles for all skeletal atlas entries and distinguishes skeletal size records',()=>{
  for(const part of atlasParts.filter(item=>item.system==='skeletal')) {
   expect(anatomyProfile(part.id)?.landmarks,part.id).toBeTruthy()
  }
  expect(anatomyProfile('stapes')?.distinction).toContain('smallest bone')
  expect(anatomyProfile('femur-left')?.distinction).toContain('longest')
  expect(anatomyProfile('patella-right')?.distinction).toContain('largest sesamoid')
 })
 it('has valid positive bounds and unique structure ids for every atlas group',()=>{
  for(const parent of atlasParts){const parts=subpartsFor(parent);expect(parts.length).toBeGreaterThan(0);expect(new Set(parts.map(x=>x.id)).size).toBe(parts.length);for(const part of parts){for(let i=0;i<3;i++)expect(part.max[i]!).toBeGreaterThanOrEqual(part.min[i]!);for(const [start,count] of part.ranges??[]){expect(start).toBeGreaterThanOrEqual(0);expect(count).toBeGreaterThan(0)}}}
 })
 it('keeps reference-only source names separate from clickable geometry',()=>{
  const brain=getAtlasPart('brain')!
  expect(sourceReferenceNames(brain).length).toBeGreaterThan(10)
  expect(subpartsFor(brain).map(x=>x.id)).toEqual(['brain'])
 })
 it('exposes heart and lung substructures, and distinguishes approximate bone zones',()=>{
  expect(subpartsFor(getAtlasPart('heart')!).length).toBe(17)
  expect(subpartsFor(getAtlasPart('lung-right')!).length).toBe(3)
  expect(subpartsFor(getAtlasPart('eye-left')!).length).toBe(4)
  expect(subpartsFor(getAtlasPart('femur-left')!).every(p=>p.approximate)).toBe(true)
 })
 it('reveals a fully clipped selected structure without leaving section mode',()=>{
  const parts=anatomyDetail(getAtlasPart('skull')!),frame=detailFrame(parts),left=parts.find(p=>p.name==='Parietal bone (left)')!,section={axis:'x' as const,depth:100}
  expect(outsideSlice(left,frame,section)).toBe(true)
  const revealed=revealInSlice(left,frame,section)
  expect(revealed?.axis).toBe('x');expect(outsideSlice(left,frame,revealed)).toBe(false)
 })
 it('copies only the intended triangle range for WebGL and CPU decoding',()=>{
  const g=new BoxGeometry(1,1,1),mesh=new Mesh(g,new MeshBasicMaterial())
  const subset=indicesForRanges(g,[[2,1],[5,1]])
  expect(subset.length).toBe(6)
  expect(Array.from(subset)).toEqual([4,6,5,10,11,9])
  const copy=segmentGeometry(mesh,[[2,1],[5,1]])
  expect(copy.index?.count).toBe(6);expect(g.index?.count).toBe(36)
  copy.dispose();g.dispose()
 })
 it('includes sibling system organs in systemContextParts so subparts are shown in full system context',()=>{
  const trachea=getAtlasPart('trachea')!
  const respParts=systemContextParts(trachea,'respiratory')
  const meshIds=new Set(respParts.map(p=>p.meshId))
  expect(meshIds.has('trachea')).toBe(true)
  expect(meshIds.has('lung-left')).toBe(true)
  expect(meshIds.has('lung-right')).toBe(true)
  expect(meshIds.has('bronchi')).toBe(true)
  expect(meshIds.has('diaphragm')).toBe(true)
  expect(meshIds.has('larynx')).toBe(true)
 })
})
