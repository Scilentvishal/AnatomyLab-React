import { useMemo, useState } from 'react'
import { Box, FlaskConical, Search } from 'lucide-react'
import { atlasParts, groupOf, groups, type AtlasPart, type GroupId } from '../../core/catalog'
import {searchAtlasStudies,type AtlasStudyTarget} from '../../core/atlas-search'
import { anatomyTopicForAtlas, type AnatomyModel } from '../../modules/lab/anatomy'
import { AtlasStudyExplorer } from '../AtlasStudyExplorer'

export function AtlasLabPage({target,query,onSearch,onChoose,onAtlas,onTopic}:{
  target:AtlasStudyTarget|null
  query:string
  onSearch:(query:string)=>void
  onChoose:(target:AtlasStudyTarget)=>void
  onAtlas:(part:AtlasPart,selection?:string)=>void
  onTopic:(topic:AnatomyModel)=>void
}){
  const [system,setSystem]=useState<GroupId|'all'>('all')
  const [limit,setLimit]=useState(16)
  const results=useMemo(()=>searchAtlasStudies(query,system),[query,system])
  const topic=target?anatomyTopicForAtlas(target.part.id):undefined
  return <div className="lab-content">
    <div className="lab-title-row"><div><h1>Body parts</h1><p>Find organs, bones, muscles, vessels, nerves and their named structures.</p></div></div>
    <div className="atlas-lab-grid">
      <section className="lab-card atlas-lab-search">
        <label className="lab-search"><Search size={17}/><input aria-label="Search body parts in Study Lab" placeholder="Search body parts" value={query} onChange={e=>{onSearch(e.target.value);setLimit(16)}}/></label>
        <label>Body system <select value={system} onChange={e=>{setSystem(e.target.value as GroupId|'all');setLimit(16)}}>
          <option value="all">All body systems</option>
          {groups.filter(group=>atlasParts.some(part=>groupOf(part)===group.id)).map(group=><option key={group.id} value={group.id}>{group.title}</option>)}
        </select></label>
        <div className="lab-parts" aria-label="Matching body parts">{results.slice(0,limit).map(item=>
          <button key={item.part.id+'/'+(item.selection??'')} className={target?.part.id===item.part.id&&target?.selection===item.selection?'active':''} onClick={()=>onChoose(item)}>
            {item.name}{item.selection&&<small>{item.part.name}</small>}
          </button>
        )}</div>
        {!results.length&&<p>No matching body parts.</p>}
        {limit<results.length&&<button className="outline-button" onClick={()=>setLimit(value=>value+16)}>Show more parts</button>}
      </section>
      {target&&<section className="detail-panel">
        <div className="panel-heading"><h2>{target.name}</h2><span className="atlas-chip">{target.part.asset?'Teaching model':'Atlas model'}</span></div>
        <div className="inside-entry">
          <button className="outline-button" onClick={()=>onAtlas(target.part,target.selection)}><Box size={16}/> Locate in body</button>
          {topic&&<button className="primary-button" onClick={()=>onTopic(topic)}><FlaskConical size={16}/> Open interactive lesson</button>}
        </div>
        <AtlasStudyExplorer key={target.part.id+'/'+(target.selection??'')} part={target.part} {...(target.selection?{initialSelection:target.selection}:{})}/>
      </section>}
    </div>
  </div>
}
