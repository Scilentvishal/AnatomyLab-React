import parts from './atlas-parts.json'
import type { Point3 } from './types'
import type { ModuleId } from '../modules/syllabus/lessons'
import { frameFromBounds } from './framing'
export type AtlasSystem='integumentary'|'skeletal'|'muscular'|'cardiovascular'|'respiratory'|'nervous'|'other'
export type GroupId=ModuleId|'muscular'|'respiratory'|'skin'|'glands'
export interface AtlasPart {id:string;name:string;system:AtlasSystem;tissue:string;center:Point3;min:Point3;max:Point3}
export const atlasParts=parts as AtlasPart[]
const byId=new Map(atlasParts.map(part=>[part.id,part]))
export const getAtlasPart=(id:string)=>byId.get(id)
export const atlasFrame=(part:AtlasPart)=>frameFromBounds(part.min,part.max)
export const groups: {id:GroupId;title:string;module?:ModuleId}[]=[
 {id:'cardiovascular',title:'Heart & blood vessels',module:'cardiovascular'},
 {id:'respiratory',title:'Lungs & airways'},
 {id:'joints',title:'Bones & joints',module:'joints'},
 {id:'muscular',title:'Muscles & tendons'},
 {id:'nervous',title:'Brain & nerves',module:'nervous'},
 {id:'senses',title:'Sensory organs',module:'senses'},
 {id:'blood',title:'Blood & body fluids',module:'blood'},
 {id:'lymph',title:'Lymphatic & immune system',module:'lymph'},
 {id:'glands',title:'Endocrine glands'},
 {id:'skin',title:'Skin'},
]
export function groupOf(part:AtlasPart):GroupId{
 switch(part.system){case 'cardiovascular':return 'cardiovascular';case 'respiratory':return 'respiratory';case 'skeletal':return 'joints';case 'muscular':return 'muscular';case 'nervous':return 'nervous';case 'integumentary':return 'skin';case 'other':return part.id.startsWith('eye')?'senses':part.id==='spleen'||part.id==='thymus'?'lymph':'glands'}
}
export const groupParts=(group:GroupId)=>atlasParts.filter(p=>groupOf(p)===group)
export const groupTitle=(group:GroupId)=>groups.find(g=>g.id===group)?.title??group
export const groupDefaultPart=(group:GroupId)=>getAtlasPart(({cardiovascular:'heart',respiratory:'lung-left',joints:'femur-left',muscular:'biceps-brachii-left',nervous:'brain',senses:'eye-left',lymph:'spleen',glands:'thyroid',skin:'skin',blood:''})[group])??groupParts(group)[0]
