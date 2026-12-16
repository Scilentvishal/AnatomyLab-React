import { useState } from 'react'
import { Play, Pause, ScanEye, Box, Maximize2, Focus, MousePointer2, ArrowUpRight, Scissors, Layers, BookOpen } from 'lucide-react'
import { Viewer } from '../components/Viewer'
import { AtlasStudyExplorer } from './AtlasStudyExplorer'
import { HraOrganScene } from './HraOrganScene'
import { StructurePicker,SelectedStudy,ProfileStudy } from './StructurePicker'
import {anatomyProfile} from '../modules/syllabus/study-profiles'
import {structureStudy} from '../modules/syllabus/subpart-info'
import { Schematic,diagrams,flowPoints,diagramParts,diagramFrame } from './Schematic'
import { SoftwareViewer,hasWebGL } from './SoftwareViewer'
import { HRA_ORGANS } from '../core/hra-organs'
import type { ModelFrame } from '../core/framing'
import { useExplorer } from '../core/store'
import type { Lesson, ModuleId } from '../modules/syllabus/lessons'
import { EcgTrace, FlowControls, OutputCalculator, Quiz } from './StudyTools'
import { getAtlasPart,type AtlasPart } from '../core/catalog'
import { SectionControls } from './SectionControls'
import type { Section } from '../core/section'
import { axisIndex,sectionCoordinate } from '../core/section'
interface Props {module:ModuleId;lesson:Lesson;selection:string;onSelect:(label:string)=>void}
export function DetailPanel({module,lesson,selection,onSelect}:Props){
 const mode=useExplorer(s=>s.mode),setMode=useExplorer(s=>s.setMode),isPlaying=useExplorer(s=>s.isPlaying),setPlaying=useExplorer(s=>s.setPlaying),speed=useExplorer(s=>s.speed),setSpeed=useExplorer(s=>s.setSpeed),selected=useExplorer(s=>s.selected)
 const [view,setView]=useState<'atlas'|'schematic'>('atlas'),[focused,setFocused]=useState(false),[zoomed,setZoomed]=useState(false),[section,setSection]=useState<Section|null>(null),[showSlice,setShowSlice]=useState(false),[hidden,setHidden]=useState<Set<string>>(new Set()),[detailTab,setDetailTab]=useState<'structures'|'notes'>('structures')
 const [hraFrame,setHraFrame]=useState<ModelFrame|null>(null),[sliceOuterOnly,setSliceOuterOnly]=useState(true),[ghostOuter,setGhostOuter]=useState(false)
 const isHeart=module==='cardiovascular'&&lesson.model==='heart'
 const atlasMap:Partial<Record<Lesson['model'],string>>={eye:'eye-left',ear:'ear-left',nose:'nasal-cavity',tongue:'tongue',joint:'femur-left',vessel:'aorta',lymph:'spleen',nerve:'spinal-cord'}
 const mappedAtlasId=isHeart?(selected==='lungs'?'lung-left':'heart'):atlasMap[lesson.model]
 const atlasPart=mappedAtlasId?getAtlasPart(mappedAtlasId):undefined
 const atlasAvailable=Boolean(atlasPart)
 const isFlow=mode==='flow'&&isHeart
 const isAtlas=atlasAvailable&&view==='atlas'&&mode==='anatomy'
 const isQuiz=mode==='quiz'
 const useHraHeart=isHeart&&!isAtlas&&mode==='anatomy'&&hasWebGL()
 const hraHeart=HRA_ORGANS.heart
 const labelNames=useHraHeart?hraHeart.parts.map(p=>p.name):diagramParts(lesson.model)
 const profile=anatomyProfile(isHeart?'heart':selection)
 const hasPart=labelNames.includes(selection)
 const isolated=focused&&hasPart&&mode==='anatomy'&&!isAtlas
 const fullFrame=diagramFrame(lesson.model),frame=useHraHeart?(hraFrame??{center:[0,0,0],size:[2.2,2.2,1.5]}):diagramFrame(lesson.model,(isolated||zoomed&&hasPart&&!isAtlas&&mode==='anatomy')?selection:undefined)
 const activeSection=section
 const choose=(name:string)=>{
  setZoomed(!useHraHeart)
  setView('schematic')
  if(mode!=='anatomy')setMode('anatomy')
  setFocused(false)
  if(!useHraHeart){
   setSection(previous=>{
    if(!previous)return previous
    const i=axisIndex(previous.axis),f=diagramFrame(lesson.model,name),low=f.center[i]!-f.size[i]!/2
    if(low<=sectionCoordinate(fullFrame,previous))return previous
    const max=f.center[i]!+f.size[i]!/2
    return {...previous,depth:Math.max(0,Math.min(100,Math.floor((100*(.5-(max-fullFrame.center[i]!)/Math.max(fullFrame.size[i]!,.001))-1)/5)*5))}
   })
  }
  setHidden(prev=>{const next=new Set(prev);next.delete(name);return next})
  onSelect(name)
 }
 const inspect=(name:string)=>{choose(name);setFocused(true)}
 const identify=mode==='anatomy'&&!isAtlas
 const switchMode=(next:'anatomy'|'flow'|'cycle'|'quiz')=>{setFocused(false);setZoomed(false);setSection(null);setShowSlice(false);setMode(next);if(next!=='anatomy')setView('schematic')}
 const hiddenEffective=labelNames.filter(n=>hidden.has(n)||isolated&&n!==selection)
 const hraActivePart=useHraHeart?hraHeart.parts.find(p=>p.name===selection):undefined
 const selectedStudyInfo=hraActivePart?{characteristics:hraHeart.title,function:hraActivePart.description,source:'https://humanatlas.io/3d-reference-library'}:structureStudy(selection)
 const modeTabs=<div className="mode-tabs"><button className={mode==='anatomy'?'active':''} onClick={()=>switchMode('anatomy')}>Structure</button>{isHeart&&<button className={mode==='flow'?'active':''} onClick={()=>switchMode('flow')}>Blood flow</button>}<button className={mode==='cycle'?'active':''} onClick={()=>switchMode('cycle')}>Process</button><button className={mode==='quiz'?'active':''} onClick={()=>switchMode('quiz')}>Quiz</button></div>
 return <section className="detail-panel">
 <div className="panel-heading"><div><div className="eyebrow">DETAILED VIEW</div><h2>{isolated?selection:isHeart?'Human heart':lesson.title}</h2></div><div className="panel-header-actions">{focused&&<button className="outline-button" onClick={()=>setFocused(false)}><Maximize2 size={15}/> Whole model</button>}<div className="view-switch compact-switch"><button className={isAtlas?'active':''} disabled={!atlasAvailable||mode!=='anatomy'} onClick={()=>{setView('atlas');setSection(null);setShowSlice(false);setFocused(false);setZoomed(false)}}><Box size={14}/> Anatomy</button><button className={!isAtlas?'active':''} onClick={()=>{setView('schematic');setSection(isHeart&&mode==='anatomy'?hraHeart.defaultSection:null);setSliceOuterOnly(true);setShowSlice(false);setFocused(false);setZoomed(false);if(isQuiz)setMode('anatomy')}}><ScanEye size={14}/> {isHeart?'Inside heart':'3D diagram'}</button></div></div></div>
 {isAtlas&&atlasPart?<AtlasStudyExplorer key={atlasPart.id} part={atlasPart} lessonContext/>:!isQuiz&&<div className="studio-split">
 <div className="studio-stage">
  <div className="explorer-toolbar" aria-live="polite">
   <div className="explorer-selection-pill">
    <MousePointer2 size={15}/>
    <span>{hasPart?<strong>{selection}</strong>:'Double-click any part on the 3D model'}</span>
   </div>
   <div className="explorer-toolbar-actions">
    {hasPart&&<button type="button" className="outline-button" aria-pressed={focused} onClick={()=>focused?setFocused(false):inspect(selection)}><Focus size={14}/>{focused?'Show all':'Isolate'}</button>}
    {mode==='anatomy'&&<button type="button" className="outline-button" aria-pressed={showSlice||!!activeSection} onClick={()=>{const active=Boolean(showSlice||activeSection);setShowSlice(!active);if(active){setSection(null);if(useHraHeart)setSliceOuterOnly(false)}else{setSection({axis:'z',depth:50});if(useHraHeart)setSliceOuterOnly(true)}}}><Scissors size={14}/>Slice</button>}
    {useHraHeart&&activeSection&&<button type="button" className="outline-button" aria-pressed={sliceOuterOnly} onClick={()=>setSliceOuterOnly(v=>!v)}>{sliceOuterOnly?'Outer chambers cut':'Full cut'}</button>}
    {useHraHeart&&<button type="button" className="outline-button" aria-pressed={ghostOuter} onClick={()=>setGhostOuter(v=>!v)}>{ghostOuter?'See-through: On':'See-through'}</button>}
   </div>
  </div>
  {useHraHeart&&activeSection&&<p className="inside-note">Section active: cut outer chamber walls open to view the real interventricular septum, heart valves, and papillary muscles.</p>}
  {mode==='anatomy'&&(showSlice||activeSection)&&<SectionControls section={activeSection} onChange={value=>{setSection(value);if(!value)setShowSlice(false)}}/>}
  <div className="detail-viewport">
  {hasWebGL()?<Viewer camera={useHraHeart?[frame.center[0],frame.center[1],frame.center[2]+Math.max(...frame.size)*2.6]:[0,.15,7]} target={useHraHeart?frame.center:[0,0,0]} frame={frame} className="detail-view" onReset={()=>{setFocused(false);setZoomed(false)}} overlay={<div className="viewport-tag">{isolated?'ISOLATED STRUCTURE':useHraHeart?'MEDICAL CUTAWAY HEART · NIH HRA':isHeart?'OPEN CHAMBER TEACHING MODEL':'SCHEMATIC 3D MODEL'}</div>}>
  {useHraHeart?(
   <HraOrganScene spec={hraHeart} selected={hasPart?selection:''} hidden={hidden} dimOthers={hasPart&&!isolated} isolated={isolated} realistic ghostOuter={ghostOuter} section={activeSection} sliceOuterOnly={sliceOuterOnly} onSelect={choose} onFrameChange={setHraFrame}/>
  ):<Schematic kind={lesson.model} selected={selection} onSelect={choose} section={section} frame={fullFrame} identify={identify} isolated={isolated} hiddenNames={[...hidden]} playing={isPlaying} speed={speed} animate={mode==='cycle'||mode==='flow'} flow={isFlow}/>}
  </Viewer>:<div className="viewer detail-view"><SoftwareViewer shapes={diagrams[lesson.model].shapes} tubes={diagrams[lesson.model].tubes} hiddenNames={hiddenEffective} frame={frame} sectionFrame={fullFrame} {...(isFlow?{flow:flowPoints}:{})} selectedName={identify?selection:""} dimOthers={identify&&hasPart&&!isolated} identify={identify} section={section} onReset={()=>{setFocused(false);setZoomed(false)}} onSelect={choose}/></div>}
  </div>
  <div className="detail-caption"><span>Double-click to identify · Drag to rotate · Scroll to zoom</span></div>
 </div>
 <aside className="studio-inspector">
  {modeTabs}
  {mode==='anatomy'&&<>
   <div className="inspector-tabs" role="tablist" aria-label="Detail panels">
    <button type="button" role="tab" aria-selected={detailTab==='structures'} className={detailTab==='structures'?'active':''} onClick={()=>setDetailTab('structures')}><Layers size={15}/> Structures ({labelNames.length})</button>
    <button type="button" role="tab" aria-selected={detailTab==='notes'} className={detailTab==='notes'?'active':''} onClick={()=>setDetailTab('notes')}><BookOpen size={15}/> Study guide</button>
   </div>
   {detailTab==='structures'?<>
    {hasPart&&<div className="quick-selection-banner"><div><strong>{selection}</strong><p>{selectedStudyInfo.function}</p></div><button type="button" className="lab-text-btn" onClick={()=>setDetailTab('notes')}>Full guide →</button></div>}
    <StructurePicker entries={useHraHeart?hraHeart.parts.map(p=>({id:p.id,name:p.name,color:p.color})):labelNames.map(name=>({id:name,name,outside:!!section&&diagramFrame(lesson.model,name).center[axisIndex(section.axis)]!-diagramFrame(lesson.model,name).size[axisIndex(section.axis)]!/2>sectionCoordinate(fullFrame,section),color:diagrams[lesson.model].shapes.find(s=>s.name===name)?.color??diagrams[lesson.model].tubes.find(t=>t.name===name)?.color??'#77949a'}))} selected={hasPart?selection:''} hidden={new Set(hiddenEffective)} onSelect={choose} onToggle={name=>{setFocused(false);setHidden(prev=>{const next=new Set(prev);if(hiddenEffective.includes(name))next.delete(name);else next.add(name);return next})}} showAll={()=>{setHidden(new Set());setFocused(false)}} {...(hasPart?{isolate:()=>setFocused(v=>!v),isolated}:{})}/>
   </>:<>
    {hasPart&&<SelectedStudy name={selection} study={selectedStudyInfo}/>}
    {profile&&<ProfileStudy profile={profile}/>}
   </>}
   {isHeart&&<p className="inside-note">{useHraHeart?'Medical 3D cutaway (NIH Human Reference Atlas · CC BY 4.0): anterior chamber walls slice open to reveal the real interventricular septum, 4 heart valves, and papillary muscles.':'Anterior teaching view: the person’s right is on your left. Blue and red distinguish oxygen-poor and oxygen-rich pathways.'}</p>}
  </>}
  {isFlow?<FlowControls onSelect={inspect}/>:mode==='cycle'?<div className="simulation-controls"><div className="playback"><button aria-label={isPlaying?'Pause simulation':'Play simulation'} onClick={()=>setPlaying(!isPlaying)}>{isPlaying?<Pause size={18}/>:<Play size={18}/>}</button><strong>{lesson.model==='heart'?'Simplified heartbeat':'Teaching process'}</strong><select aria-label="Animation speed" value={speed} onChange={e=>setSpeed(Number(e.target.value))}><option value=".5">0.5×</option><option value="1">1×</option><option value="2">2×</option></select></div><p className="fine-print">{lesson.explanation} Some processes have a static schematic with explanatory notes.</p></div>:null}
  {mode!=='anatomy'&&<p className="fine-print">{lesson.explanation}</p>}
 </aside>
 </div>}
 {(isAtlas||isQuiz)&&modeTabs}
 {isQuiz&&<Quiz key={module} module={module}/>}
 {lesson.id==='output'&&<OutputCalculator/>}{(lesson.id==='ecg'||lesson.id==='conduction')&&<EcgTrace/>}
 </section>
}

interface AtlasDetailProps {part:AtlasPart;related?:Lesson;onExplore?:()=>void;onStudy?:()=>void;initialSelection?:string}
export function AtlasPartPanel({part,related,onExplore,onStudy,initialSelection}:AtlasDetailProps){
 const heart=part.id==='heart',lung=part.id==='lung-left'||part.id==='lung-right'
 const [airways,setAirways]=useState(false)
 return <section className="detail-panel">
 <div className="panel-heading"><div><span className="eyebrow">ISOLATED ANATOMY</span><h2>{part.name}</h2></div><div className="panel-header-actions"><span className="atlas-chip">{part.asset?'Teaching model':'Atlas model'}</span>{heart&&related&&onExplore&&<button className="primary-button compact-btn" onClick={onExplore}><ScanEye size={15}/> Inside heart <ArrowUpRight size={14}/></button>}{lung&&<button className="outline-button compact-btn" onClick={()=>setAirways(v=>!v)}><ScanEye size={15}/>{airways?'Lung lobes':'Airways'}</button>}{onStudy&&<button className="primary-button compact-btn" onClick={onStudy}><ScanEye size={15}/> Study lab <ArrowUpRight size={14}/></button>}</div></div>
 <AtlasStudyExplorer key={part.id+String(airways)} part={part} airways={airways} {...(!airways&&initialSelection?{initialSelection}:{})}/>
 {!heart&&related&&onExplore&&<div className="related-study"><div><span className="eyebrow">RELATED EXPLORATION</span><h3>{related.title}</h3><p>{related.summary}</p></div><button className="primary-button" onClick={onExplore}><ScanEye size={17}/> Explore related anatomy</button></div>}
 <p className="fine-print">{part.asset?'Simplified teaching geometry. Position and shape are approximate.':'Atlas geometry © Z-Anatomy / BodyParts3D, CC BY-SA 4.0. Educational reference, not a medical device.'}</p>
 </section>
}
