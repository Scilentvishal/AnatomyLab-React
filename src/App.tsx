import { lazy, Suspense, useState } from 'react'
import { DesktopAccess } from './features/DesktopAccess'
import { Activity, BookOpen, ChevronDown, ChevronRight, Layers, ScanLine, RotateCcw, Menu, X, FlaskConical, Box, Bookmark, Focus } from 'lucide-react'
import { BodyExplorer } from './features/BodyExplorer'
import { DetailPanel,AtlasPartPanel } from './features/DetailPanel'
import { AnatomyNavigation } from './features/AnatomyNavigation'
import { LessonText } from './features/StudyTools'
import { lessons,type ModuleId } from './modules/syllabus/lessons'
import { cardiovascular,sourceLinks } from './modules/cardiovascular/content'
import { useExplorer } from './core/store'
import { routeMesh } from './core/atlas'
import { getAtlasPart, groupOf, groupTitle, groupDefaultPart, groups,type GroupId,type AtlasPart } from './core/catalog'
import type { Layer } from './core/types'
import {anatomyTopicForAtlas} from './modules/lab/anatomy'
import type {LabTopic} from './modules/lab/catalog'
import {useStudy} from './modules/lab/study'
import './features/lab/lab.css'
const LabWorkspace=lazy(()=>import('./features/lab/LabWorkspace'))
const layerNames:Record<Layer,string>={skin:'Skin',skeleton:'Skeleton',circulation:'Blood vessels',respiratory:'Lungs',muscular:'Muscles',nervous:'Nerves',other:'Organs'}
export function App(){
 const [module,setModule]=useState<ModuleId>('cardiovascular'),[group,setGroup]=useState<GroupId>('cardiovascular'),[lessonId,setLessonId]=useState('heart-anatomy'),[part,setPart]=useState<AtlasPart|null>(null),[selection,setSelection]=useState('Human heart'),[mobileNav,setMobileNav]=useState(false),[notesOpen,setNotesOpen]=useState(true)
 const [workspace,setWorkspace]=useState<'atlas'|'lab'>('atlas'),[focusOnly,setFocusOnly]=useState(false)
 const [atlasSelection,setAtlasSelection]=useState<string>()
 const [labTopic,setLabTopic]=useState<LabTopic['id']>(),[labAtlas,setLabAtlas]=useState<AtlasPart>()
 const bookmarks=useStudy(s=>s.saved),toggleBookmark=useStudy(s=>s.toggleSaved),notes=useStudy(s=>s.notes),setNote=useStudy(s=>s.setNote)
 const quality=useExplorer(s=>s.quality),setQuality=useExplorer(s=>s.setQuality)
 const layers=useExplorer(s=>s.layers),toggleLayer=useExplorer(s=>s.toggleLayer),select=useExplorer(s=>s.select),setMode=useExplorer(s=>s.setMode),reset=useExplorer(s=>s.reset)
 const lesson=lessons[module].find(l=>l.id===lessonId)??lessons[module][0]
 if(!lesson)return null
 const go=(id:ModuleId,topic?:string,focus=true)=>{const next=lessons[id].find(l=>l.id===topic)??lessons[id][0];if(!next)return;setModule(id);setGroup(id);setPart(null);setLessonId(next.id);setSelection(id==='cardiovascular'?'Human heart':'');select('heart',focus);setMode(next.id==='circulation'?'flow':next.id==='cycle'||next.id==='conduction'||next.id==='ecg'||next.id==='joint-movement'?'cycle':'anatomy');setMobileNav(false)}
 const handlePart=(item:AtlasPart,initialSelection?:string)=>{setAtlasSelection(initialSelection);setPart(item);setGroup(groupOf(item));setSelection(item.name);const route=routeMesh(item.id);if(route){setModule(route.module);setLessonId(route.lesson??lessons[route.module][0]?.id??'heart-anatomy')}select(route?.structure??'heart',true);setMode('anatomy');setMobileNav(false)}
 const handleGroup=(id:GroupId)=>{setGroup(id);const item=groupDefaultPart(id);if(item)handlePart(item);else{const m=groups.find(g=>g.id===id)?.module;if(m)go(m)}}
 const handleLabel=(name:string)=>{setSelection(name);const item=Object.values(cardiovascular.structures).find(s=>s.name===name);if(module==='cardiovascular'&&item)select(item.id,true)}
 const anatomyTopic=part?anatomyTopicForAtlas(part.id):undefined
 const relatedRoute=part?routeMesh(part.id):null
 const related=relatedRoute?lessons[relatedRoute.module].find(l=>l.id===relatedRoute.lesson)??lessons[relatedRoute.module][0]:undefined
 const resetBody=()=>{setFocusOnly(false);reset()}
 const title=part?.name??lesson.title
 return <div className="app-shell">
 <header className="topbar"><div className="brand"><div className="brand-icon"><Activity size={25}/></div><div><strong>Anatomy<span>Lab</span></strong><small>INTERACTIVE 3D ANATOMY</small></div></div><div className="top-divider"/><div className="course-heading"><span>Human Anatomy Explorer</span><small>Explore the human body in 3D</small></div><nav className="top-work-tabs" aria-label="Workspace"><button className={workspace==='atlas'?'active':''} onClick={()=>setWorkspace('atlas')}><Box size={16}/> Body explorer</button><button className={workspace==='lab'?'active':''} onClick={()=>{setMode('anatomy');setLabTopic(undefined);setLabAtlas(undefined);setWorkspace('lab')}}><FlaskConical size={16}/> Study lab</button></nav><div className="header-right"><DesktopAccess/><label className="quality-control" title="Efficient reduces rendering workload"><span>3D quality</span><select aria-label="3D quality" value={quality} onChange={e=>setQuality(e.target.value as "efficient"|"detailed")}><option value="efficient">Efficient</option><option value="detailed">Detailed</option></select></label><button className="top-reset" onClick={()=>{setWorkspace('atlas');setFocusOnly(false);go('cardiovascular','heart-anatomy',false);reset()}}><RotateCcw size={17}/> Full body</button><button className="icon-button mobile-menu" aria-label="Open anatomy navigation" onClick={()=>setMobileNav(v=>!v)}>{mobileNav?<X/>:<Menu/>}</button></div></header>
 {workspace==='lab'?<Suspense fallback={<div className="lab-loading">Loading study lab…</div>}><LabWorkspace {...(labTopic?{initialTopic:labTopic}:{})} {...(labAtlas?{initialAtlas:labAtlas}:{})} onAtlas={(item,initialSelection)=>{handlePart(item,initialSelection);setWorkspace('atlas')}}/></Suspense>:<main className="app-main">
 <AnatomyNavigation group={group} part={part} topic={lessonId} open={mobileNav} onGroup={handleGroup} onPart={handlePart} onStructure={target=>handlePart(target.part,target.selection)} onTopic={go}/>
 <section className={'workspace '+(focusOnly?'focused-workspace':'')}>
 <div className="workspace-head"><div><div className="breadcrumb">Human body <ChevronRight size={13}/> {groupTitle(group)}</div><h1>{title}</h1></div><div className="workspace-actions">{part&&<button className="outline-button" onClick={()=>toggleBookmark({id:part.id,title:part.name,kind:'atlas'})}><Bookmark size={16} fill={bookmarks.some(b=>b.id===part.id&&b.kind==='atlas')?'currentColor':'none'}/>{bookmarks.some(b=>b.id===part.id&&b.kind==='atlas')?'Saved':'Save anatomy'}</button>}<button className="outline-button" aria-pressed={focusOnly} onClick={()=>setFocusOnly(v=>!v)}><Focus size={16}/>{focusOnly?'Show body':'Focus view'}</button></div></div>
 <div className="explorer-layout">
 {!focusOnly&&<div className="body-panel"><div className="panel-heading"><div><div className="eyebrow">BODY EXPLORER</div><h2>Human body</h2></div><button className="outline-button" onClick={resetBody} aria-label="Return to full body"><RotateCcw size={16}/> Full body</button></div>
 <div className="layer-bar"><Layers size={15}/>{(Object.keys(layers) as Layer[]).map(layer=><button key={layer} className={layers[layer]?'active':''} aria-pressed={layers[layer]} onClick={()=>toggleLayer(layer)}>{layerNames[layer]}</button>)}</div>
 {group==='reproductive'&&<div className="layer-bar" aria-label="Reproductive anatomy model">
 <button aria-pressed={part?.variant==='ovarian'} className={part?.variant==='ovarian'?'active':''} onClick={()=>{const item=getAtlasPart('uterus');if(item)handlePart(item)}}>Ovarian anatomy</button>
 <button aria-pressed={part?.variant==='testicular'} className={part?.variant==='testicular'?'active':''} onClick={()=>{const item=getAtlasPart('testis-left');if(item)handlePart(item)}}>Testicular anatomy</button>
 </div>}
 <BodyExplorer group={group} module={module} part={part} onSelect={handlePart} onReset={resetBody}/>
 <div className="body-footer"><span>Click an anatomical structure to inspect it.</span><button onClick={()=>part?handlePart(part):select('heart',true)}><ScanLine size={15}/> Focus region</button></div>
 {(!part||related)&&<div className="notes-section"><button className="notes-toggle" onClick={()=>setNotesOpen(v=>!v)}><BookOpen size={18}/><strong>{part?'Related anatomy notes':'Anatomy notes'}</strong>{notesOpen?<ChevronDown size={18}/>:<ChevronRight size={18}/>}</button>{notesOpen&&<LessonText lesson={related??lesson} {...(module==='cardiovascular'?{structure:selection}:{})}/>}</div>}
 </div>}
 {part?<AtlasPartPanel key={part.id+'/'+(atlasSelection??'')} part={part} {...(atlasSelection?{initialSelection:atlasSelection}:{})} onStudy={()=>{setLabTopic(anatomyTopic);setLabAtlas(anatomyTopic?undefined:part);setWorkspace('lab')}} {...(related&&relatedRoute?{related,onExplore:()=>go(relatedRoute.module,part.id==='heart'?'heart-anatomy':related.id,true)}:{})}/>:<DetailPanel key={lesson.id} module={module} lesson={lesson} selection={selection} onSelect={handleLabel}/>}
 </div>
 {part&&<details className="atlas-note-box"><summary>Personal notes for {part.name}</summary><textarea aria-label={'Notes for '+part.name} value={notes['atlas:'+part.id]??''} maxLength={8000} placeholder="Add your anatomy observations…" onChange={e=>setNote('atlas:'+part.id,e.target.value)}/><small>Saved locally on this device.</small></details>}
 <footer className="footer"><span>Reference atlas: Z-Anatomy / BodyParts3D · CC BY-SA 4.0 · <a href="/models/LICENSE.md" target="_blank" rel="noreferrer">Credits</a></span><span>{sourceLinks.map((s,i)=><a key={s.url} href={s.url} target="_blank" rel="noreferrer">{i?' · ':''}{s.label}</a>)}</span></footer>
 </section>
 </main>}
 </div>
}
