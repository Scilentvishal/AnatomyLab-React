import { lazy, Suspense, useEffect, useState } from 'react'
import { DesktopAccess } from './features/DesktopAccess'
import { Activity, BookOpen, ChevronDown, ChevronRight, Layers, ScanLine, Menu, X, Box, Bookmark, Columns2, User, ArrowLeft, PlayCircle, Presentation, FolderKanban, PanelLeftClose, PanelLeftOpen } from 'lucide-react'
import { BodyExplorer, layerForGroup } from './features/BodyExplorer'
import { DetailPanel,AtlasPartPanel } from './features/DetailPanel'
import { AnatomyNavigation } from './features/AnatomyNavigation'
import { LessonText } from './features/StudyTools'
import { lessons,type ModuleId } from './modules/syllabus/lessons'
import { cardiovascular,sourceLinks } from './modules/cardiovascular/content'
import { useExplorer, type QualityPreset } from './core/store'
import { routeMesh } from './core/atlas'
import { getAtlasPart, groupOf, groupTitle, groupDefaultPart, groups,type GroupId,type AtlasPart } from './core/catalog'
import { navigate, useRoute, type AnatomyViewMode } from './core/router'
import type { Layer } from './core/types'
import {anatomyTopicForAtlas} from './modules/lab/anatomy'
import { getTopic, type LabTopic } from './modules/lab/catalog'
import { useStudy } from './modules/lab/study'
import './features/lab/lab.css'
const ExploreBiology = lazy(() => import('./features/teaching/ExploreBiology'))
const VisualLessons = lazy(() => import('./features/teaching/VisualLessons'))
const TeachingMode = lazy(() => import('./features/teaching/TeachingMode'))
const StudyResources = lazy(() => import('./features/teaching/StudyResources'))
const layerNames:Record<Layer,string>={skin:'Skin',skeleton:'Skeleton',circulation:'Blood vessels',respiratory:'Lungs',muscular:'Muscles',nervous:'Nerves',other:'Organs'}
export function App(){
 const route=useRoute()
 const section=route.section
 const [selection,setSelection]=useState('Human heart'),[mobileNav,setMobileNav]=useState(false),[notesOpen,setNotesOpen]=useState(true),[anatomySidebar,setAnatomySidebar]=useState(true)
 const bookmarks=useStudy(s=>s.saved),toggleBookmark=useStudy(s=>s.toggleSaved),notes=useStudy(s=>s.notes),setNote=useStudy(s=>s.setNote),setLastChapter=useStudy(s=>s.setLastChapter),recordRecent=useStudy(s=>s.recordRecentModel)
 const quality=useExplorer(s=>s.quality),setQuality=useExplorer(s=>s.setQuality)
 const layers=useExplorer(s=>s.layers),toggleLayer=useExplorer(s=>s.toggleLayer),setLayer=useExplorer(s=>s.setLayer),select=useExplorer(s=>s.select),setMode=useExplorer(s=>s.setMode),reset=useExplorer(s=>s.reset)

 const viewMode:AnatomyViewMode=route.section==='anatomy'?route.viewMode:'body'
 const part=route.section==='anatomy'&&route.partId?(getAtlasPart(route.partId)??null):null
 const atlasSelection=route.section==='anatomy'?route.selection:undefined
 const routeForPart=part?routeMesh(part.id):null
 const group:GroupId=part?groupOf(part):(route.section==='anatomy'&&route.group?route.group:(route.section==='anatomy'&&route.moduleId?(groups.find(g=>g.module===route.moduleId)?.id??'cardiovascular'):'cardiovascular'))
 const module:ModuleId=routeForPart?.module??(route.section==='anatomy'&&route.moduleId?route.moduleId:undefined)??(groups.find(g=>g.id===group)?.module??'cardiovascular')
 const lessonId:string=(route.section==='anatomy'?route.lessonId:undefined)??routeForPart?.lesson??lessons[module][0]?.id??'heart-anatomy'
 const lesson=lessons[module].find(l=>l.id===lessonId)??lessons[module][0]

 useEffect(()=>{
  if(route.section==='explore'){document.title='AnatomyLab 3D | Explore Biology';return}
  if(route.section==='lessons'){document.title='AnatomyLab 3D | Visual Lessons';return}
  if(route.section==='teaching'){document.title='AnatomyLab 3D | Teaching Mode';return}
  if(route.section==='resources'){document.title='AnatomyLab 3D | Study Resources';return}
  document.title=part?`AnatomyLab 3D | ${part.name}`:(viewMode==='body'?'AnatomyLab 3D | Human Anatomy':'AnatomyLab 3D | '+(lesson?.title??'Human Anatomy'))
 },[route,part,viewMode,lesson?.title])

 useEffect(()=>{
  if(route.section!=='anatomy')return
  if(route.partId){
   const targetPart=getAtlasPart(route.partId)
   if(!targetPart)return
   const meshRoute=routeMesh(targetPart.id)
   select(meshRoute?.structure??'heart',true)
   setMode('anatomy')
   setSelection(route.selection??targetPart.name)
   return
  }
  if(route.moduleId){
   const activeLessonId=route.lessonId??lessons[route.moduleId][0]?.id??'heart-anatomy'
   select('heart',true)
   setMode(activeLessonId==='circulation'?'flow':activeLessonId==='cycle'||activeLessonId==='conduction'||activeLessonId==='ecg'||activeLessonId==='joint-movement'?'cycle':'anatomy')
   setSelection(route.moduleId==='cardiovascular'?'Human heart':'')
   return
  }
  if(route.viewMode==='body'){
   if(route.group)setLayer(layerForGroup(route.group),true)
   reset()
  }
 },[route,reset,select,setLayer,setMode])

 if(!lesson)return null

 const setAnatomyViewMode=(nextMode:AnatomyViewMode)=>{
  if(route.section!=='anatomy'){
   navigate({section:'anatomy',viewMode:nextMode})
   return
  }
  navigate({...route,viewMode:nextMode})
 }
 const go=(id:ModuleId,topic?:string)=>{
  const next=lessons[id].find(l=>l.id===topic)??lessons[id][0]
  if(!next)return
  setMobileNav(false)
  const nextView:AnatomyViewMode=section==='anatomy'&&viewMode==='split'?'split':'detail'
  navigate({section:'anatomy',viewMode:nextView,moduleId:id,lessonId:next.id})
 }
 const handlePart=(item:AtlasPart,initialSelection?:string)=>{
  recordRecent({id:item.id,title:item.name,kind:'atlas'})
  setMobileNav(false)
  const nextView:AnatomyViewMode=section==='anatomy'&&viewMode==='split'?'split':'detail'
  navigate({
   section:'anatomy',
   viewMode:nextView,
   partId:item.id,
   ...(initialSelection?{selection:initialSelection}:{}),
  })
 }
 const handleGroup=(id:GroupId)=>{
  if(viewMode==='body'){
   setMobileNav(false)
   setLayer(layerForGroup(id),true)
   navigate({section:'anatomy',viewMode:'body',group:id})
   return
  }
  const item=groupDefaultPart(id)
  if(item)handlePart(item)
  else{const m=groups.find(g=>g.id===id)?.module;if(m)go(m);else navigate({section:'anatomy',viewMode:'body',group:id})}
 }
 const handleLabel=(name:string)=>{setSelection(name);const item=Object.values(cardiovascular.structures).find(s=>s.name===name);if(module==='cardiovascular'&&item)select(item.id,true)}
 const anatomyTopic=part?anatomyTopicForAtlas(part.id):undefined
 const relatedRoute=part?routeMesh(part.id):null
 const related=relatedRoute?lessons[relatedRoute.module].find(l=>l.id===relatedRoute.lesson)??lessons[relatedRoute.module][0]:undefined
 const resetBody=()=>{reset()}
 const openChapter=(cid:string)=>{setLastChapter(cid);navigate({section:'resources',tab:'syllabus',chapterId:cid})}
 const openPractice=(cid?:string)=>{navigate({section:'resources',tab:'practice',...(cid?{chapterId:cid}:{})})}
 const openAtlasId=(atlasId:string)=>{const item=getAtlasPart(atlasId);if(!item)return;handlePart(item)}
 const openLabTopic=(tid:LabTopic['id'])=>{const tp=getTopic(tid);if(tp)recordRecent({id:tp.id,title:tp.title,kind:'lab'});setMode('anatomy');navigate({section:'resources',tab:'labs',labTopicId:tid,labPage:'lab'})}
 const openVisualLesson=(lid?:string)=>{navigate({section:'lessons',...(lid?{lessonId:lid}:{})})}
 const openTeaching=(mid?:string)=>{navigate({section:'teaching',...(mid?{modelId:mid}:{})})}
 const title=viewMode==='body'?'Human body atlas':(part?.name??lesson.title)
 const showBody=viewMode==='body'||viewMode==='split',showDetail=viewMode==='detail'||viewMode==='split'
 const resourceLabAtlas=route.section==='resources'&&route.labAtlasId?getAtlasPart(route.labAtlasId):undefined
 return <div className="app-shell">
 <header className="topbar"><div className="brand"><div className="brand-icon"><Activity size={22}/></div><div><strong>Anatomy<span>Lab</span></strong><small>3D BIOLOGY & ANATOMY</small></div></div>
 <nav className="top-work-tabs" aria-label="Primary navigation">
  <button className={section==='explore'?'active':''} onClick={()=>navigate({section:'explore'})}><Layers size={15}/> Explore Biology</button>
  <button className={section==='anatomy'?'active':''} onClick={()=>section!=='anatomy'&&navigate({section:'anatomy',viewMode:'body'})}><Box size={15}/> Human Anatomy</button>
  <button className={section==='lessons'?'active':''} onClick={()=>section!=='lessons'&&navigate({section:'lessons'})}><PlayCircle size={15}/> Visual Lessons</button>
  <button className={section==='teaching'?'active':''} onClick={()=>section!=='teaching'&&navigate({section:'teaching'})}><Presentation size={15}/> Teaching Mode</button>
  <button className={section==='resources'?'active':''} onClick={()=>section!=='resources'&&navigate({section:'resources',tab:'syllabus'})}><FolderKanban size={15}/> Study Resources</button>
 </nav>
 <div className="header-right"><DesktopAccess/><label className="quality-control" title="Auto selects optimal detail for your device"><span>3D quality</span><select aria-label="3D quality" value={quality} onChange={e=>setQuality(e.target.value as QualityPreset)}><option value="auto">Auto</option><option value="low">Low (Fast)</option><option value="medium">Medium</option><option value="high">High</option></select></label>{section==='anatomy'&&<button className="icon-button mobile-menu" aria-label="Open anatomy navigation" onClick={()=>setMobileNav(v=>!v)}>{mobileNav?<X/>:<Menu/>}</button>}</div></header>
 {section==='explore'&&<Suspense fallback={<div className="lab-loading">Loading Explore Biology…</div>}><ExploreBiology onOpenHumanBody={()=>{resetBody();navigate({section:'anatomy',viewMode:'body'})}} onOpenAtlasPart={openAtlasId} onOpenAtlasTarget={target=>handlePart(target.part,target.selection)} onOpenLabTopic={openLabTopic} onOpenVisualLesson={openVisualLesson} onOpenTeachingMode={()=>openTeaching(part?.id)} onOpenChapter={openChapter}/></Suspense>}
 {route.section==='lessons'&&<Suspense fallback={<div className="lab-loading">Loading visual lessons…</div>}><VisualLessons initialLessonId={route.lessonId} onSelectLesson={id=>navigate({section:'lessons',lessonId:id})} onOpenAtlas={openAtlasId} onOpenTeaching={openTeaching} onPracticeChapter={openPractice}/></Suspense>}
 {route.section==='teaching'&&<Suspense fallback={<div className="lab-loading">Loading teaching mode…</div>}><TeachingMode initialModelId={route.modelId} onSelectModel={id=>navigate({section:'teaching',modelId:id})}/></Suspense>}
 {route.section==='resources'&&<Suspense fallback={<div className="lab-loading">Loading study resources…</div>}><StudyResources tab={route.tab} chapterId={route.chapterId} labTopicId={route.labTopicId} labAtlas={resourceLabAtlas} labPage={route.labPage} onNavigate={next=>navigate(next)} onOpenAtlasId={openAtlasId} onOpenAtlasPart={(item,sel)=>handlePart(item,sel)}/></Suspense>}
 {section==='anatomy'&&<main className={'app-main '+(anatomySidebar?'':'no-sidebar')}>
 {anatomySidebar&&<AnatomyNavigation group={group} part={part} topic={lessonId} open={mobileNav} onGroup={handleGroup} onPart={handlePart} onStructure={target=>handlePart(target.part,target.selection)} onTopic={go}/>}
 <section className={'workspace '+(viewMode!=='split'?'single-focus-workspace':'')}>
 <div className="workspace-head"><div><div className="breadcrumb">Human body <ChevronRight size={13}/> {groupTitle(group)}</div><h1>{title}</h1></div><div className="workspace-actions"><button type="button" className="outline-button" onClick={()=>setAnatomySidebar(v=>!v)} title="Toggle systems sidebar">{anatomySidebar?<><PanelLeftClose size={15}/> Hide panel</>:<><PanelLeftOpen size={15}/> Systems</>}</button>{viewMode==='detail'&&<button type="button" className="outline-button" onClick={()=>{resetBody();navigate({section:'anatomy',viewMode:'body',...(group!=='cardiovascular'?{group}:{})})}}><ArrowLeft size={15}/> Full body</button>}<div className="view-mode-switch" role="group" aria-label="Explorer layout"><button type="button" className={viewMode==='body'?'active':''} onClick={()=>{resetBody();setAnatomyViewMode('body')}}><User size={15}/> Full body</button><button type="button" className={viewMode==='detail'?'active':''} onClick={()=>setAnatomyViewMode('detail')}><Box size={15}/> Detailed view</button><button type="button" className={viewMode==='split'?'active':''} onClick={()=>setAnatomyViewMode('split')}><Columns2 size={15}/> Split</button></div><button type="button" className="outline-button" onClick={()=>openTeaching(part?.id)}><Presentation size={15}/> Present</button>{part&&<button className="outline-button" onClick={()=>toggleBookmark({id:part.id,title:part.name,kind:'atlas'})}><Bookmark size={16} fill={bookmarks.some(b=>b.id===part.id&&b.kind==='atlas')?'currentColor':'none'}/>{bookmarks.some(b=>b.id===part.id&&b.kind==='atlas')?'Saved':'Save'}</button>}</div></div>
 <div className={'explorer-layout '+(viewMode!=='split'?'single-pane':'')}>
 {showBody&&<div className="body-panel"><div className="panel-heading"><div><div className="eyebrow">BODY EXPLORER</div><h2>Human body</h2></div></div>
 <div className="layer-bar"><Layers size={15}/>{(Object.keys(layers) as Layer[]).map(layer=><button key={layer} className={layers[layer]?'active':''} aria-pressed={layers[layer]} onClick={()=>toggleLayer(layer)}>{layerNames[layer]}</button>)}</div>
 {group==='reproductive'&&<div className="layer-bar" aria-label="Reproductive anatomy model">
 <button aria-pressed={part?.variant==='ovarian'} className={part?.variant==='ovarian'?'active':''} onClick={()=>{const item=getAtlasPart('uterus');if(item)handlePart(item)}}>Ovarian anatomy</button>
 <button aria-pressed={part?.variant==='testicular'} className={part?.variant==='testicular'?'active':''} onClick={()=>{const item=getAtlasPart('testis-left');if(item)handlePart(item)}}>Testicular anatomy</button>
 </div>}
 <BodyExplorer group={group} module={module} part={part} onSelect={handlePart} onReset={resetBody}/>
 <div className="body-footer"><span>Double-click any structure on the body to open its detailed 3D view.</span><button onClick={()=>part?handlePart(part):select('heart',true)}><ScanLine size={15}/> Focus region</button></div>
 {(!part||related)&&<div className="notes-section"><button className="notes-toggle" onClick={()=>setNotesOpen(v=>!v)}><BookOpen size={18}/><strong>{part?'Related anatomy notes':'Anatomy notes'}</strong>{notesOpen?<ChevronDown size={18}/>:<ChevronRight size={18}/>}</button>{notesOpen&&<LessonText lesson={related??lesson} {...(module==='cardiovascular'?{structure:selection}:{})}/>}</div>}
 </div>}
 {showDetail&&(part?<AtlasPartPanel key={part.id+'/'+(atlasSelection??'')} part={part} {...(atlasSelection?{initialSelection:atlasSelection}:{})} onStudy={()=>{setMode('anatomy');navigate({section:'resources',tab:'labs',...(anatomyTopic?{labTopicId:anatomyTopic,labPage:'lab'}:{labAtlasId:part.id,labPage:'parts'})})}} {...(related&&relatedRoute?{related,onExplore:()=>go(relatedRoute.module,part.id==='heart'?'heart-anatomy':related.id)}:{})}/>:<DetailPanel key={lesson.id} module={module} lesson={lesson} selection={selection} onSelect={handleLabel}/>)}
 </div>
 {part&&<details className="atlas-note-box"><summary>Personal notes for {part.name}</summary><textarea aria-label={'Notes for '+part.name} value={notes['atlas:'+part.id]??''} maxLength={8000} placeholder="Add your anatomy observations…" onChange={e=>setNote('atlas:'+part.id,e.target.value)}/><small>Saved locally on this device.</small></details>}
 <footer className="footer"><span>Reference atlas: Z-Anatomy / BodyParts3D · CC BY-SA 4.0 · <a href="/models/LICENSE.md" target="_blank" rel="noreferrer">Credits</a></span><span>{sourceLinks.map((s,i)=><a key={s.url} href={s.url} target="_blank" rel="noreferrer">{i?' · ':''}{s.label}</a>)}</span></footer>
 </section>
 </main>}
 </div>
}
