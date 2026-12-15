import {useMemo,useRef,useState} from 'react'
import {MousePointer2,Eye,Layers,Focus,Scissors,BookOpen} from 'lucide-react'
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
 const [selected,setSelected]=useState(initialSelection),[hidden,setHidden]=useState<Set<string>>(new Set()),[isolated,setIsolated]=useState(false),[section,setSection]=useState<Section|null>(null),[showSlice,setShowSlice]=useState(false),[explosion,setExplosion]=useState(false),[focused,setFocused]=useState(!contextGroup&&!!initialSelection),[focusRevision,refocus]=useState(0),[tab,setTab]=useState<'structures'|'guide'>('structures')
 const inspectorRef=useRef<HTMLElement>(null)
 const matches=(p:{id:string;meshId:string},id:string)=>Boolean(id)&&(p.id===id||p.meshId===id)
 const reference=related.find(r=>r.id===selected)
 const highlightId=reference?reference.part.id:selected
 const matchedParts=useMemo(()=>parts.filter(p=>matches(p,highlightId)),[parts,highlightId])
 const active=parts.find(p=>p.id===highlightId)??matchedParts[0]
 const hiddenEffective=useMemo(()=>new Set(parts.filter(p=>hidden.has(p.id)||isolated&&!matches(p,highlightId)).map(p=>p.id)),[parts,hidden,isolated,highlightId])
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
  const ref=related.find(r=>r.id===id)
  const targetId=ref?ref.part.id:id
  setSelected(id)
  refocus(value=>value+1)
  const item=parts.find(p=>matches(p,targetId))
  setFocused(!contextGroup&&!!item)
  if(item){setHidden(previous=>{const next=new Set(previous);parts.filter(p=>matches(p,targetId)).forEach(p=>next.delete(p.id));return next});setSection(previous=>revealInSlice(item,frame,previous))}
  else setIsolated(false)
  if(ref){setTab('guide');inspectorRef.current?.scrollTo({top:0,behavior:'smooth'})}
 }
 const toggle=(id:string)=>{setIsolated(false);setHidden(previous=>{const next=new Set(previous);if(hiddenEffective.has(id))next.delete(id);else next.add(id);return next})}
 const showAll=()=>{setHidden(new Set());setIsolated(false);setFocused(false)}
 const displayName=reference?.name??(selected&&getAtlasPart(selected)?.name)??active?.name??(airways?'Trachea & bronchi':contextGroup?groupTitle(contextGroup):part.name)
 const regionProfile=anatomyProfile(part.id)
 const selectedProfile=reference?anatomyProfile(reference.name):active?anatomyProfile(active.name)??anatomyProfile(active.meshId):undefined
 const profile=selectedProfile??regionProfile
 const study=reference?structureStudy(reference.name,reference.part.tissue,reference.part.id):part.description&&(!active||active.id===part.id)?{characteristics:part.description,function:profile?.connections??part.description,...(part.source?{source:part.source}:{})}:active?subpartStudy(active):structureStudy(displayName,part.tissue,part.id)
 const notice=reference?'Shown on parent mesh ('+reference.part.name+'). This fine structure is merged in the 3D model, so its parent region is highlighted.':active?.approximate?'Surface teaching region: the boundaries are approximate, not a separate anatomical mesh.':active&&hiddenEffective.has(active.id)?'This structure is hidden. Check its box to show it.':active&&outsideSlice(active,frame,section)?'This structure is outside the current section. Click its name to reveal it.':undefined
 const options={entries,selected,hidden:hiddenEffective,onSelect:choose,onToggle:toggle,showAll,...(active?{isolate:toggleIsolation,isolated}:{})}
 const tag=isolated?'ISOLATED SUBPART':explosion?'EXPLODED TEACHING VIEW':section?'CROSS-SECTION':contextGroup?'MAIN SYSTEM CONTEXT':'SELECTABLE ANATOMY'
 return <div className="studio-split">
 <div className="studio-stage">
  <div className="explorer-toolbar" aria-live="polite">
   <div className="explorer-selection-pill">
    <MousePointer2 size={15}/>
    <span>{selected?<strong>{displayName}</strong>:'Click any part on the 3D model'}</span>
    {selected&&<button type="button" className="toolbar-clear" onClick={clear}>Clear</button>}
   </div>
   <div className="explorer-toolbar-actions">
    {active&&<button type="button" className="outline-button" aria-pressed={isolated} onClick={toggleIsolation}><Focus size={14}/>{isolated?(contextGroup?'Full '+groupTitle(contextGroup):'Show all'):'Isolate'}</button>}
    {parts.length>=2&&<button type="button" className="outline-button" aria-pressed={explosion} onClick={()=>{setExplosion(v=>!v);setSection(null);setShowSlice(false);setIsolated(false)}}><Layers size={14}/>{explosion?'Reassemble':'Explode'}</button>}
    <button type="button" className="outline-button" aria-pressed={showSlice||!!section} onClick={()=>{const next=!(showSlice||!!section);setShowSlice(next);if(!next)setSection(null);else{setExplosion(false);setIsolated(false);setSection({axis:'z',depth:50})}}}><Scissors size={14}/>Slice</button>
   </div>
  </div>
  {(showSlice||section)&&<SectionControls section={section} onChange={value=>{setExplosion(false);setSection(value);if(!value)setShowSlice(false)}}/>}
  {explosion&&<p className="fine-print">Parts are separated radially for study; positions are not anatomical in this mode.</p>}
  <div className="detail-viewport">
  {hasWebGL()?<Viewer camera={[frame.center[0],frame.center[1],frame.center[2]+Math.max(...frame.size)*3]} target={frame.center} frame={cameraFrame} revision={focusRevision} className="detail-view" overlay={<div className="viewport-tag">{tag}</div>} onReset={resetFocus}>
  {grouped.map(g=><SegmentedAtlas key={g.file} file={g.file} parts={g.parts as ColoredSubpart[]} hidden={hiddenEffective} selected={highlightId} dimOthers={!!active&&!isolated} section={section} sectionFrame={frame} explosion={explosion?1:0} onSelect={choose}/>)}
  </Viewer>:<div className="viewer detail-view atlas-software"><SoftwareViewer assets={grouped.map(g=>({file:g.file,segments:g.parts.map(p=>({id:p.id,meshId:p.meshId,...(p.ranges?{ranges:p.ranges}:{}),color:p.color,...(explosion?{offset:explodedOffset(p,frame,1)}:{})}))}))} frame={cameraFrame} sectionFrame={frame} section={section} selectedName={highlightId} dimOthers={!!active&&!isolated} resetKey={focusRevision} identify hiddenNames={[...hiddenEffective]} onSelect={choose} onReset={resetFocus}/><div className="viewport-tag">{tag}</div></div>}
  </div>
  <div className="detail-caption"><span>Click to identify · Drag to rotate · Scroll to zoom</span>{section&&<span><Eye size={13}/> Section active</span>}</div>
 </div>
 <aside ref={inspectorRef} className="studio-inspector">
  <div className="inspector-tabs" role="tablist" aria-label="Inspection panels">
   <button type="button" role="tab" aria-selected={tab==='structures'} className={tab==='structures'?'active':''} onClick={()=>setTab('structures')}><Layers size={15}/> Structures ({parts.length})</button>
   <button type="button" role="tab" aria-selected={tab==='guide'} className={tab==='guide'?'active':''} onClick={()=>setTab('guide')}><BookOpen size={15}/> Study guide</button>
  </div>
  {tab==='structures' ? <>
   {selected&&<div className="quick-selection-banner"><div><strong>{displayName}</strong><p>{study.function}</p></div><button type="button" className="lab-text-btn" onClick={()=>setTab('guide')}>Full guide →</button></div>}
   <StructurePicker {...options}/>
  </> : <>
   <SelectedStudy name={displayName} study={study} {...(notice?{notice}:{})}/>
   {profile&&<ProfileStudy profile={profile}/>}
   {regionProfile&&selectedProfile&&selectedProfile!==regionProfile&&<details className="anatomy-overview"><summary>{regionProfile.name} overview</summary><ProfileStudy profile={regionProfile}/></details>}
   {part.system==='skeletal'&&<details className="anatomy-overview"><summary>Skeletal system overview</summary><ProfileStudy profile={skeletonOverview}/></details>}
  </>}
  {related.length>0&&<p className="fine-print">Merged reference names are available for study but cannot be independently displayed.</p>}
  {parts.some(p=>p.approximate)&&<p className="fine-print">Colored teaching regions show approximate surface boundaries.</p>}
 </aside>
 </div>
}
