import { BufferGeometry, Float32BufferAttribute, type Mesh } from 'three'
import { atlasParts,getAtlasPart,groupOf,type AtlasPart,type GroupId } from './catalog'
import { frameFromBounds, type ModelFrame } from './framing'
import { axisIndex,sectionCoordinate,type Section } from './section'
import type {Point3} from './types'
import data from './atlas-subparts.json'
export type TriangleRange=[start:number,count:number]
export interface Subpart {
 id:string;name:string;meshId:string;system:AtlasPart['system'];tissue:string;min:Point3;max:Point3;ranges?:TriangleRange[];approximate?:boolean
}
interface SegmentData {id:string;name:string;ranges:TriangleRange[];min:Point3;max:Point3;approximate?:boolean}
interface SegmentEntry {segments:SegmentData[];reference:string[]}
const index:Record<string,SegmentEntry>=data as unknown as Record<string,SegmentEntry>
const colors=['#a9cde0','#f2c28c','#b6d4a3','#c6b5e8','#e5a5a8','#f0d893','#83c9bf','#c0b9a5','#91b2d9','#d3a0cb','#d5c9ef','#b5c0a0']
export function subpartColor(i:number){return colors[i%colors.length]!}
function whole(part:AtlasPart):Subpart{return {id:part.id,name:part.name,meshId:part.id,system:part.system,tissue:part.tissue,min:part.min,max:part.max}}
export function subpartsFor(part:AtlasPart):Subpart[]{
 const segments=index[part.id]?.segments??[]
 return segments.length?segments.map(s=>({...s,meshId:part.id,system:part.system,tissue:part.tissue})):[whole(part)]
}
const supplementalMap:Record<string,string[]>={
 skin:['Epidermis','Dermis','Subcutaneous tissue'],
 spleen:['Splenic capsule','Red pulp','White pulp','Trabeculae'],
 'kidney-left':['Renal capsule','Renal cortex','Renal medulla','Renal pyramids','Renal columns','Renal papillae','Minor & major calyces','Renal pelvis','Nephron','Glomerulus','Glomerular (Bowman’s) capsule','Proximal convoluted tubule','Loop of Henle','Distal convoluted tubule','Collecting duct'],
 'kidney-right':['Renal capsule','Renal cortex','Renal medulla','Renal pyramids','Renal columns','Renal papillae','Minor & major calyces','Renal pelvis','Nephron','Glomerulus','Glomerular (Bowman’s) capsule','Proximal convoluted tubule','Loop of Henle','Distal convoluted tubule','Collecting duct'],
 liver:['Right lobe','Left lobe','Caudate lobe','Quadrate lobe','Falciform ligament','Hepatic lobule','Portal triad','Hepatocytes','Hepatic sinusoids'],
 pancreas:['Head of pancreas','Body of pancreas','Tail of pancreas','Main pancreatic duct','Pancreatic islets','Acinar cells'],
 gallbladder:['Fundus of gallbladder','Body of gallbladder','Neck of gallbladder','Cystic duct'],
 stomach:['Cardia','Fundus of stomach','Body of stomach','Pylorus','Gastric rugae','Pyloric sphincter'],
 'small-intestine':['Duodenum','Jejunum','Ileum','Intestinal villi'],
 colon:['Cecum','Ascending colon','Transverse colon','Descending colon','Sigmoid colon'],
 diaphragm:['Muscular dome','Central tendon','Caval opening','Esophageal hiatus','Aortic hiatus'],
 trachea:['Hyaline cartilage rings','Trachealis muscle','Carina','Respiratory epithelium'],
 'urinary-bladder':['Detrusor muscle','Trigone','Internal urethral sphincter'],
}
export function sourceReferenceNames(part:AtlasPart){
 const source=index[part.id]?.reference??[]
 const supplemental=supplementalMap[part.id]??(part.tissue==='artery'||part.tissue==='vein'?['Tunica intima','Tunica media','Tunica externa']:/^(femur|tibia|fibula|humerus|radius|ulna)-(left|right)$/.test(part.id)?['Compact bone','Spongy bone','Medullary cavity']:part.tissue==='muscle'?['Skeletal muscle fibers','Tendon']:part.id.startsWith('eye-')?['Retina','Optic nerve']:[])
 return [...new Set([...source,...supplemental])].filter(name=>/[a-z]/i.test(name))
}
export function anatomyDetail(part:AtlasPart,airways=false,lessonContext=false):Subpart[]{
 const related=lessonContext&&part.id==='spinal-cord'?['spinal-cord','spinal-nerve-roots-left','spinal-nerve-roots-right','sympathetic-trunk-left','sympathetic-trunk-right']:lessonContext&&part.id==='spleen'?['spleen','thymus']:airways?['trachea','bronchi']:part.id==='skull'?['skull','mandible']:part.id==='heart'?['heart','coronary-arteries','cardiac-veins']:part.id==='brain'?['brain','brainstem','cerebellum','cerebrum-deep-structures']:[part.id]
 return related.flatMap(id=>{const a=getAtlasPart(id);return a?subpartsFor(a):[]})
}
export function systemContextParts(part:AtlasPart,group:GroupId):Subpart[]{
 const siblings=atlasParts.filter(p=>groupOf(p)===group&&(!part.variant||!p.variant||p.variant===part.variant))
 return siblings.flatMap(p=>p.id===part.id?subpartsFor(p):[whole(p)])
}
export function detailFrame(parts:readonly Subpart[]):ModelFrame{
 const min:Point3=[Infinity,Infinity,Infinity],max:Point3=[-Infinity,-Infinity,-Infinity]
 for(const part of parts)for(let i=0;i<3;i++){min[i]=Math.min(min[i]!,part.min[i]!);max[i]=Math.max(max[i]!,part.max[i]!)}
 return parts.length?frameFromBounds(min,max):{center:[0,0,0],size:[1,1,1]}
}
export function outsideSlice(part:Subpart,frame:ModelFrame,section:Section|null){
 return !!section&&part.min[axisIndex(section.axis)]!>sectionCoordinate(frame,section)
}
export function revealInSlice(part:Subpart,frame:ModelFrame,section:Section|null):Section|null{
 if(!section||!outsideSlice(part,frame,section))return section
 const i=axisIndex(section.axis),extent=Math.max(frame.size[i]!,.001),limit=part.max[i]!
 return {...section,depth:Math.max(0,Math.min(100,Math.floor((100*(.5-(limit-frame.center[i]!)/extent)-1)/5)*5))}
}
export function indicesForRanges(geometry:BufferGeometry,ranges?:TriangleRange[]):Uint32Array{
 const index=geometry.index,count=index?.count??geometry.getAttribute('position').count
 if(!ranges)return Uint32Array.from({length:count},(_,i)=>index?index.getX(i):i)
 const size=ranges.reduce((n,r)=>n+r[1]*3,0),output=new Uint32Array(size)
 let j=0
 for(const [start,length] of ranges)for(let i=start*3;i<(start+length)*3;i++){if(i>=count)throw Error('Subpart range exceeds source geometry');output[j++]=index?index.getX(i):i}
 return output
}
/** Compact independently drawable index ranges, keeping original positions and normals. */
export function segmentGeometry(mesh:Mesh,range?:TriangleRange[]):BufferGeometry{
 const original=mesh.geometry as BufferGeometry
 if(!range)return original.clone()
 const indices=indicesForRanges(original,range),g=new BufferGeometry()
 const vertexMap=new Map<number,number>(),reverse:number[]=[]
 for(let i=0;i<indices.length;i++){const v=indices[i]!;let target=vertexMap.get(v);if(target===undefined){target=reverse.length;vertexMap.set(v,target);reverse.push(v)}indices[i]=target}
 for(const key of ['position','normal']){const a=original.getAttribute(key);if(!a)continue;const array=new Float32Array(reverse.length*3);reverse.forEach((v,i)=>{array[i*3]=a.getX(v);array[i*3+1]=a.getY(v);array[i*3+2]=a.getZ(v)});g.setAttribute(key,new Float32BufferAttribute(array,3))}
 g.setIndex(Array.from(indices));g.computeBoundingBox();g.computeBoundingSphere();if(!g.getAttribute('normal'))g.computeVertexNormals()
 return g
}
export const segmentationStats={atlasParts:atlasParts.length,segmentedGroups:Object.values(index).filter(x=>x.segments.length).length,subparts:Object.values(index).reduce((n,x)=>n+x.segments.length,0)}

/** Radial teaching separation, in original world units. Original geometry is never mutated. */
export function explodedOffset(part:Subpart,frame:ModelFrame,amount:number):Point3{
 const center=part.min.map((v,i)=>(v+part.max[i]!)/2) as Point3
 const d=center.map((v,i)=>v-frame.center[i]!) as Point3
 const length=Math.hypot(...d)
 if(length<1e-6||amount<=0)return [0,0,0]
 const distance=Math.max(...frame.size)*.48*Math.min(1,amount)
 return d.map(v=>v/length*distance) as Point3
}
