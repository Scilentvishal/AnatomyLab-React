import {useEffect,useMemo,useState} from 'react'
import {Activity, BookOpen, Bookmark, Brain, Check, ChevronLeft, ChevronRight, ClipboardList, FlaskConical, Focus, GraduationCap, HeartPulse, Layers, Microscope, Pause, Play, RotateCcw, Search, Target} from 'lucide-react'
import {getTopic,labCategories,topics,fractionRemaining,type LabCategory,type LabTopic} from '../../modules/lab/catalog'
import {useStudy} from '../../modules/lab/study'
import {getAtlasPart,type AtlasPart} from '../../core/catalog'
import {ProfileStudy} from '../StructurePicker'
import {anatomyProfile} from '../../modules/syllabus/study-profiles'
import {AtlasLabPage} from './AtlasLabPage'
import {searchAtlasStudies,type AtlasStudyTarget} from '../../core/atlas-search'
import {LabViewport} from './LabViewport'
import {OutputCalculator,EcgTrace} from '../StudyTools'
import './lab.css'

const icons={Anatomy:Layers,Physiology:Activity,Pathology:HeartPulse,Pharmacology:FlaskConical,Histology:Microscope}
const relatedTopics: Partial<Record<LabTopic['id'],LabTopic['id'][]>> = {
 'lung-detail':['breathing','diaphragm-detail','alveolus-exchange'], breathing:['lung-detail','diaphragm-detail','alveolus-exchange'], 'diaphragm-detail':['lung-detail','breathing'], 'alveolus-exchange':['lung-detail','breathing'],
 'kidney-detail':['nephron-detail','nephron','bladder-detail'], nephron:['kidney-detail','nephron-detail'], 'nephron-detail':['kidney-detail','nephron'], 'bladder-detail':['kidney-detail'],
 'brain-detail':['cord-detail','synapse-detail','reflex-arc-detail'], 'cord-detail':['brain-detail','reflex-arc-detail'],
 neuron:['synapse-detail','reflex-arc-detail'], 'synapse-detail':['neuron','brain-detail'], 'reflex-arc-detail':['cord-detail','neuron'],
 'skeletal-muscle':['sarcomere-detail','long-bone'], 'sarcomere-detail':['skeletal-muscle','muscle'],
 'ear-detail':['cochlea-corti-detail','long-bone'], 'cochlea-corti-detail':['ear-detail'],
 'ovarian-detail':['ovary-follicle-detail','blastocyst-detail'], 'ovary-follicle-detail':['ovarian-detail'], 'blastocyst-detail':['ovarian-detail'],
 'testicular-detail':['seminiferous-detail'], 'seminiferous-detail':['testicular-detail'],
 'upper-gut':['intestines-detail','biliary-detail','liver-detail','pancreas-detail'],
 'intestines-detail':['upper-gut','biliary-detail'],
 'biliary-detail':['liver-detail','pancreas-detail','lobule-detail','islet-detail'],
 'liver-detail':['biliary-detail','lobule-detail','portal-detail'],
 'pancreas-detail':['biliary-detail','islet-detail'],
 'portal-detail':['liver-detail','biliary-detail'],
 'lobule-detail':['liver-detail','biliary-detail'], 'islet-detail':['pancreas-detail','biliary-detail'],
 'long-bone':['bone','joint','ear-detail'], bone:['long-bone'], joint:['long-bone'],
}
export type LabPage='lab'|'library'|'tutor'|'assessment'|'parts'
type Page=LabPage
const maxStep=(topic:LabTopic)=>topic.steps.length-1
const pages:{id:Page;label:string;Icon:typeof Activity}[]=[{id:'lab',label:'Interactive lab',Icon:FlaskConical},{id:'parts',label:'Body parts',Icon:Layers},{id:'assessment',label:'Assessment',Icon:GraduationCap},{id:'library',label:'My study',Icon:Bookmark},{id:'tutor',label:'Study guide',Icon:Brain}]
function StudyNote({id,title,kind}:{id:string;title:string;kind:'atlas'|'lab'}){
 const key=kind+':'+id,notes=useStudy(s=>s.notes),setNote=useStudy(s=>s.setNote)
 return <section className="lab-card study-note"><h3><BookOpen size={18}/> Personal notes</h3><label htmlFor={'note-'+id}>Private notes for {title}</label><textarea id={'note-'+id} value={notes[key]??''} onChange={e=>setNote(key,e.target.value)} placeholder="Write your observations or revision notes…" maxLength={8000}/><span className="lab-muted">Saved automatically on this device.</span></section>
}
function TopicQuiz({topic}:{topic:LabTopic}){
 const score=useStudy(s=>s.score),complete=useStudy(s=>s.complete)
 const [answer,setAnswer]=useState<number|null>(null)
 return <section className="lab-card topic-quiz"><h3><GraduationCap size={18}/> Knowledge check</h3><p>{topic.question.prompt}</p>{topic.question.options.map((option,i)=><button key={option} className={'lab-answer '+(answer===i?(i===topic.question.answer?'right':'wrong'):'')} disabled={answer!==null} onClick={()=>{setAnswer(i);score(topic.id,i===topic.question.answer);if(i===topic.question.answer)complete(topic.id)}}>{option}</button>)}{answer!==null&&<div className="lab-result" role="status"><strong>{answer===topic.question.answer?'Correct!':'Review this concept'}</strong><p>{topic.question.explanation}</p><button className="lab-text-btn" onClick={()=>setAnswer(null)}><RotateCcw size={14}/> Try again</button></div>}</section>
}
function StudyGuide({topic}:{topic:LabTopic}){
 const [query,setQuery]=useState(''),[submitted,setSubmitted]=useState('')
 const matches=useMemo(()=>{const text=submitted.trim().toLowerCase();if(!text)return [];const words=text.split(/\W+/).filter(x=>x.length>3);return [...topic.parts.map(p=>({title:p.name,text:p.description})),...topic.steps.map(s=>({title:s.name,text:s.detail})),{title:topic.title,text:topic.summary}].map(item=>({...item,score:words.filter(w=>(item.title+' '+item.text).toLowerCase().includes(w)).length})).filter(i=>i.score>0).sort((a,b)=>b.score-a.score).slice(0,3)},[topic,submitted])
 return <div className="lab-content narrow"><section className="lab-card guide-card"><h2><Brain size={25}/> Contextual study guide</h2><p>Search the current topic’s curated explanations. This guide runs locally; it is not a generative AI or a medical advice service.</p><h3>{topic.title}</h3><form className="guide-form" onSubmit={e=>{e.preventDefault();setSubmitted(query)}}><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Ask about a structure or process" aria-label="Search study guide"/><button className="primary-button" type="submit">Search guide</button></form><div className="guide-suggestions">{topic.parts.map(p=><button key={p.id} onClick={()=>{setQuery(p.name);setSubmitted(p.name)}}>{p.name}</button>)}</div>{submitted&&<div className="guide-results" aria-live="polite">{matches.length?matches.map(m=><article key={m.title}><h3>{m.title}</h3><p>{m.text}</p></article>):<p>No matching explanation in this topic. Try one of the listed structures or review the source.</p>}</div>}<a href={topic.source} target="_blank" rel="noreferrer">Open educational reference</a></section></div>
}
function Assessment({onTopic}:{onTopic:(id:LabTopic['id'])=>void}){
 const [index,setIndex]=useState(0),[answers,setAnswers]=useState<Record<string,number>>({}),[finished,setFinished]=useState(false)
 const setScore=useStudy(s=>s.score),complete=useStudy(s=>s.complete)
 const topic=topics[index]!,value=answers[topic.id],total=Object.keys(answers).length,correct=topics.filter(t=>answers[t.id]===t.question.answer).length
 return <div className="lab-content narrow"><section className="lab-card assessment-card"><div className="lab-row"><div><h2>Mixed-topic assessment</h2><p>Review anatomy, physiology, pathology, pharmacology and histology.</p></div><span className="lab-pill">{total}/{topics.length} answered</span></div><div className="lab-progress"><i style={{width:total/topics.length*100+'%'}}/></div>
 {finished?<><div className="exam-score"><strong>{correct}/{topics.length}</strong><p>Correct answers</p></div><div className="exam-review">{topics.map(t=><button key={t.id} onClick={()=>onTopic(t.id)}><span>{answers[t.id]===t.question.answer?'✓':'○'} {t.title}</span><span>Review</span></button>)}</div><button className="primary-button" onClick={()=>{setAnswers({});setIndex(0);setFinished(false)}}>Start new assessment</button></>:<><p className="eyebrow">{topic.category} · {index+1} of {topics.length}</p><h3>{topic.question.prompt}</h3>{topic.question.options.map((option,i)=><button key={option} aria-pressed={value===i} className={'lab-answer '+(value===i?'picked':'')} onClick={()=>setAnswers(a=>({...a,[topic.id]:i}))}>{option}</button>)}<div className="lab-row"><button className="outline-button" disabled={index===0} onClick={()=>setIndex(i=>i-1)}><ChevronLeft size={16}/> Previous</button>{index<topics.length-1?<button className="primary-button" disabled={value===undefined} onClick={()=>setIndex(i=>i+1)}>Next <ChevronRight size={16}/></button>:<button className="primary-button" disabled={total!==topics.length} onClick={()=>{topics.forEach(t=>{const ok=answers[t.id]===t.question.answer;setScore(t.id,ok);if(ok)complete(t.id)});setFinished(true)}}>Submit assessment</button>}</div></>}
 </section><section className="lab-card"><h3>3D identification practice</h3><p>Choose any topic, then press Identify in the viewer to locate a named part without visible labels.</p><button className="outline-button" onClick={()=>onTopic('cardiac')}>Practice the heart</button></section></div>
}
function MyStudy({onTopic,onAtlas}:{onTopic:(id:LabTopic['id'])=>void;onAtlas:(part:AtlasPart)=>void}){
 const {saved,notes,completed,scores,toggleSaved}=useStudy()
 const noteEntries=Object.entries(notes).filter(([,v])=>v.trim())
 const matched=completed.filter(id=>getTopic(id))
 return <div className="lab-content narrow"><section className="lab-card"><h2>Study progress</h2><div className="study-stats"><div><strong>{matched.length}/{topics.length}</strong><span>Lab topics completed</span></div><div><strong>{Object.values(scores).filter(Boolean).length}</strong><span>Knowledge checks passed</span></div><div><strong>{saved.length}</strong><span>Saved structures & topics</span></div></div><div className="lab-progress"><i style={{width:matched.length/topics.length*100+'%'}}/></div></section><section className="lab-card"><h3>Bookmarks</h3>{saved.length?saved.map(item=><div className="saved-row" key={item.kind+item.id}><button onClick={()=>{if(item.kind==='lab'){const t=getTopic(item.id);if(t)onTopic(t.id)}else{const part=getAtlasPart(item.id);if(part)onAtlas(part)}}}>{item.title} <small>{item.kind==='atlas'?'Anatomy':'Lab'}</small></button><button aria-label={'Remove '+item.title} className="icon-button" onClick={()=>toggleSaved(item)}><Bookmark size={17} fill="currentColor"/></button></div>):<p className="lab-muted">Save topics or anatomy structures using their bookmark button.</p>}</section><section className="lab-card"><h3>Flashcards</h3><Flashcards onTopic={onTopic}/></section><section className="lab-card"><h3>Personal notes</h3>{noteEntries.length?noteEntries.map(([key,note])=>{const [kind,id]=key.split(':');const title=kind==='lab'?getTopic(id??'')?.title:getAtlasPart(id??'')?.name;return <div className="note-preview" key={key}><strong>{title??id}</strong><p>{note}</p><button className="lab-text-btn" onClick={()=>{if(kind==='lab'){const t=getTopic(id??'');if(t)onTopic(t.id)}else{const part=getAtlasPart(id??'');if(part)onAtlas(part)}}}>Open topic</button></div>}):<p className="lab-muted">Notes you write in individual topics appear here.</p>}</section></div>
}
function Flashcards({onTopic}:{onTopic:(id:LabTopic['id'])=>void}){
 const [index,setIndex]=useState(0),[revealed,setRevealed]=useState(false)
 const cards=useMemo(()=>topics.flatMap(t=>t.parts.map(p=>({...p,topic:t}))),[])
 const card=cards[index]!
 return <div className="flashcards"><span className="eyebrow">{card.topic.title} · {index+1}/{cards.length}</span><button className="flashcard" onClick={()=>setRevealed(r=>!r)}><strong>{revealed?card.description:card.name}</strong><span>{revealed?'Click to hide answer':'Click to reveal function'}</span></button><div className="lab-row"><button className="outline-button" onClick={()=>{setIndex(i=>(i+cards.length-1)%cards.length);setRevealed(false)}}><ChevronLeft size={16}/> Previous</button><button className="lab-text-btn" onClick={()=>onTopic(card.topic.id)}>Open lesson</button><button className="outline-button" onClick={()=>{setIndex(i=>(i+1)%cards.length);setRevealed(false)}}>Next <ChevronRight size={16}/></button></div></div>
}
function TopicLab({topic,onAtlas,onTopic}:{topic:LabTopic;onAtlas:(p:AtlasPart)=>void;onTopic:(id:LabTopic['id'])=>void}){
 const [step,setStep]=useState(0),[playing,setPlaying]=useState(false),[speed,setSpeed]=useState(1),[selected,setSelected]=useState(''),[practical,setPractical]=useState(false),[target,setTarget]=useState(0),[feedback,setFeedback]=useState('')
 const saved=useStudy(s=>s.saved),toggleSaved=useStudy(s=>s.toggleSaved),complete=useStudy(s=>s.complete),completed=useStudy(s=>s.completed)
 const part=topic.parts.find(p=>p.id===selected),phase=topic.steps[step]!,partAtlas=topic.atlasId?getAtlasPart(topic.atlasId):undefined
 const [isolated,setIsolated]=useState(false),[zoomed,setZoomed]=useState(false),[detailTab,setDetailTab]=useState<'structures'|'notes'|'quiz'>('structures')
 const topicProfile=anatomyProfile(topic.id)
 const profile=(part&&anatomyProfile(part.name))??topicProfile
 const anatomy=topic.category==='Anatomy'
 const related=(relatedTopics[topic.id]??[]).flatMap(id=>getTopic(id)??[])
 const isSaved=saved.some(x=>x.id===topic.id&&x.kind==='lab')
 const targetPart=topic.parts[target]!
 const activeTab=practical?'structures':detailTab
 useEffect(()=>{const stop=()=>{if(document.hidden)setPlaying(false)};document.addEventListener('visibilitychange',stop);return()=>document.removeEventListener('visibilitychange',stop)},[])
 const pick=(id:string)=>{setIsolated(false);setZoomed(anatomy&&!practical&&id!==selected);setSelected(previous=>anatomy&&!practical&&previous===id?'':id);if(practical)setFeedback(id===targetPart.id?'Correct — you located '+targetPart.name+'.':'Not quite. Try another part.')}
 const changeStep=(n:number)=>{setPlaying(false);setStep(n);if(practical){setSelected('');setFeedback('')}}
 const changePractical=()=>{setIsolated(false);setZoomed(false);setPractical(v=>!v);setPlaying(false);setSelected('');setFeedback('');setTarget(0);if(topic.category==='Pathology'||topic.id==='clot')setStep(maxStep(topic))}
 return <div className="lab-content"><div className="lab-title-row"><div><span className="eyebrow">{topic.category}</span><h1>{topic.title}</h1><p>{topic.summary}</p></div><button className={'outline-button '+(isSaved?'marked':'')} onClick={()=>toggleSaved({id:topic.id,title:topic.title,kind:'lab'})}><Bookmark size={18} fill={isSaved?'currentColor':'none'}/>{isSaved?'Saved':'Save'}</button></div>
 <div className="lab-work-grid"><section className="lab-card lab-model-card"><div className="lab-row model-head"><h3><Layers size={18}/> {topic.category==='Pathology'?'Comparison model':'3D exploration'}</h3><button className="outline-button" aria-pressed={practical} onClick={changePractical}><Target size={16}/> {practical?'Exit practice':'Identify'}</button></div>
 {practical&&<div className="practical-prompt"><strong>Locate: {targetPart.name}</strong><span>Double-click the model, or use the accessible choices below. {feedback}</span>{feedback.startsWith('Correct')&&<button className="outline-button" onClick={()=>{setTarget(t=>(t+1)%topic.parts.length);setFeedback('');setSelected('')}}>Next structure</button>}</div>}
 <LabViewport topic={topic} step={step} playing={playing&&!practical} speed={speed} onAdvance={setStep} selected={selected} onSelect={pick} practical={practical} isolated={isolated} zoomed={zoomed} onRestore={()=>{setIsolated(false);setZoomed(false)}}/>
 <div className="lab-model-footer">Drag to rotate · Double-click a structure · Scroll to zoom</div>
 {!anatomy&&<div className="lab-steps"><div className="lab-row"><strong>{phase.name}</strong><span>{step+1}/{topic.steps.length}</span></div><div className="lab-play"><button aria-label="Previous step" onClick={()=>changeStep((step+topic.steps.length-1)%topic.steps.length)}><ChevronLeft size={17}/></button><button aria-label={playing?'Pause process':'Play process'} onClick={()=>setPlaying(v=>!v)} disabled={practical}>{playing?<Pause size={18}/>:<Play size={18}/>}</button><button aria-label="Next step" onClick={()=>changeStep((step+1)%topic.steps.length)}><ChevronRight size={17}/></button><input type="range" aria-label="Process phase" min={0} max={maxStep(topic)} value={step} step={1} onChange={e=>changeStep(Number(e.target.value))}/><select aria-label="Process speed" value={speed} onChange={e=>setSpeed(Number(e.target.value))}><option value=".5">0.5×</option><option value="1">1×</option><option value="2">2×</option></select></div><div className="phase-buttons">{topic.steps.map((s,i)=><button key={s.name} className={i===step?'active':''} onClick={()=>changeStep(i)}>{s.name}</button>)}</div><p>{phase.detail}</p>{topic.id==='kinetics'&&<div className="relative-amount"><strong>{Math.round(fractionRemaining(step)*10000)/100}% remaining</strong><div className="lab-progress"><i style={{width:fractionRemaining(step)*100+'%'}}/></div><small>{step} hypothetical half-lives elapsed · normalized model</small></div>}</div>}</section>
 <aside className="lab-details">
  {!practical&&<div className="inspector-tabs lab-inspector-tabs" role="tablist" aria-label="Topic panels">
   <button type="button" role="tab" aria-selected={activeTab==='structures'} className={activeTab==='structures'?'active':''} onClick={()=>setDetailTab('structures')}><Layers size={15}/> Structures</button>
   <button type="button" role="tab" aria-selected={activeTab==='notes'} className={activeTab==='notes'?'active':''} onClick={()=>setDetailTab('notes')}><BookOpen size={15}/> Notes</button>
   <button type="button" role="tab" aria-selected={activeTab==='quiz'} className={activeTab==='quiz'?'active':''} onClick={()=>setDetailTab('quiz')}><GraduationCap size={15}/> Quiz</button>
  </div>}
  {activeTab==='structures'&&<>
   <section className="lab-card"><h3>{practical?'Identification choices':'Anatomical structures'}</h3><p className="lab-muted">{practical?'Choose the structure asked for above.':anatomy?'Double-click the model or select a structure to learn what it does.':'Double-click the model or select a name to highlight its geometry when visible.'}</p><div className="lab-parts">{topic.parts.map((p,index)=><button key={p.id} className={p.id===selected?'active':''} aria-pressed={p.id===selected} onClick={()=>pick(p.id)}><i style={{background:p.color}}/>{practical?'Structure color '+(index+1):p.name}</button>)}</div>{!practical&&part&&<div className="lab-structure-info"><span className="eyebrow">SELECTED STRUCTURE</span><h3>{part.name}</h3><p>{part.description}</p>{anatomy&&<button className="outline-button" aria-pressed={isolated} onClick={()=>{setZoomed(false);setIsolated(value=>!value)}}><Focus size={16}/>{isolated?'Show whole model':'Isolate & zoom'}</button>}</div>}{!practical&&partAtlas&&<button className="outline-button atlas-open" onClick={()=>onAtlas(partAtlas)}><Layers size={16}/> Open in body atlas</button>}<a href={topic.source} target="_blank" rel="noreferrer">Read educational reference</a></section>
   {!practical&&related.length>0&&<section className="lab-card"><h3>Related studies</h3><div className="related-pills">{related.map(t=><button key={t.id} className="outline-button" onClick={()=>onTopic(t.id)}>{t.title}</button>)}</div></section>}
  </>}
  {activeTab==='notes'&&<>
   {profile&&<ProfileStudy profile={profile}/>}
   {topicProfile&&profile!==topicProfile&&<details className="anatomy-overview"><summary>{topicProfile.name} overview</summary><ProfileStudy profile={topicProfile}/></details>}
   {topic.id==='cardiac'&&<section className="lab-card cardiac-calcs"><OutputCalculator/><EcgTrace/></section>}
   <StudyNote id={topic.id} title={topic.title} kind="lab"/>
   <section className="lab-card complete-card"><h3>Study checklist</h3><p>Mark this topic after reviewing its structures and completing the knowledge check.</p><button className="primary-button" disabled={completed.includes(topic.id)} onClick={()=>complete(topic.id)}><Check size={18}/>{completed.includes(topic.id)?'Completed':'Mark completed'}</button></section>
  </>}
  {activeTab==='quiz'&&<TopicQuiz key={topic.id} topic={topic}/>}
 </aside></div>
 </div>
}
export default function LabWorkspace({onAtlas,initialTopic,initialAtlas,initialPage,onSelectTopic,onSelectAtlas,onSelectPage}:{onAtlas:(p:AtlasPart,selection?:string)=>void;initialTopic?:LabTopic['id'];initialAtlas?:AtlasPart;initialPage?:Page;onSelectTopic?:(id:LabTopic['id'])=>void;onSelectAtlas?:(part:AtlasPart)=>void;onSelectPage?:(page:Page)=>void}){
 const [id,setId]=useState<LabTopic['id']>(initialTopic??'cardiac'),[page,setPage]=useState<Page>(initialPage??(initialAtlas?'parts':'lab')),[query,setQuery]=useState(''),[category,setCategory]=useState<LabCategory>(getTopic(initialTopic??'cardiac')?.category??'Physiology')
 const [atlasTarget,setAtlasTarget]=useState<AtlasStudyTarget|null>(initialAtlas?{part:initialAtlas,name:initialAtlas.name}:null)
 useEffect(()=>{
  if(initialTopic){const t=getTopic(initialTopic);if(t){setId(t.id);setCategory(t.category)}}
  if(initialAtlas){setAtlasTarget({part:initialAtlas,name:initialAtlas.name})}
  else if(initialPage!=='parts'){setAtlasTarget(null)}
  if(initialPage){setPage(initialPage)}
  else if(initialAtlas){setPage('parts')}
  else if(initialTopic){setPage('lab')}
 },[initialTopic,initialAtlas,initialPage])
 const chooseAtlas=(target:AtlasStudyTarget)=>{setAtlasTarget(target);setPage('parts');onSelectAtlas?.(target.part)}
 const topic=getTopic(id)??topics[0]!
 const completed=useStudy(s=>s.completed)
 const choose=(next:LabTopic['id'])=>{const t=getTopic(next);if(t){setId(next);setCategory(t.category);setPage('lab');onSelectTopic?.(next)}}
 const atlasMatches=useMemo(()=>query.trim()?searchAtlasStudies(query).slice(0,10):[],[query])
 const filtered=topics.filter(t=>query.trim()?([t.title,anatomyProfile(t.id)?.distinction,...t.parts.flatMap(p=>[p.name,anatomyProfile(p.name)?.distinction])].join(' ')).toLowerCase().includes(query.trim().toLowerCase()):t.category===category)
 return <main className="learning-workspace"><aside className="lab-sidebar"><div className="lab-side-heading"><span className="eyebrow">LEARNING WORKSPACE</span><h2>Study lab</h2></div><nav className="lab-nav" aria-label="Study lab navigation">{pages.map(({id:pid,label,Icon})=><button key={pid} onClick={()=>{setPage(pid);onSelectPage?.(pid)}} className={page===pid?'active':''}><Icon size={19}/>{label}</button>)}</nav><div className="lab-divider"/><label className="lab-search"><Search size={17}/><input placeholder="Find a topic" value={query} onChange={e=>setQuery(e.target.value)} aria-label="Find a learning topic"/></label><nav className="lab-categories" aria-label="Learning categories">{labCategories.map(c=>{const Icon=icons[c];return <button key={c} className={c===category&&!query?'active':''} onClick={()=>{setCategory(c);setQuery('');setPage('lab');if(topic.category!==c){const t=topics.find(t=>t.category===c);if(t){setId(t.id);onSelectTopic?.(t.id)}else{onSelectPage?.('lab')}}else{onSelectPage?.('lab')}}}>{Icon&&<Icon size={18}/>}{c}</button>})}</nav><div className="lab-topic-list">{filtered.map(t=><button key={t.id} onClick={()=>choose(t.id)} className={t.id===id&&page==='lab'?'active':''}><span>{t.title}</span>{completed.includes(t.id)?<Check size={15}/>:<ChevronRight size={15}/>}</button>)}{!filtered.length&&!atlasMatches.length&&<p>No matching topics.</p>}
 {page!=='parts'&&atlasMatches.length>0&&<><span className="nav-sublabel">Body parts</span>{atlasMatches.map(item=><button key={item.part.id+'/'+(item.selection??'')} onClick={()=>chooseAtlas(item)}><span>{item.name}</span><ChevronRight size={15}/></button>)}<button onClick={()=>{setPage('parts');onSelectPage?.('parts')}}>Browse matching body parts</button></>}
 </div></aside>
 <div className="lab-main">{page==='parts'?<AtlasLabPage target={atlasTarget} query={query} onSearch={setQuery} onChoose={chooseAtlas} onAtlas={onAtlas} onTopic={choose}/>:page==='lab'?<TopicLab key={topic.id} topic={topic} onAtlas={onAtlas} onTopic={choose}/>:page==='assessment'?<Assessment onTopic={choose}/>:page==='library'?<MyStudy onTopic={choose} onAtlas={onAtlas}/>:<StudyGuide key={topic.id} topic={topic}/>}</div></main>
}
