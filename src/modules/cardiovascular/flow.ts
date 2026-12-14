import type { StructureId } from '../../core/types'
export interface FlowStep { id: string; name: string; structure: StructureId; oxygenated: boolean }
export const flowSteps: readonly FlowStep[] = [
{id:'body-return',name:'Body tissues → venae cavae',structure:'vena-cava',oxygenated:false},
{id:'ra',name:'Right atrium',structure:'right-atrium',oxygenated:false},
{id:'tv',name:'Tricuspid valve',structure:'tricuspid',oxygenated:false},
{id:'rv',name:'Right ventricle',structure:'right-ventricle',oxygenated:false},
{id:'pv',name:'Pulmonary valve',structure:'pulmonary-valve',oxygenated:false},
{id:'pa',name:'Pulmonary arteries',structure:'pulmonary-artery',oxygenated:false},
{id:'lungs',name:'Lungs — gas exchange',structure:'lungs',oxygenated:true},
{id:'pveins',name:'Pulmonary veins',structure:'pulmonary-veins',oxygenated:true},
{id:'la',name:'Left atrium',structure:'left-atrium',oxygenated:true},
{id:'mv',name:'Mitral valve',structure:'mitral',oxygenated:true},
{id:'lv',name:'Left ventricle',structure:'left-ventricle',oxygenated:true},
{id:'av',name:'Aortic valve',structure:'aortic-valve',oxygenated:true},
{id:'ao',name:'Aorta → body tissues',structure:'aorta',oxygenated:true}
]
export function cardiacOutput(rate:number,strokeVolume:number):number {return rate*strokeVolume/1000}
export function stepAt(progress:number): number {return Math.floor(((progress%1+1)%1)*flowSteps.length)}
