import {useMemo,useRef,useState} from 'react'
import {MousePointer2,Eye,Layers,BookOpen} from 'lucide-react'
import {Viewer} from '../components/Viewer'
import {HraOrganScene} from './HraOrganScene'
import {SoftwareViewer,hasWebGL} from './SoftwareViewer'
import {SegmentedAtlas,type ColoredSubpart} from './SegmentedAtlas'
import {SectionControls} from './SectionControls'
import {StructurePicker,SelectedStudy,ProfileStudy,type StructureEntry} from './StructurePicker'
import {anatomyDetail,detailFrame,explodedOffset,outsideSlice,revealInSlice,sourceReferenceNames,subpartColor,systemContextParts} from '../core/subparts'
import {hraOrganForAtlas} from '../core/hra-organs'
import {tissueColorForSubpart} from '../core/materials'
import type {ModelFrame} from '../core/framing'
import { assetFile,getAtlasPart,groupTitle,type AtlasPart,type GroupId } from '../core/catalog'
import {structureStudy,subpartStudy} from '../modules/syllabus/subpart-info'
import {anatomyProfile,skeletonOverview} from '../modules/syllabus/study-profiles'
import type {Section} from '../core/section'

type VizMode = 'realistic' | 'educational' | 'sectional' | 'isolated' | 'quiz'

interface Props {part:AtlasPart;airways?:boolean;lessonContext?:boolean;initialSelection?:string;contextGroup?:GroupId}
export function AtlasStudyExplorer({part,airways=false,lessonContext=false,initialSelection='',contextGroup}:Props){
 const hraSpec=!contextGroup&&!airways&&!lessonContext?hraOrganForAtlas(part.id):undefined
 const useHra=Boolean(hraSpec&&hasWebGL())
 const [hraFrame,setHraFrame]=useState<ModelFrame|null>(null)
 const [sliceOuterOnly,setSliceOuterOnly]=useState(hraSpec?.defaultSliceOuterOnly??true)
 const [ghostOuter,setGhostOuter]=useState(false)

 const parts=useMemo(()=>(contextGroup?systemContextParts(part,contextGroup):anatomyDetail(part,airways,lessonContext)).map((p,i)=>({...p,color:subpartColor(i)})),[part.id,airways,lessonContext,contextGroup])
 const frame=useMemo(()=>detailFrame(parts),[parts])
 const related=useMemo(()=>[...new Set(parts.map(p=>p.meshId))].flatMap(id=>{const p=getAtlasPart(id);return p?sourceReferenceNames(p).map((name,i)=>({id:'ref:'+id+':'+i,name,part:p})):[]}),[parts])
 const [selected,setSelected]=useState(initialSelection),[hidden,setHidden]=useState<Set<string>>(new Set()),[isolated,setIsolated]=useState(false),[section,setSection]=useState<Section|null>(hraSpec?.defaultSection??null),[explosion,setExplosion]=useState(false),[focused,setFocused]=useState(!contextGroup&&!!initialSelection),[focusRevision,refocus]=useState(0),[tab,setTab]=useState<'structures'|'guide'>('structures'),[vizMode,setVizMode]=useState<VizMode>(hraSpec?.defaultSection?'sectional':'realistic'),[quizIdx,setQuizIdx]=useState(0),[quizFeedback,setQuizFeedback]=useState('')
 const inspectorRef=useRef<HTMLElement>(null)
 const matches=(p:{id:string;meshId:string},id:string)=>Boolean(id)&&(p.id===id||p.meshId===id)
 const reference=related.find(r=>r.id===selected)
 const highlightId=reference?reference.part.id:selected
 const matchedParts=useMemo(()=>parts.filter(p=>matches(p,highlightId)),[parts,highlightId])
 const active=parts.find(p=>p.id===highlightId)??matchedParts[0]
 const hraActivePart=useHra&&hraSpec?hraSpec.parts.find(p=>p.id===selected):undefined
 const hraSelectableCount=useHra&&hraSpec?hraSpec.parts.length:parts.length

 const hiddenEffective=useMemo(
  ()=>useHra&&hraSpec
   ? new Set(hraSpec.parts.filter(p=>hidden.has(p.id)||(isolated&&Boolean(selected)&&p.id!==selected)).map(p=>p.id))
   : new Set(parts.filter(p=>hidden.has(p.id)||isolated&&!matches(p,highlightId)).map(p=>p.id)),
  [useHra,hraSpec,parts,hidden,isolated,highlightId,selected],
 )
 const realistic=vizMode!=='educational'

 const entries:StructureEntry[]=useHra&&hraSpec
  ? hraSpec.parts.map(p=>({id:p.id,name:p.name,color:realistic?p.color:p.eduColor}))
  : [...parts.map(p=>({id:p.id,name:p.name,color:realistic?tissueColorForSubpart(p):p.color,outside:outsideSlice(p,frame,section),approximate:!!p.approximate})),...related.map(r=>({id:r.id,name:r.name,reference:true}))]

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

 const activeHraFrame=hraFrame??{center:[0,0,0],size:[2.2,2.2,1.5]}
 const cameraFrame=useMemo(()=>{
  if(useHra){
   return explosion
    ? {center:activeHraFrame.center,size:activeHraFrame.size.map(v=>v*1.45) as ModelFrame['size']}
    : activeHraFrame
  }
  if(matchedParts.length&&(isolated||(!contextGroup&&focused))){
   const target=detailFrame(matchedParts)
   const offset=active?explodedOffset(active,frame,explosion?1:0):[0,0,0]
   return {...target,center:target.center.map((value,i)=>value+offset[i]!) as typeof target.center}
  }
  return explosion?{center:frame.center,size:frame.size.map(v=>v+Math.max(...frame.size)*.96) as typeof frame.size}:frame
 },[useHra,activeHraFrame,focused,isolated,matchedParts,active,explosion,frame,contextGroup])

 const resetFocus=()=>{setExplosion(false);setIsolated(false);setFocused(false);if(vizMode==='isolated')setVizMode('realistic')}
 const clear=()=>{setSelected('');setIsolated(false);setFocused(false);setQuizFeedback('');if(vizMode==='isolated')setVizMode('realistic')}
 const setIsolatedMode=(next:boolean)=>{
  if(useHra&&hraSpec){
   const target=hraActivePart??hraSpec.parts[0]
   if(!target)return
   if(!selected)setSelected(target.id)
   setExplosion(false);setIsolated(next);setFocused(next)
   if(next){
    setHidden(previous=>{const copy=new Set(previous);copy.delete(target.id);return copy})
    setVizMode('isolated')
   }else if(vizMode==='isolated'){
    setVizMode('realistic')
   }
   refocus(value=>value+1)
   return
  }
  const targetPart=active??parts[0]
  if(!targetPart)return
  if(!selected)setSelected(targetPart.id)
  setExplosion(false);setIsolated(next);setFocused(next)
  if(next){
   setHidden(previous=>{const copy=new Set(previous);parts.filter(p=>matches(p,targetPart.id)).forEach(p=>copy.delete(p.id));return copy})
   setSection(previous=>revealInSlice(targetPart,frame,previous))
   setVizMode('isolated')
  }else if(vizMode==='isolated'){
   setVizMode('realistic')
  }
  refocus(value=>value+1)
 }
 const toggleIsolation=()=>setIsolatedMode(!isolated)

 const quizPool=useHra&&hraSpec?hraSpec.parts:parts
 const quizTarget=quizPool[quizIdx%Math.max(1,quizPool.length)]

 const applyVizMode=(next:VizMode)=>{
  setVizMode(next)
  setQuizFeedback('')
  if(next==='realistic'||next==='educational'){
   setIsolated(false);setSection(null)
  }else if(next==='sectional'){
   setIsolated(false);setExplosion(false);setSection(prev=>prev??hraSpec?.defaultSection??{axis:'z',depth:50})
  }else if(next==='isolated'){
   setSection(null);setIsolatedMode(true)
  }else if(next==='quiz'){
   setIsolated(false);setSection(null);setExplosion(false);setSelected('');setFocused(false);setQuizIdx(0)
  }
 }

 const choose=(id:string)=>{
  if(vizMode==='quiz'&&quizTarget){
   setSelected(id)
   setQuizFeedback(id===quizTarget.id?`Correct — you located ${quizTarget.name}!`:'Not quite. Try double-clicking another region on the 3D model.')
   return
  }
  if(useHra&&hraSpec){
   setSelected(id)
   refocus(value=>value+1)
   setHidden(previous=>{const next=new Set(previous);next.delete(id);return next})
   return
  }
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
 const showAll=()=>{setHidden(new Set());setIsolated(false);setFocused(false);if(vizMode==='isolated')setVizMode('realistic')}

 const displayName=useHra
  ? (hraActivePart?.name??part.name)
  : (reference?.name??(selected&&getAtlasPart(selected)?.name)??active?.name??(airways?'Trachea & bronchi':contextGroup?groupTitle(contextGroup):part.name))

 const regionProfile=anatomyProfile(part.id)
 const selectedProfile=hraActivePart?anatomyProfile(hraActivePart.name):reference?anatomyProfile(reference.name):active?anatomyProfile(active.name)??anatomyProfile(active.meshId):undefined
 const profile=selectedProfile??regionProfile
 const study=useHra&&hraActivePart&&hraSpec
  ? {characteristics:part.description??hraSpec.title,function:hraActivePart.description,source:'https://humanatlas.io/3d-reference-library'}
  : reference?structureStudy(reference.name,reference.part.tissue,reference.part.id):part.description&&(!active||active.id===part.id)?{characteristics:part.description,function:profile?.connections??part.description,...(part.source?{source:part.source}:{})}:active?subpartStudy(active):structureStudy(displayName,part.tissue,part.id)
 const notice=useHra
  ? (hraActivePart&&hiddenEffective.has(hraActivePart.id)?'This structure is hidden. Check its box to show it.':undefined)
  : (reference?'Shown on parent mesh ('+reference.part.name+'). This fine structure is merged in the 3D model, so its parent region is highlighted.':active?.approximate?'Surface teaching region: the boundaries are approximate, not a separate anatomical mesh.':active&&hiddenEffective.has(active.id)?'This structure is hidden. Check its box to show it.':active&&outsideSlice(active,frame,section)?'This structure is outside the current section. Click its name to reveal it.':undefined)

 const canIsolate=Boolean(useHra?hraActivePart:active)
 const options={entries,selected,hidden:hiddenEffective,onSelect:choose,onToggle:toggle,showAll,...(canIsolate?{isolate:toggleIsolation,isolated}:{})}
 const tag=vizMode==='quiz'?'IDENTIFICATION QUIZ':isolated?'ISOLATED SUBPART':explosion?'EXPLODED TEACHING VIEW':section?(useHra?'MEDICAL 3D CROSS-SECTION · NIH HRA':'CROSS-SECTION'):vizMode==='educational'?'EDUCATIONAL COLORS':useHra?'MEDICAL 3D ORGAN · NIH HRA':contextGroup?'MAIN SYSTEM CONTEXT':'REALISTIC ANATOMY'
 const hasOuterShell=Boolean(hraSpec?.parts.some(p=>p.outerWall))

 return <div className="studio-split">
 <div className="studio-stage">
  <div className="explorer-toolbar" aria-live="polite">
   <div className="explorer-selection-pill">
    <MousePointer2 size={15}/>
    <span>{vizMode==='quiz'?'Quiz active':selected?<strong>{displayName}</strong>:'Double-click any part on the 3D model'}</span>
    {selected&&vizMode!=='quiz'&&<button type="button" className="toolbar-clear" onClick={clear}>Clear</button>}
   </div>
   <div className="explorer-toolbar-actions">
    <label className="quality-control" style={{fontSize:12}}>
     <select aria-label="Visualization mode" value={vizMode} onChange={e=>applyVizMode(e.target.value as VizMode)}>
      <option value="realistic">Realistic anatomy</option>
      <option value="educational">Educational colors</option>
      <option value="sectional">Sectional anatomy</option>
      <option value="isolated">Isolated structure</option>
      <option value="quiz">Identification quiz</option>
     </select>
    </label>
    {hraSelectableCount>=2&&vizMode!=='quiz'&&<button type="button" className="outline-button" aria-pressed={explosion} onClick={()=>{setExplosion(v=>!v);setSection(null);setIsolated(false);if(vizMode==='sectional'||vizMode==='isolated')setVizMode('realistic')}}><Layers size={14}/>{explosion?'Reassemble':'Explode'}</button>}
    {vizMode!=='quiz'&&<button type="button" className="outline-button" aria-pressed={ghostOuter} onClick={()=>setGhostOuter(v=>!v)}>{ghostOuter?'See-through: On':'See-through'}</button>}
   </div>
  </div>
  {vizMode==='quiz'&&quizTarget&&<div className="practical-prompt"><strong>Locate: {quizTarget.name}</strong><span>Double-click the matching structure directly on the 3D model. {quizFeedback}</span>{quizFeedback.startsWith('Correct')&&<button type="button" className="outline-button compact-btn" onClick={()=>{setQuizIdx(i=>(i+1)%quizPool.length);setQuizFeedback('');setSelected('')}}>Next structure</button>}</div>}
  {(vizMode==='sectional'||section)&&<SectionControls section={section} onChange={value=>{setExplosion(false);setSection(value);if(!value&&vizMode==='sectional')setVizMode('realistic')}}/>}
  {useHra&&hasOuterShell&&section&&!isolated&&(
   <div className="inside-entry" style={{padding:'6px 15px',borderBottom:'1px solid var(--line)'}}>
    <span>Section cut mode:</span>
    <button type="button" className="outline-button compact-btn" aria-pressed={sliceOuterOnly} onClick={()=>setSliceOuterOnly(v=>!v)}>
     {sliceOuterOnly?'Outer shell cut (internals intact)':'Full planar cut (all parts)'}
    </button>
   </div>
  )}
  {vizMode==='educational'&&<p className="fine-print">Educational color mode uses distinct artificial colors to help distinguish adjacent anatomical structures.</p>}
  {explosion&&<p className="fine-print">Parts are separated radially for study; positions are not anatomical in this mode.</p>}
  <div className="detail-viewport">
  {useHra&&hraSpec?(
   <Viewer camera={[activeHraFrame.center[0],activeHraFrame.center[1],activeHraFrame.center[2]+Math.max(...activeHraFrame.size)*2.6]} target={activeHraFrame.center} frame={cameraFrame} revision={focusRevision} className="detail-view" overlay={<div className="viewport-tag">{tag}</div>} onReset={resetFocus}>
    <HraOrganScene spec={hraSpec} selected={selected} hidden={hiddenEffective} dimOthers={Boolean(hraActivePart)&&!isolated&&vizMode!=='quiz'} isolated={isolated} explosion={explosion?1:0} realistic={realistic} ghostOuter={ghostOuter} section={section} sliceOuterOnly={sliceOuterOnly} flipX={part.id==='kidney-right'} onSelect={choose} onFrameChange={setHraFrame}/>
   </Viewer>
  ):hasWebGL()?<Viewer camera={[frame.center[0],frame.center[1],frame.center[2]+Math.max(...frame.size)*3]} target={frame.center} frame={cameraFrame} revision={focusRevision} className="detail-view" overlay={<div className="viewport-tag">{tag}</div>} onReset={resetFocus}>
  {grouped.map(g=><SegmentedAtlas key={g.file} file={g.file} parts={g.parts as ColoredSubpart[]} hidden={hiddenEffective} selected={highlightId} dimOthers={!!active&&!isolated&&vizMode!=='quiz'} seeThrough={ghostOuter} section={section} sectionFrame={frame} explosion={explosion?1:0} realistic={realistic} onSelect={choose}/>)}
  </Viewer>:<div className="viewer detail-view atlas-software"><SoftwareViewer assets={grouped.map(g=>({file:g.file,segments:g.parts.map(p=>({id:p.id,meshId:p.meshId,...(p.ranges?{ranges:p.ranges}:{}),color:realistic?tissueColorForSubpart(p):p.color,...(explosion?{offset:explodedOffset(p,frame,1)}:{})}))}))} frame={cameraFrame} sectionFrame={frame} section={section} selectedName={highlightId} dimOthers={!!active&&!isolated&&vizMode!=='quiz'} resetKey={focusRevision} identify hiddenNames={[...hiddenEffective]} onSelect={choose} onReset={resetFocus}/><div className="viewport-tag">{tag}</div></div>}
  </div>
  <div className="detail-caption"><span>Double-click to identify · Drag to rotate · Scroll to zoom</span>{section&&<span><Eye size={13}/> Section active</span>}</div>
 </div>
 <aside ref={inspectorRef} className="studio-inspector">
  <div className="inspector-tabs" role="tablist" aria-label="Inspection panels">
   <button type="button" role="tab" aria-selected={tab==='structures'} className={tab==='structures'?'active':''} onClick={()=>setTab('structures')}><Layers size={15}/> Structures ({hraSelectableCount})</button>
   <button type="button" role="tab" aria-selected={tab==='guide'} className={tab==='guide'?'active':''} onClick={()=>setTab('guide')}><BookOpen size={15}/> Study guide</button>
  </div>
  {vizMode==='quiz' ? (
   <div className="selected-study"><span className="eyebrow">QUIZ MODE</span><h3>Names hidden during identification</h3><p>Double-click structures directly on the 3D model to locate the requested target. Switch back to Realistic or Educational mode anytime to browse names.</p></div>
  ) : tab==='structures' ? <>
   {selected&&<div className="quick-selection-banner"><div><strong>{displayName}</strong><p>{study.function}</p></div><button type="button" className="lab-text-btn" onClick={()=>setTab('guide')}>Full guide →</button></div>}
   <StructurePicker {...options}/>
  </> : <>
   <SelectedStudy name={displayName} study={study} {...(notice?{notice}:{})}/>
   {profile&&<ProfileStudy profile={profile}/>}
   {regionProfile&&selectedProfile&&selectedProfile!==regionProfile&&<details className="anatomy-overview"><summary>{regionProfile.name} overview</summary><ProfileStudy profile={regionProfile}/></details>}
   {part.system==='skeletal'&&<details className="anatomy-overview"><summary>Skeletal system overview</summary><ProfileStudy profile={skeletonOverview}/></details>}
  </>}
  {!useHra&&related.length>0&&<p className="fine-print">Merged reference names are available for study but cannot be independently displayed.</p>}
  {!useHra&&parts.some(p=>p.approximate)&&<p className="fine-print">Colored teaching regions show approximate surface boundaries.</p>}
 </aside>
 </div>
}
