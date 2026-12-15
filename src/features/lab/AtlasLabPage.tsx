import { useMemo, useState } from 'react'
import { Box, ChevronDown, ChevronRight, FlaskConical, Layers, Search } from 'lucide-react'
import { atlasParts, groupDefaultPart, groupOf, groupParts, groupTitle, groups, type AtlasPart, type GroupId } from '../../core/catalog'
import { searchAtlasStudies, type AtlasStudyTarget } from '../../core/atlas-search'
import { anatomyTopicForAtlas, type AnatomyModel } from '../../modules/lab/anatomy'
import { AtlasStudyExplorer } from '../AtlasStudyExplorer'

const activeGroups = groups.filter(group => atlasParts.some(part => groupOf(part) === group.id))

export function AtlasLabPage({target,query,onSearch,onChoose,onAtlas,onTopic}:{
  target:AtlasStudyTarget|null
  query:string
  onSearch:(query:string)=>void
  onChoose:(target:AtlasStudyTarget)=>void
  onAtlas:(part:AtlasPart,selection?:string)=>void
  onTopic:(topic:AnatomyModel)=>void
}){
  const [system,setSystem]=useState<GroupId|'all'>('all')
  const [openGroup,setOpenGroup]=useState<GroupId|null>(target?groupOf(target.part):'respiratory')
  const [wholeSystemGroup,setWholeSystemGroup]=useState<GroupId|null>(null)
  const [limit,setLimit]=useState(24)
  const trimmedQuery=query.trim()
  const searchResults=useMemo(()=>trimmedQuery?searchAtlasStudies(trimmedQuery,system):[],[trimmedQuery,system])
  const visibleGroups=useMemo(()=>system==='all'?activeGroups:activeGroups.filter(g=>g.id===system),[system])
  const topic=target&&!wholeSystemGroup?anatomyTopicForAtlas(target.part.id):undefined
  const activeGroupId=wholeSystemGroup??(target?groupOf(target.part):null)

  const selectFullSystem=(groupId:GroupId)=>{
    const fallback=groupDefaultPart(groupId)
    if(!fallback)return
    setOpenGroup(groupId)
    setWholeSystemGroup(groupId)
    onChoose({part:fallback,name:groupTitle(groupId)})
  }

  const selectSubpart=(item:AtlasStudyTarget)=>{
    setWholeSystemGroup(null)
    setOpenGroup(groupOf(item.part))
    onChoose(item)
  }

  const toggleGroup=(groupId:GroupId)=>{
    const willOpen=openGroup!==groupId
    setOpenGroup(willOpen?groupId:null)
    setLimit(24)
    if(willOpen){
      selectFullSystem(groupId)
    }
  }

  return <div className="lab-content atlas-lab-page">
    <div className="lab-title-row"><div><h1>Body parts</h1><p>Choose a main body system to view it whole, then select any subpart to inspect it inside the main system or isolate it.</p></div></div>
    <div className="atlas-lab-grid">
      <section className="lab-card atlas-lab-search">
        <label className="lab-search"><Search size={17}/><input aria-label="Search body parts in Study Lab" placeholder="Search body parts" value={query} onChange={e=>{onSearch(e.target.value);setLimit(24)}}/></label>
        <label>Body system <select value={system} onChange={e=>{const next=e.target.value as GroupId|'all';setSystem(next);setLimit(24);if(next!=='all'){selectFullSystem(next)}}}>
          <option value="all">All body systems</option>
          {activeGroups.map(group=><option key={group.id} value={group.id}>{group.title}</option>)}
        </select></label>
        <div className="lab-parts" aria-label="Matching body parts">
          {trimmedQuery ? (
            <>
              {searchResults.slice(0,limit).map(item=>
                <button key={item.part.id+'/'+(item.selection??'')} className={!wholeSystemGroup&&target?.part.id===item.part.id&&target?.selection===item.selection?'active':''} onClick={()=>selectSubpart(item)}>
                  <span>{item.name}</span>
                  <small>{item.selection?`${item.part.name} · ${groupTitle(groupOf(item.part))}`:groupTitle(groupOf(item.part))}</small>
                </button>
              )}
              {!searchResults.length&&<p className="lab-muted">No matching body parts.</p>}
              {limit<searchResults.length&&<button className="outline-button" onClick={()=>setLimit(value=>value+24)}>Show more parts</button>}
            </>
          ) : (
            visibleGroups.map(group=>{
              const partsInGroup=groupParts(group.id).slice().sort((a,b)=>a.name.localeCompare(b.name))
              const expanded=openGroup===group.id||system===group.id
              return <div key={group.id} className="atlas-system-group">
                <button
                  type="button"
                  aria-expanded={expanded}
                  className={'atlas-main-part '+(activeGroupId===group.id?'active':'')}
                  onClick={()=>toggleGroup(group.id)}
                >
                  <span className="atlas-main-part-title">
                    {expanded?<ChevronDown size={16}/>:<ChevronRight size={16}/>}
                    <strong>{group.title}</strong>
                  </span>
                  <small>{partsInGroup.length} {partsInGroup.length===1?'part':'parts'}</small>
                </button>
                {expanded&&<div className="atlas-subparts-menu" role="region" aria-label={group.title+' subparts'}>
                  <button
                    type="button"
                    className={'atlas-subpart-btn atlas-full-system-btn '+(wholeSystemGroup===group.id?'active':'')}
                    onClick={()=>selectFullSystem(group.id)}
                  >
                    <Layers size={14}/> Full {group.title}
                  </button>
                  {partsInGroup.slice(0,limit).map(part=>
                    <button
                      type="button"
                      key={part.id}
                      className={'atlas-subpart-btn '+(!wholeSystemGroup&&target?.part.id===part.id&&!target?.selection?'active':'')}
                      onClick={()=>selectSubpart({part,name:part.name})}
                    >
                      {part.name}
                    </button>
                  )}
                  {limit<partsInGroup.length&&<button type="button" className="outline-button atlas-more-btn" onClick={()=>setLimit(value=>value+24)}>Show more ({partsInGroup.length-limit} left)</button>}
                </div>}
              </div>
            })
          )}
        </div>
      </section>
      {target&&activeGroupId&&<section className="detail-panel">
        <div className="panel-heading">
          <h2>{wholeSystemGroup?groupTitle(wholeSystemGroup):target.name}</h2>
          <span className="atlas-chip">{wholeSystemGroup?'Full system':groupTitle(activeGroupId)}</span>
        </div>
        <div className="inside-entry">
          <button className="outline-button" onClick={()=>onAtlas(target.part,wholeSystemGroup?undefined:target.selection)}><Box size={16}/> Locate in body</button>
          {topic&&<button className="primary-button" onClick={()=>onTopic(topic)}><FlaskConical size={16}/> Open interactive lesson</button>}
        </div>
        <AtlasStudyExplorer
          key={(wholeSystemGroup?'sys:'+wholeSystemGroup:'part:'+target.part.id+'/'+(target.selection??''))}
          part={target.part}
          contextGroup={activeGroupId}
          initialSelection={wholeSystemGroup?'':(target.selection??target.part.id)}
        />
      </section>}
    </div>
  </div>
}
