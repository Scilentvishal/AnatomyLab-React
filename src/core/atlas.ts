import type { ModuleId } from '../modules/syllabus/lessons'
import type { StructureId } from './types'
export interface AtlasSelection {module:ModuleId; structure?:StructureId; lesson?:string}
export function routeMesh(name:string):AtlasSelection | null {
 if(name==='heart'||name==='coronary-arteries'||name==='cardiac-veins') return {module:'cardiovascular',structure:'heart',lesson:'heart-anatomy'}
 if(name==='aorta') return {module:'cardiovascular',structure:'aorta',lesson:'heart-anatomy'}
 if(name.startsWith('pulmonary-arteries')) return {module:'cardiovascular',structure:'pulmonary-artery',lesson:'heart-anatomy'}
 if(name.startsWith('pulmonary-veins')) return {module:'cardiovascular',structure:'pulmonary-veins',lesson:'heart-anatomy'}
 if(name.endsWith('vena-cava')) return {module:'cardiovascular',structure:'vena-cava',lesson:'heart-anatomy'}
 if(name.startsWith('arteries')) return {module:'cardiovascular',structure:'artery',lesson:'vessels'}
 if(name.startsWith('veins')) return {module:'cardiovascular',structure:'vein',lesson:'vessels'}
 if(name.includes('lung')||name==='bronchi') return {module:'cardiovascular',structure:'lungs',lesson:'circulation'}
 if(name.startsWith('eye')) return {module:'senses',lesson:'eye'}
 if(name==='spleen'||name==='thymus') return {module:'lymph',lesson:'lymph-organs'}
 if(name.includes('nerve')||name.includes('spinal')||name.includes('brain')||name.includes('sympathetic')) return {module:'nervous',lesson:name.includes('cranial')?'cranial-nerves':name.includes('sympathetic')?'autonomic':'spinal-nerves'}
 if(/femur|tibia|fibula|humerus|radius|ulna|clavicle|scapula|patella|vertebra|foot|hand|ribs|sternum|skull|pelvis/.test(name)) return {module:'joints',lesson:'joint-classification'}
 return null
}
