import {atlasParts,groupOf,type AtlasPart,type GroupId} from './catalog'
import {sourceReferenceNames,subpartsFor} from './subparts'

export interface AtlasStudyTarget {
  part: AtlasPart
  selection?: string
  name: string
}

const studyIndex: AtlasStudyTarget[] = atlasParts.flatMap(part => [
  { part, name:part.name },
  ...subpartsFor(part).filter(structure=>structure.id!==part.id).map(structure=>({
    part, name:structure.name, selection:structure.id,
  })),
  ...sourceReferenceNames(part).map((name,i)=>({part,name,selection:'ref:'+part.id+':'+i})),
])

export function searchAtlasStudies(query:string,group:GroupId|'all'='all') {
  const words=query.toLowerCase().trim().split(/\s+/).filter(Boolean)
  return studyIndex.filter(item=>{
    if(group!=='all'&&groupOf(item.part)!==group)return false
    if(!words.length)return !item.selection
    const subject=(item.selection?.startsWith('ref:')?item.name:item.name+' '+item.part.name).toLowerCase()
    return words.every(word=>subject.includes(word)||word.endsWith('s')&&subject.includes(word.slice(0,-1)))
  })
}

