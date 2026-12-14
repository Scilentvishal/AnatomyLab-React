import { describe,expect,it } from 'vitest'
import { atlasParts,atlasFrame,getAtlasPart,groupDefaultPart,groupOf,groupParts,groups } from './catalog'
import { cameraDistance,frameFromBounds } from './framing'

describe('public anatomy catalog',()=>{
 it('offers distinct searchable parts from the shipped atlas',()=>{
  expect(atlasParts).toHaveLength(236)
  expect(new Set(atlasParts.map(p=>p.id)).size).toBe(atlasParts.length)
  expect(groups.flatMap(g=>groupParts(g.id))).toHaveLength(atlasParts.length)
  expect(groupOf(getAtlasPart('femur-left')!)).toBe('joints')
  expect(groupOf(getAtlasPart('eye-left')!)).toBe('senses')
  expect(groupDefaultPart('cardiovascular')?.id).toBe('heart')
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
