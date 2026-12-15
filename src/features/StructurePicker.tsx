import {useState} from 'react'
import {Check,Focus,Search} from 'lucide-react'
import type {StudyProfile} from '../modules/syllabus/study-profiles'
import type {StructureStudy} from '../modules/syllabus/subpart-info'
export interface StructureEntry {id:string;name:string;color?:string;reference?:boolean;outside?:boolean;approximate?:boolean}
interface Props {entries:StructureEntry[];selected:string;hidden:ReadonlySet<string>;onSelect:(id:string)=>void;onToggle:(id:string)=>void;showAll:()=>void;isolate?:()=>void;isolated?:boolean}
export function StructurePicker({entries,selected,hidden,onSelect,onToggle,showAll,isolate,isolated}:Props){
 const [query,setQuery]=useState('')
 const trimmed=query.trim().toLowerCase()
 const filtered=entries.filter(e=>e.name.toLowerCase().includes(trimmed))
 const renderable=entries.filter(e=>!e.reference),visible=renderable.filter(e=>!hidden.has(e.id)).length
 const clickable=filtered.filter(e=>!e.reference),references=filtered.filter(e=>e.reference)
 const renderRow=(entry:StructureEntry)=><div key={entry.id} className={'subpart-row '+(selected===entry.id?'chosen':'')+(entry.reference?' reference-row':'')}>
 {!entry.reference?<input type="checkbox" checked={!hidden.has(entry.id)} onChange={()=>onToggle(entry.id)} aria-label={'Show '+entry.name}/>:<span className="reference-marker" aria-hidden="true">·</span>}
 <button onClick={()=>onSelect(entry.id)} aria-pressed={selected===entry.id} className="subpart-choice"><span className="subpart-swatch" style={{background:entry.color??'#94a4b0'}}/><span>{entry.name}{entry.reference&&<small>Study reference · not individually segmented</small>}{entry.outside&&!entry.reference&&<small>Outside current slice</small>}{entry.approximate&&<small>Approximate study region</small>}</span>{selected===entry.id&&<Focus size={15}/>}</button>
 </div>
 return <section className="subpart-picker" aria-label="Anatomical structures">
 <div className="subpart-heading"><div><h3>Anatomical structures</h3><p>{visible} / {renderable.length} visible{renderable.some(e=>e.outside)?' · '+renderable.filter(e=>!hidden.has(e.id)&&!e.outside).length+' in slice':''}</p></div><div className="subpart-actions"><button onClick={showAll}><Check size={15}/> Show all</button>{isolate&&<button onClick={isolate}><Focus size={15}/> {isolated?'Show context':'Isolate'}</button>}</div></div>
 {entries.length>6&&<label className="subpart-search"><Search size={16}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Filter structures..." aria-label="Search anatomical structures"/></label>}
 {clickable.length>0&&<div className="subpart-list">{clickable.map(renderRow)}</div>}
 {references.length>0&&<details className="reference-collapse" open={trimmed.length>0||clickable.length===0}><summary>Reference subparts ({references.length})</summary><div className="subpart-list">{references.map(renderRow)}</div></details>}
 {!filtered.length&&<p className="subpart-empty">No matching structures.</p>}
 </section>
}
export function ProfileStudy({profile}:{profile:StudyProfile}){
 return <section className="selected-study anatomy-profile">
 <h3>{profile.name} study guide</h3>
 <dl>
 <div><dt>Special characteristic</dt><dd>{profile.distinction}</dd></div>
 <div><dt>Location</dt><dd>{profile.location}</dd></div>
 <div><dt>Landmarks</dt><dd>{profile.landmarks}</dd></div>
 <div><dt>Connections & function</dt><dd>{profile.connections}</dd></div>
 </dl>
 <a className="study-source" href={profile.source} target="_blank" rel="noreferrer">Read the anatomy reference</a>
 </section>
}

export function SelectedStudy({name,study,notice}:{name:string;study:StructureStudy;notice?:string}){
 return <section className="selected-study" aria-live="polite"><span className="eyebrow">SELECTED STRUCTURE</span><h3>{name}</h3>{notice&&<p className="study-notice">{notice}</p>}<dl><div><dt>Characteristics</dt><dd>{study.characteristics}</dd></div><div><dt>{study.groupFunction?'Function of this group':'Function'}</dt><dd>{study.function}</dd></div></dl>{study.source&&<a className="study-source" href={study.source} target="_blank" rel="noreferrer">Read about this anatomy in OpenStax</a>}</section>
}
