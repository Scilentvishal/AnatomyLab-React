import { describe,it,expect } from 'vitest'
import { routeMesh } from './atlas'
import { lessons,moduleOrder } from '../modules/syllabus/lessons'
import { flowSteps,cardiacOutput,stepAt } from '../modules/cardiovascular/flow'
describe('anatomy routing',()=>{
 it('routes atlas meshes into corresponding lessons',()=>{expect(routeMesh('heart')?.structure).toBe('heart');expect(routeMesh('eye-left')?.module).toBe('senses');expect(routeMesh('sympathetic-trunk-left')?.lesson).toBe('autonomic');expect(routeMesh('femur-left')?.module).toBe('joints');expect(routeMesh('spleen')?.module).toBe('lymph');expect(routeMesh('skin')).toBeNull()})
 it('provides every module and unique lesson ids',()=>{const all=moduleOrder.flatMap(id=>lessons[id]);expect(moduleOrder).toHaveLength(6);expect(all).toHaveLength(32);expect(new Set(all.map(x=>x.id)).size).toBe(all.length);expect(all.every(x=>x.facts.length>0&&x.labels.length>0)).toBe(true)})
})
describe('cardiovascular physiology',()=>{
 it('preserves pulmonary and systemic route order',()=>{expect(flowSteps.map(s=>s.structure)).toEqual(['vena-cava','right-atrium','tricuspid','right-ventricle','pulmonary-valve','pulmonary-artery','lungs','pulmonary-veins','left-atrium','mitral','left-ventricle','aortic-valve','aorta']);expect(flowSteps.slice(0,6).every(s=>!s.oxygenated)).toBe(true)})
 it('computes cardiac output in L/min',()=>{expect(cardiacOutput(75,70)).toBe(5.25);expect(cardiacOutput(0,70)).toBe(0)})
 it('wraps simulation progress safely',()=>{expect(stepAt(0)).toBe(0);expect(stepAt(1)).toBe(0);expect(stepAt(.999)).toBe(flowSteps.length-1);expect(stepAt(-.001)).toBe(flowSteps.length-1)})
})
