import { useMemo,useState } from 'react'
import { Search,ChevronDown,ChevronRight,HeartPulse,Bone,Droplets,Network,Brain,Eye,Wind,Activity,Layers,Info,Focus } from 'lucide-react'
import { groups,groupOf,groupParts,type GroupId,type AtlasPart } from '../core/catalog'
import {searchAtlasStudies,type AtlasStudyTarget} from '../core/atlas-search'
import { lessons,type ModuleId } from '../modules/syllabus/lessons'
const icons={cardiovascular:HeartPulse,respiratory:Wind,digestive:Activity,urinary:Droplets,reproductive:Network,joints:Bone,muscular:Activity,nervous:Brain,senses:Eye,blood:Droplets,lymph:Network,glands:Layers,skin:Layers}
interface Props{group:GroupId;part:AtlasPart|null;topic:string;open:boolean;onGroup:(id:GroupId)=>void;onPart:(part:AtlasPart)=>void;onStructure:(target:AtlasStudyTarget)=>void;onTopic:(id:ModuleId,topic:string)=>void}
export function AnatomyNavigation({group,part,topic,open,onGroup,onPart,onStructure,onTopic}:Props){
 const [search,setSearch]=useState(''),[showAll,setShowAll]=useState(false)
 const term=search.trim().toLowerCase()
 const matches=useMemo(()=>term?searchAtlasStudies(term).filter(item=>item.selection&&item.name.toLowerCase().includes(term)):[],[term])
 const chooseGroup=(id:GroupId)=>{setShowAll(false);onGroup(id)}
 return <aside className={'sidebar '+(open?'mobile-open':'')}>
 <div className="sidebar-title"><Layers size={19}/><span>Explore anatomy</span></div>
 <div className="search"><Search size={16}/><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search body parts…" aria-label="Search body parts"/></div>
 <nav aria-label="Body systems">{groups.map(g=>{
 const Icon=icons[g.id],parts=groupParts(g.id).filter(p=>!term||p.name.toLowerCase().includes(term)||g.title.toLowerCase().includes(term)),topics=g.module?lessons[g.module].filter(t=>!term||t.title.toLowerCase().includes(term)||g.title.toLowerCase().includes(term)):[]
 const named=matches.filter(item=>groupOf(item.part)===g.id)
 if(term&&!parts.length&&!topics.length&&!named.length)return null
 const expanded=g.id===group||Boolean(term)
 const ordered=g.id==='cardiovascular'?[...parts].sort((a,b)=>Number(b.id==='heart')-Number(a.id==='heart')):parts
 const shown=term||showAll?ordered:ordered.slice(0,6)
 return <div className="anatomy-group" key={g.id}>
 <button className={'module-button '+(group===g.id?'active':'')} aria-expanded={expanded} onClick={()=>chooseGroup(g.id)}><span className="module-icon"><Icon size={19}/></span><span><strong>{g.title}</strong></span>{expanded?<ChevronDown size={15}/>:<ChevronRight size={15}/>}</button>
 {expanded&&<div className="nav-contents">
 {shown.length>0&&<><span className="nav-sublabel">Body parts</span><div className="topic-list">{shown.map(p=><button key={p.id} className={part?.id===p.id?'active':''} onClick={()=>onPart(p)}><Focus size={13}/><span>{p.name}</span></button>)}</div>{!term&&ordered.length>6&&<button className="nav-more" onClick={()=>setShowAll(v=>!v)}>{showAll?'Show fewer parts':`View all ${ordered.length} parts`}</button>}</>}
 {named.length>0&&<><span className="nav-sublabel">Named structures</span><div className="topic-list">{named.slice(0,showAll?named.length:12).map(item=><button key={item.part.id+'/'+item.selection} onClick={()=>onStructure(item)}><Focus size={13}/><span>{item.name}<small>{item.part.name}</small></span></button>)}</div>{!showAll&&named.length>12&&<button className="nav-more" onClick={()=>setShowAll(true)}>Show all matching structures</button>}</>}
 {topics.length>0&&<><span className="nav-sublabel">Anatomy & functions</span><div className="topic-list">{topics.map(item=><button key={item.id} className={!part&&item.id===topic?'active':''} onClick={()=>g.module&&onTopic(g.module,item.id)}><span className="small-dot"/><span>{item.title}</span></button>)}</div></>}
 </div>}
 </div>
 })}</nav>
 <div className="sidebar-bottom"><a href="/models/LICENSE.md" target="_blank" rel="noreferrer"><Info size={15}/> Model credits & licenses</a><span>For educational exploration.</span></div>
 </aside>
}
