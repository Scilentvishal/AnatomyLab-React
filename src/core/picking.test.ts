import { describe, expect, it } from 'vitest'
import { BoxGeometry, Group, Mesh, MeshBasicMaterial, Plane, Raycaster, Vector3, DoubleSide } from 'three'
import { pointInScreenTriangle, visibleMeshRaycast, pickBodyPart } from './picking'

describe('visible model picking',()=>{
 it('does not pick an invisible atlas mesh or a child of a hidden group',()=>{
  const mesh=new Mesh(new BoxGeometry(2,2,2),new MeshBasicMaterial({side:DoubleSide}))
  mesh.raycast=visibleMeshRaycast
  const ray=new Raycaster(new Vector3(0,0,4),new Vector3(0,0,-1))
  expect(ray.intersectObject(mesh)).not.toHaveLength(0)
  mesh.visible=false
  expect(ray.intersectObject(mesh)).toHaveLength(0)
  mesh.visible=true
  const group=new Group();group.add(mesh);group.visible=false
  expect(ray.intersectObject(group)).toHaveLength(0)
 })
 it('excludes clipped front surfaces but retains the visible surface behind it',()=>{
  const mesh=new Mesh(new BoxGeometry(2,2,2),new MeshBasicMaterial({side:DoubleSide,clippingPlanes:[new Plane(new Vector3(0,0,-1),0)]}))
  mesh.raycast=visibleMeshRaycast
  const ray=new Raycaster(new Vector3(0,0,4),new Vector3(0,0,-1))
  const hits=ray.intersectObject(mesh)
  expect(hits.length).toBeGreaterThan(0)
  expect(hits.every(hit=>hit.point.z<0)).toBe(true)
  mesh.material.clippingPlanes=[new Plane(new Vector3(0,0,-1),-2)]
  expect(ray.intersectObject(mesh)).toHaveLength(0)
 })
 it('rejects points outside the rendered triangle and degenerate triangles',()=>{
  expect(pointInScreenTriangle(2,2,[[0,0,0],[10,0,0],[0,10,0]])).toBe(true)
  expect(pointInScreenTriangle(9,9,[[0,0,0],[10,0,0],[0,10,0]])).toBe(false)
  expect(pointInScreenTriangle(400,400,[[1,1,0],[1,1,0],[1,1,0]])).toBe(false)
  expect(pointInScreenTriangle(3,3,[[1,1,0],[2,2,0],[3,3,0]])).toBe(false)
 })
})


describe('main body organ selection',()=>{
 it('selects an underlying organ instead of the full-body skin shell or ghosted ribs',()=>{
  expect(pickBodyPart([{name:'skin',opacity:.65},{name:'sternum',opacity:.22},{name:'heart',opacity:1}])?.id).toBe('heart')
  expect(pickBodyPart([{name:'skin',opacity:.1},{name:'lung-left',opacity:.28}])?.id).toBe('lung-left')
 })
 it('preserves nearest solid anatomical structure and can navigate to other ghosted parts',()=>{
  expect(pickBodyPart([{name:'femur-left',opacity:1},{name:'veins-of-left-lower-limb',opacity:1}])?.id).toBe('femur-left')
  expect(pickBodyPart([{name:'skin',opacity:.22},{name:'brain',opacity:.22}])?.id).toBe('brain')
  expect(pickBodyPart([{name:'skin',opacity:.65}])?.id).toBe('skin')
  expect(pickBodyPart([])).toBeUndefined()
 })
})
