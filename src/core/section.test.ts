import { describe,expect,it } from 'vitest'
import { chamberShell } from './geometry'
import { axisIndex,clipTriangle,sectionCoordinate,sectionNormal } from './section'
import type { Point3 } from './types'
describe('section plane',()=>{
 it('moves through each dimension of the selected part',()=>{
  const frame={center:[1,2,3] as Point3,size:[2,4,6] as Point3}
  expect(sectionCoordinate(frame,{axis:'z',depth:0})).toBe(6)
  expect(sectionCoordinate(frame,{axis:'z',depth:50})).toBe(3)
  expect(sectionCoordinate(frame,{axis:'x',depth:100})).toBe(0)
  expect(axisIndex('y')).toBe(1)
  expect(sectionNormal('z')).toEqual([0,0,-1])
 })
 it('clips triangles at the actual plane and discards hidden ones',()=>{
  expect(clipTriangle([[0,0,2],[1,0,2],[0,1,2]],'z',1)).toEqual([])
  const clipped=clipTriangle([[0,0,0],[1,0,0],[0,1,2]],'z',1)
  expect(clipped).toHaveLength(2)
  expect(clipped.flat().every(p=>p[2]<=1)).toBe(true)
  expect(clipped.flat().some(p=>p[2]===1)).toBe(true)
 })
})
describe('heart teaching shell',()=>{
 it('has a rear wall, cavity and an open front',()=>{
  const g=chamberShell(.29,20)
  g.computeBoundingBox()
  expect(g.boundingBox!.min.z).toBeLessThan(-.9)
  expect(g.boundingBox!.max.z).toBeLessThan(.0001)
  expect(g.index!.count).toBeGreaterThan(0)
  g.dispose()
 })
})
