import { describe,expect,it } from 'vitest'
import { atlasParts,atlasFrame,getAtlasPart,groupDefaultPart,groupOf,groupParts,groups } from './catalog'
import { searchAtlasStudies } from './atlas-search'
import { cameraDistance,frameFromBounds } from './framing'

describe('public anatomy catalog',()=>{
 it('offers distinct searchable parts from the shipped atlas',()=>{
  expect(atlasParts.filter(part=>!part.asset)).toHaveLength(236)
  expect(groupDefaultPart('urinary')?.id).toBe('kidney-left')
  expect(groupOf(getAtlasPart('liver')!)).toBe('digestive')
  expect(getAtlasPart('kidney-right')?.center[1]).toBeLessThan(getAtlasPart('kidney-left')!.center[1])
  expect(getAtlasPart('uterus')?.variant).toBe('ovarian')
  expect(getAtlasPart('prostate')?.variant).toBe('testicular')
  expect(new Set(atlasParts.map(p=>p.id)).size).toBe(atlasParts.length)
  expect(groups.flatMap(g=>groupParts(g.id))).toHaveLength(atlasParts.length)
  expect(groupOf(getAtlasPart('femur-left')!)).toBe('joints')
  expect(groupOf(getAtlasPart('eye-left')!)).toBe('senses')
  expect(groupDefaultPart('cardiovascular')?.id).toBe('heart')
 })
 it('finds whole organs, segmented structures and study references',()=>{
  expect(searchAtlasStudies('kidneys','urinary').map(hit=>hit.part.id)).toEqual(['kidney-left','kidney-right'])
  expect(searchAtlasStudies('medulla oblongata left').some(hit=>hit.part.id==='brainstem'&&hit.selection?.startsWith('brainstem::'))).toBe(true)
  expect(searchAtlasStudies('hippocampus').some(hit=>hit.selection?.startsWith('ref:'))).toBe(true)
  expect(searchAtlasStudies('').map(hit=>hit.part)).toHaveLength(atlasParts.length)
 })
 it('has finite positive framing for every available piece',()=>{
  for(const part of atlasParts){
   const f=atlasFrame(part)
   expect(f.center.every(Number.isFinite)).toBe(true)
   expect(f.size.every(n=>Number.isFinite(n)&&n>0)).toBe(true)
   expect(cameraDistance(f.size,1)).toBeGreaterThan(0)
  }
 })
})
describe('camera fitting',()=>{
 it('centers asymmetric bounds and fits width in narrower views',()=>{
  const f=frameFromBounds([-1,0,-.5],[3,2,.5])
  expect(f.center).toEqual([1,1,0])
  expect(f.size).toEqual([4,2,1])
  expect(cameraDistance(f.size,.6)).toBeGreaterThan(cameraDistance(f.size,1.5))
  expect(cameraDistance([.03,.05,.02],1)).toBeLessThan(cameraDistance([.3,.5,.2],1))
 })
})
