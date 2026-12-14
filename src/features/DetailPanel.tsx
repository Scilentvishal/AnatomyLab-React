import { useState } from 'react'
import { Play, Pause, ScanEye, Box, Maximize2, Focus, MousePointer2, ArrowUpRight } from 'lucide-react'
import { Viewer } from '../components/Viewer'
import { AtlasStudyExplorer } from './AtlasStudyExplorer'
import { StructurePicker,SelectedStudy,ProfileStudy } from './StructurePicker'
import {anatomyProfile} from '../modules/syllabus/study-profiles'
import {structureStudy} from '../modules/syllabus/subpart-info'
import { Schematic,diagrams,flowPoints,diagramParts,diagramFrame } from './Schematic'
import { SoftwareViewer,hasWebGL } from './SoftwareViewer'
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
 const [view,setView]=useState<'atlas'|'schematic'>(lesson.model==='heart'?'schematic':'atlas'),[focused,setFocused]=useState(false),[zoomed,setZoomed]=useState(false),[section,setSection]=useState<Section|null>(null),[hidden,setHidden]=useState<Set<string>>(new Set())
 const isHeart=module==='cardiovascular'&&lesson.model==='heart'
 const atlasAvailable=isHeart||lesson.model==='eye'||lesson.model==='lymph'||lesson.model==='nerve'
 const isFlow=mode==='flow'&&isHeart
 const isAtlas=atlasAvailable&&view==='atlas'&&mode==='anatomy'
 const atlasPart=getAtlasPart(isHeart?(selected==='lungs'?'lung-left':'heart'):lesson.model==='eye'?'eye-left':lesson.model==='nerve'?'spinal-cord':'spleen')
 const isQuiz=mode==='quiz'
 const labelNames=diagramParts(lesson.model)
 const profile=anatomyProfile(isHeart?'heart':selection)
 const hasPart=labelNames.includes(selection)
 const isolated=focused&&hasPart&&mode==='anatomy'&&!isAtlas
 const fullFrame=diagramFrame(lesson.model),frame=diagramFrame(lesson.model,(isolated||zoomed&&hasPart&&!isAtlas&&mode==='anatomy')?selection:undefined)
 const choose=(name:string)=>{setZoomed(true);setView('schematic');if(mode!=='anatomy')setMode('anatomy');setFocused(false);setSection(previous=>{if(!previous)return previous;const i=axisIndex(previous.axis),f=diagramFrame(lesson.model,name),low=f.center[i]!-f.size[i]!/2;if(low<=sectionCoordinate(fullFrame,previous))return previous;const max=f.center[i]!+f.size[i]!/2;return {...previous,depth:Math.max(0,Math.min(100,Math.floor((100*(.5-(max-fullFrame.center[i]!)/Math.max(fullFrame.size[i]!,.001))-1)/5)*5))}});setHidden(prev=>{const next=new Set(prev);next.delete(name);return next});onSelect(name)}
 const inspect=(name:string)=>{choose(name);setFocused(true)}
 const identify=mode==='anatomy'&&!isAtlas
 const switchMode=(next:'anatomy'|'flow'|'cycle'|'quiz')=>{setFocused(false);setZoomed(false);setSection(null);setMode(next);if(next!=='anatomy')setView('schematic')}
 const hiddenEffective=labelNames.filter(n=>hidden.has(n)||isolated&&n!==selection)
 return <section className="detail-panel">
 <div className="panel-heading"><div><div className="eyebrow">DETAILED VIEW</div><h2>{isolated?selection:isHeart?'Human heart':lesson.title}</h2></div>{focused&&<button className="outline-button" onClick={()=>setFocused(false)}><Maximize2 size={16}/> Whole model</button>}</div>
 <div className="view-switch"><button className={isAtlas?'active':''} disabled={!atlasAvailable||mode!=='anatomy'} onClick={()=>{setView('atlas');setSection(null);setFocused(false);setZoomed(false)}}><Box size={15}/> Anatomy</button><button className={!isAtlas?'active':''} onClick={()=>{setView('schematic');setSection(null);setFocused(false);setZoomed(false);if(isQuiz)setMode('anatomy')}}><ScanEye size={15}/> {isHeart?'Inside heart':'3D diagram'}</button></div>
 {isAtlas&&atlasPart?<AtlasStudyExplorer key={atlasPart.id} part={atlasPart} lessonContext/>:!isQuiz&&<>
 <div className="identify-strip click-identify" aria-live="polite"><MousePointer2 size={17}/><div><span>{hasPart?'Selected structure':'Select a structure'}</span><strong>{hasPart?selection:'Click the 3D model or a name below'}</strong></div>{hasPart&&<button className="outline-button" onClick={()=>focused?setFocused(false):inspect(selection)}><Focus size={15}/>{focused?'Show context':'Isolate & zoom'}</button>}</div>
 {mode==='anatomy'&&<div className="locate-bar"><label>Find a structure<select aria-label="Find anatomical structure" value={hasPart?selection:''} onChange={e=>e.target.value?choose(e.target.value):(setFocused(false),setZoomed(false),onSelect(isHeart?'Human heart':''))}><option value="">All structures</option>{labelNames.map(name=><option key={name} value={name}>{name}</option>)}</select></label></div>}
 {mode==='anatomy'&&<SectionControls section={section} onChange={setSection}/>}
 <div className="detail-viewport">
 {hasWebGL()?<Viewer camera={[0,.15,7]} target={[0,0,0]} frame={frame} className="detail-view" onReset={()=>{setFocused(false);setZoomed(false)}} overlay={<div className="viewport-tag">{isolated?'ISOLATED TEACHING PART':isHeart?'OPEN CHAMBER TEACHING MODEL':'SCHEMATIC 3D MODEL'}</div>}>
 <Schematic kind={lesson.model} selected={selection} onSelect={choose} section={section} frame={fullFrame} identify={identify} isolated={isolated} hiddenNames={[...hidden]} playing={isPlaying} speed={speed} animate={mode==='cycle'||mode==='flow'} flow={isFlow}/>
 </Viewer>:<div className="viewer detail-view"><SoftwareViewer shapes={diagrams[lesson.model].shapes} tubes={diagrams[lesson.model].tubes} hiddenNames={hiddenEffective} frame={frame} sectionFrame={fullFrame} {...(isFlow?{flow:flowPoints}:{})} selectedName={identify?selection:""} dimOthers={identify&&hasPart&&!isolated} identify={identify} section={section} onReset={()=>{setFocused(false);setZoomed(false)}} onSelect={choose}/></div>}
 </div>
 <div className="detail-caption"><span>Click to identify · Drag to rotate · Scroll to zoom</span></div>
 {hasPart&&<SelectedStudy name={selection} study={structureStudy(selection)}/>}
 {profile&&<ProfileStudy profile={profile}/>}
 <StructurePicker entries={labelNames.map(name=>({id:name,name,outside:!!section&&diagramFrame(lesson.model,name).center[axisIndex(section.axis)]!-diagramFrame(lesson.model,name).size[axisIndex(section.axis)]!/2>sectionCoordinate(fullFrame,section),color:diagrams[lesson.model].shapes.find(s=>s.name===name)?.color??diagrams[lesson.model].tubes.find(t=>t.name===name)?.color??'#77949a'}))} selected={hasPart?selection:''} hidden={new Set(hiddenEffective)} onSelect={choose} onToggle={name=>{setFocused(false);setHidden(prev=>{const next=new Set(prev);if(hiddenEffective.includes(name))next.delete(name);else next.add(name);return next})}} showAll={()=>{setHidden(new Set());setFocused(false)}} {...(hasPart?{isolate:()=>setFocused(v=>!v),isolated}:{})}/>
 </>}
 {isHeart&&!isAtlas&&<p className="inside-note">Anterior teaching view: the person’s right is on your left. The open chambers show relative wall thickness and valves, not a clinical scan. Blue and red distinguish oxygen-poor and oxygen-rich pathways.</p>}
 <div className="mode-tabs"><button className={mode==='anatomy'?'active':''} onClick={()=>switchMode('anatomy')}>Structure</button>{isHeart&&<button className={mode==='flow'?'active':''} onClick={()=>switchMode('flow')}>Blood flow</button>}<button className={mode==='cycle'?'active':''} onClick={()=>switchMode('cycle')}>Process</button><button className={mode==='quiz'?'active':''} onClick={()=>switchMode('quiz')}>Quiz</button></div>
 {isQuiz?<Quiz key={module} module={module}/>:isFlow?<FlowControls onSelect={inspect}/>:mode==='cycle'?<div className="simulation-controls"><div className="playback"><button aria-label={isPlaying?'Pause simulation':'Play simulation'} onClick={()=>setPlaying(!isPlaying)}>{isPlaying?<Pause size={18}/>:<Play size={18}/>}</button><strong>{lesson.model==='heart'?'Simplified heartbeat':'Teaching process'}</strong><select aria-label="Animation speed" value={speed} onChange={e=>setSpeed(Number(e.target.value))}><option value=".5">0.5×</option><option value="1">1×</option><option value="2">2×</option></select></div><p className="fine-print">{lesson.explanation} Some processes have a static schematic with explanatory notes.</p></div>:null}
 {!isQuiz&&!isAtlas&&<p className="fine-print">{lesson.explanation}</p>}
 {lesson.id==='output'&&<OutputCalculator/>}{(lesson.id==='ecg'||lesson.id==='conduction')&&<EcgTrace/>}
 </section>
}

interface AtlasDetailProps {part:AtlasPart;related?:Lesson;onExplore?:()=>void;onStudy?:()=>void;initialSelection?:string}
export function AtlasPartPanel({part,related,onExplore,onStudy,initialSelection}:AtlasDetailProps){
 const heart=part.id==='heart',lung=part.id==='lung-left'||part.id==='lung-right'
 const [airways,setAirways]=useState(false)
 return <section className="detail-panel">
 <div className="panel-heading"><div><span className="eyebrow">ISOLATED ANATOMY</span><h2>{part.name}</h2></div><span className="atlas-chip">{part.asset?'Teaching model':'Atlas model'}</span></div>
 {heart&&related&&onExplore&&<div className="inside-entry"><button className="primary-button" onClick={onExplore}><ScanEye size={17}/> Go inside heart <ArrowUpRight size={16}/></button><span>Inspect chambers, valves and blood flow with the teaching model.</span></div>}
 {lung&&<div className="inside-entry"><button className="primary-button" onClick={()=>setAirways(v=>!v)}><ScanEye size={17}/>{airways?'Return to lung lobes':'Explore airways'}</button><span>{airways?'Isolated atlas airway meshes':'Inspect the trachea and branching bronchi.'}</span></div>}
 {onStudy&&<div className="inside-entry"><button className="primary-button" onClick={onStudy}><ScanEye size={17}/> Open detailed study <ArrowUpRight size={16}/></button></div>}
 <AtlasStudyExplorer key={part.id+String(airways)} part={part} airways={airways} {...(!airways&&initialSelection?{initialSelection}:{})}/>
 {!heart&&related&&onExplore&&<div className="related-study"><div><span className="eyebrow">RELATED EXPLORATION</span><h3>{related.title}</h3><p>{related.summary}</p></div><button className="primary-button" onClick={onExplore}><ScanEye size={17}/> Explore related anatomy</button></div>}
 <p className="fine-print">{part.asset?'Simplified teaching geometry. Position and shape are approximate.':'Atlas geometry © Z-Anatomy / BodyParts3D, CC BY-SA 4.0. Source-order segments recovered from the atlas export. Educational reference, not a medical device.'}</p>
 </section>
}
