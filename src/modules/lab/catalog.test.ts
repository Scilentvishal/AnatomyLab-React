import {describe,expect,it} from 'vitest'
import {topics,labCategories,fractionRemaining} from './catalog'
import {makeScene,sceneFrame} from './scenes'
import {sceneTransition} from './scene-transition'
import {diagrams} from '../../features/Schematic'
describe('learning lab',()=>{
 it('has unique topics spanning all categories and well-formed assessments',()=>{
  expect(new Set(topics.map(t=>t.id)).size).toBe(topics.length)
  expect(new Set(topics.map(t=>t.category))).toEqual(new Set(labCategories))
  for(const t of topics){expect(t.steps.length).toBeGreaterThan(1);expect(t.question.options[t.question.answer]).toBeTruthy();expect(new Set(t.parts.map(p=>p.id)).size).toBe(t.parts.length);expect(t.source).toMatch(/^https:\/\//)}
 })
 it('has finite renderable geometry and every selectable structure exists in some phase',()=>{
  for(const t of topics){
   const names=new Set<string>()
   for(let i=0;i<t.steps.length;i++){
    const scene=t.id==='cardiac'?diagrams.heart:makeScene(t.id,i)
    expect(scene.shapes.length+scene.tubes.length).toBeGreaterThan(0)
    for(const shape of scene.shapes){expect(shape.pos.every(Number.isFinite)).toBeTruthy();expect(shape.scale.every(x=>Number.isFinite(x)&&x>0)).toBeTruthy();names.add(shape.name)}
    for(const tube of scene.tubes){expect(tube.points.length).toBeGreaterThan(1);expect(tube.points.flat().every(Number.isFinite)).toBeTruthy();names.add(tube.name)}
   }
   for(const part of t.parts)expect(names.has(part.id),t.id+' '+part.id).toBeTruthy()
   expect(sceneFrame(t.id).size.every(v=>v>0)).toBeTruthy()
  }
 })
 it('moves the neuron marker through intermediate positions without moving the axon',()=>{
  const from=makeScene('neuron',0),to=makeScene('neuron',1)
  const transition=sceneTransition(from,to)
  const frame=transition(.5)
  const marker=frame.shapes.find(shape=>shape.motionId==='process-marker')!
  expect(marker.pos[0]).toBeCloseTo((-1.55-.82)/2)
  expect(frame.shapes.filter(shape=>shape.motionId==='process-marker')).toHaveLength(1)
  expect(frame.tubes[0]).toBe(to.tubes[0])
  expect(transition(0)).toBe(from)
  expect(transition(1)).toBe(to)
 })
 it('keeps all anatomy geometry finite in intermediate playback frames',()=>{
  for(const topic of topics.filter(topic=>topic.id!=='cardiac')){
   for(let i=0;i<topic.steps.length-1;i++){
    const frame=sceneTransition(makeScene(topic.id,i),makeScene(topic.id,i+1))(.5)
    for(const shape of frame.shapes)expect(shape.pos.every(Number.isFinite)&&shape.scale.every(value=>value>0)).toBe(true)
    for(const tube of frame.tubes)expect(tube.points.flat().every(Number.isFinite)&&tube.radius>0).toBe(true)
   }
  }
 })
 it('uses first-order normalized decay',()=>{expect(fractionRemaining(0)).toBe(1);expect(fractionRemaining(1)).toBe(.5);expect(fractionRemaining(3)).toBe(.125);expect(fractionRemaining(-1)).toBe(1)})
})
