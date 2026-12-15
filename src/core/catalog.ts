import parts from './atlas-parts.json'
import organParts from './teaching-organ-parts.json'
import type { Point3 } from './types'
import type { ModuleId } from '../modules/syllabus/lessons'
import { frameFromBounds } from './framing'
export type AtlasSystem='integumentary'|'skeletal'|'muscular'|'cardiovascular'|'respiratory'|'nervous'|'other'
export type GroupId=ModuleId|'vessels'|'brain'|'muscular'|'respiratory'|'skin'|'glands'|'digestive'|'urinary'|'reproductive'
export interface AtlasPart {id:string;name:string;system:AtlasSystem;tissue:string;center:Point3;min:Point3;max:Point3;asset?:'teaching-organs';group?:GroupId;description?:string;source?:string;topic?:string;variant?:'ovarian'|'testicular'}
export const teachingOrgans=organParts as AtlasPart[]
export const atlasParts=[...(parts as AtlasPart[]),...teachingOrgans]
const byId=new Map(atlasParts.map(part=>[part.id,part]))
export const getAtlasPart=(id:string)=>byId.get(id)
export const assetFile=(part:AtlasPart)=>part.asset??part.system
export const atlasFrame=(part:AtlasPart)=>frameFromBounds(part.min,part.max)
export const groups: {id:GroupId;title:string;module?:ModuleId}[]=[
 {id:'cardiovascular',title:'Heart',module:'cardiovascular'},
 {id:'vessels',title:'Blood vessels'},
 {id:'respiratory',title:'Lungs & airways'},
 {id:'digestive',title:'Digestive system'},
 {id:'urinary',title:'Kidneys & urinary system'},
 {id:'reproductive',title:'Reproductive system'},
 {id:'joints',title:'Bones & joints',module:'joints'},
 {id:'muscular',title:'Muscles & tendons'},
 {id:'brain',title:'Brain'},
 {id:'nervous',title:'Spinal cord & nerves',module:'nervous'},
 {id:'senses',title:'Sensory organs',module:'senses'},
 {id:'blood',title:'Blood & body fluids',module:'blood'},
 {id:'lymph',title:'Lymphatic & immune system',module:'lymph'},
 {id:'glands',title:'Endocrine glands'},
 {id:'skin',title:'Skin'},
]
export function groupOf(part:AtlasPart):GroupId{
 if(part.group)return part.group
 switch(part.system){
  case 'cardiovascular':return part.id==='heart'||part.id==='coronary-arteries'||part.id==='cardiac-veins'?'cardiovascular':'vessels'
  case 'respiratory':return 'respiratory'
  case 'skeletal':return 'joints'
  case 'muscular':return 'muscular'
  case 'nervous':return part.id==='brain'||part.id==='brainstem'||part.id==='cerebellum'||part.id==='cerebrum-deep-structures'?'brain':'nervous'
  case 'integumentary':return 'skin'
  case 'other':return part.id.startsWith('eye')?'senses':part.id==='spleen'||part.id==='thymus'?'lymph':'glands'
 }
}
export const groupParts=(group:GroupId)=>atlasParts.filter(p=>groupOf(p)===group)
export const groupTitle=(group:GroupId)=>groups.find(g=>g.id===group)?.title??group
export const groupDefaultPart=(group:GroupId)=>getAtlasPart(({cardiovascular:'heart',vessels:'aorta',respiratory:'lung-left',joints:'femur-left',muscular:'biceps-brachii-left',brain:'brain',nervous:'spinal-cord',senses:'eye-left',lymph:'spleen',glands:'thyroid',skin:'skin',blood:'',digestive:'liver',urinary:'kidney-left',reproductive:'uterus'})[group])??groupParts(group)[0]
