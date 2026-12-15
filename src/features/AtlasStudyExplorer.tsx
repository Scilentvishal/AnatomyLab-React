import {useMemo,useState} from 'react'
import {MousePointer2,Eye,Layers} from 'lucide-react'
import {Viewer} from '../components/Viewer'
import {SoftwareViewer,hasWebGL} from './SoftwareViewer'
import {SegmentedAtlas,type ColoredSubpart} from './SegmentedAtlas'
import {SectionControls} from './SectionControls'
import {StructurePicker,SelectedStudy,ProfileStudy,type StructureEntry} from './StructurePicker'
import {anatomyDetail,detailFrame,explodedOffset,outsideSlice,revealInSlice,sourceReferenceNames,subpartColor,systemContextParts} from '../core/subparts'
import { assetFile,getAtlasPart,groupTitle,type AtlasPart,type GroupId } from '../core/catalog'
import {structureStudy,subpartStudy} from '../modules/syllabus/subpart-info'
import {anatomyProfile,skeletonOverview} from '../modules/syllabus/study-profiles'
import type {Section} from '../core/section'

interface Props {part:AtlasPart;airways?:boolean;lessonContext?:boolean;initialSelection?:string;contextGroup?:GroupId}
export function AtlasStudyExplorer({part,airways=false,lessonContext=false,initialSelection='',contextGroup}:Props){
 const parts=useMemo(()=>(contextGroup?systemContextParts(part,contextGroup):anatomyDetail(part,airways,lessonContext)).map((p,i)=>({...p,color:subpartColor(i)})),[part.id,airways,lessonContext,contextGroup])
 const frame=useMemo(()=>detailFrame(parts),[parts])
 const related=useMemo(()=>[...new Set(parts.map(p=>p.meshId))].flatMap(id=>{const p=getAtlasPart(id);return p?sourceReferenceNames(p).map((name,i)=>({id:'ref:'+id+':'+i,name,part:p})):[]}),[parts])
 const [selected,setSelected]=useState(initialSelection),[hidden,setHidden]=useState<Set<string>>(new Set()),[isolated,setIsolated]=useState(false),[section,setSection]=useState<Section|null>(null),[explosion,setExplosion]=useState(false),[focused,setFocused]=useState(!contextGroup&&!!initialSelection),[focusRevision,refocus]=useState(0)
 const matches=(p:{id:string;meshId:string},id:string)=>Boolean(id)&&(p.id===id||p.meshId===id)
 const matchedParts=useMemo(()=>parts.filter(p=>matches(p,selected)),[parts,selected])
 const active=parts.find(p=>p.id===selected)??matchedParts[0],reference=related.find(p=>p.id===selected)
 const hiddenEffective=useMemo(()=>new Set(parts.filter(p=>hidden.has(p.id)||isolated&&!matches(p,selected)).map(p=>p.id)),[parts,hidden,isolated,selected])
 const entries:StructureEntry[]=[...parts.map(p=>({id:p.id,name:p.name,color:p.color,outside:outsideSlice(p,frame,section),approximate:!!p.approximate})),...related.map(r=>({id:r.id,name:r.name,reference:true}))]
 const grouped=useMemo(()=>{
  const groups=new Map<string,ColoredSubpart[]>()
  for(const structure of parts){
   const parent=getAtlasPart(structure.meshId)
   const file=parent?assetFile(parent):structure.system
   const entries=groups.get(file)??[]
   entries.push(structure)
   groups.set(file,entries)
  }
  return [...groups].map(([file,parts])=>({file,parts}))
 },[parts])
 const cameraFrame=useMemo(()=>{
  if(matchedParts.length&&(isolated||(!contextGroup&&focused))){
   const target=detailFrame(matchedParts)
   const offset=active?explodedOffset(active,frame,explosion?1:0):[0,0,0]
   return {...target,center:target.center.map((value,i)=>value+offset[i]!) as typeof target.center}
  }
  return explosion?{center:frame.center,size:frame.size.map(v=>v+Math.max(...frame.size)*.96) as typeof frame.size}:frame
 },[focused,isolated,matchedParts,active,explosion,frame,contextGroup])
 const resetFocus=()=>{setExplosion(false);setIsolated(false);setFocused(false)}
 const clear=()=>{setSelected('');setIsolated(false);setFocused(false)}
 const setIsolatedMode=(next:boolean)=>{
  if(!active)return
  setExplosion(false);setIsolated(next);setFocused(next)
  if(next){
   setHidden(previous=>{const copy=new Set(previous);matchedParts.forEach(p=>copy.delete(p.id));return copy})
   setSection(previous=>revealInSlice(active,frame,previous))
  }
  refocus(value=>value+1)
 }
 const toggleIsolation=()=>setIsolatedMode(!isolated)
 const choose=(id:string)=>{
  setSelected(id)
  refocus(value=>value+1)
  const item=parts.find(p=>matches(p,id))
  setFocused(!contextGroup&&!!item)
  if(item){setHidden(previous=>{const next=new Set(previous);parts.filter(p=>matches(p,id)).forEach(p=>next.delete(p.id));return next});setSection(previous=>revealInSlice(item,frame,previous))}
  else setIsolated(false)
 }
 const toggle=(id:string)=>{setIsolated(false);setHidden(previous=>{const next=new Set(previous);if(hiddenEffective.has(id))next.delete(id);else next.add(id);return next})}
 const showAll=()=>{setHidden(new Set());setIsolated(false);setFocused(false)}
 const displayName=(selected&&getAtlasPart(selected)?.name)??active?.name??reference?.name??(airways?'Trachea & bronchi':contextGroup?groupTitle(contextGroup):part.name)
 const regionProfile=anatomyProfile(part.id)
 const selectedProfile=active?anatomyProfile(active.name)??anatomyProfile(active.meshId):reference?anatomyProfile(reference.name):undefined
 const profile=selectedProfile??regionProfile
 const study=part.description&&(!active||active.meshId===part.id)?{characteristics:part.description,function:profile?.connections??part.description,...(part.source?{source:part.source}:{})}:active?subpartStudy(active):reference?structureStudy(reference.name,reference.part.tissue,reference.part.id):structureStudy(displayName,part.tissue,part.id)
 const notice=reference?'This structure is a study reference. Its geometry is merged or is not present in the current model, so it cannot be highlighted separately.':active?.approximate?'Surface teaching region: the boundaries are approximate, not a separate anatomical mesh.':active&&hiddenEffective.has(active.id)?'This structure is hidden. Check its box to show it.':active&&outsideSlice(active,frame,section)?'This structure is outside the current section. Click its name to reveal it.':undefined
 const options={entries,selected,hidden:hiddenEffective,onSelect:choose,onToggle:toggle,showAll,...(active?{isolate:toggleIsolation,isolated}:{})}
 const tag=isolated?'ISOLATED SUBPART':explosion?'EXPLODED TEACHING VIEW':section?'CROSS-SECTION':contextGroup?'MAIN SYSTEM CONTEXT':'SELECTABLE ANATOMY'
 return <>
 <div className="identify-strip click-identify" aria-live="polite"><MousePointer2 size={17}/><div><span>{selected?'Selected structure':'Select a structure'}</span><strong>{selected?displayName:'Click the 3D model or a name below'}</strong></div>{active&&<button className="outline-button" onClick={toggleIsolation}>{isolated?(contextGroup?'View in '+groupTitle(contextGroup):'Context'):'Isolate subpart'}</button>}{selected&&<button className="outline-button" onClick={clear}>Clear</button>}</div>
 <div className="locate-bar"><label>Find a structure<select aria-label="Find anatomical structure" value={selected} onChange={e=>e.target.value?choose(e.target.value):clear()}><option value="">All structures</option>{entries.map(e=><option key={e.id} value={e.id}>{e.name}{e.reference?' (reference only)':''}</option>)}</select></label></div>
 <div className="atlas-explore-tools">{contextGroup&&active&&<><button className="outline-button" aria-pressed={!isolated} onClick={()=>setIsolatedMode(false)}>View in {groupTitle(contextGroup)}</button><button className="outline-button" aria-pressed={isolated} onClick={()=>setIsolatedMode(true)}>Isolate subpart</button></>}<button className="outline-button" disabled={parts.length<2} aria-pressed={explosion} onClick={()=>{setExplosion(v=>!v);setSection(null);setIsolated(false)}}><Layers size={16}/>{explosion?'Reassemble':'Exploded view'}</button><button className="outline-button" onClick={()=>{setExplosion(false);setIsolated(false);setSection({axis:'z',depth:50})}}>Open front section</button></div>
 {explosion&&<p className="fine-print">Parts are separated radially for study; positions are not anatomical in this mode.</p>}
 <SectionControls section={section} onChange={value=>{setExplosion(false);setSection(value)}}/>
 <div className="detail-viewport">
 {hasWebGL()?<Viewer camera={[frame.center[0],frame.center[1],frame.center[2]+Math.max(...frame.size)*3]} target={frame.center} frame={cameraFrame} revision={focusRevision} className="detail-view" overlay={<div className="viewport-tag">{tag}</div>} onReset={resetFocus}>
 {grouped.map(g=><SegmentedAtlas key={g.file} file={g.file} parts={g.parts as ColoredSubpart[]} hidden={hiddenEffective} selected={selected} dimOthers={!!active&&!isolated} section={section} sectionFrame={frame} explosion={explosion?1:0} onSelect={choose}/>)}
 </Viewer>:<div className="viewer detail-view atlas-software"><SoftwareViewer assets={grouped.map(g=>({file:g.file,segments:g.parts.map(p=>({id:p.id,meshId:p.meshId,...(p.ranges?{ranges:p.ranges}:{}),color:p.color,...(explosion?{offset:explodedOffset(p,frame,1)}:{})}))}))} frame={cameraFrame} sectionFrame={frame} section={section} selectedName={selected} dimOthers={!!active&&!isolated} resetKey={focusRevision} identify hiddenNames={[...hiddenEffective]} onSelect={choose} onReset={resetFocus}/><div className="viewport-tag">{tag}</div></div>}
 </div>
 <div className="detail-caption"><span>Click to identify · Drag to rotate · Scroll to zoom</span>{section&&<span><Eye size={13}/> Section active</span>}</div>
 <SelectedStudy name={displayName} study={study} {...(notice?{notice}:{})}/>
 {profile&&<ProfileStudy profile={profile}/>}
 {regionProfile&&selectedProfile&&selectedProfile!==regionProfile&&<details className="anatomy-overview"><summary>{regionProfile.name} overview</summary><ProfileStudy profile={regionProfile}/></details>}
 {part.system==='skeletal'&&<details className="anatomy-overview"><summary>Skeletal system overview</summary><ProfileStudy profile={skeletonOverview}/></details>}
 <StructurePicker {...options}/>
 {related.length>0&&<p className="fine-print">Merged reference names are available for study but cannot be independently displayed. Additional source geometry is needed for exact segmentation.</p>}
 {parts.some(p=>p.approximate)&&<p className="fine-print">Colored teaching regions show approximate surface boundaries.</p>}
 </>
}
