import {create} from 'zustand'
import {persist} from 'zustand/middleware'
export interface SavedItem {id:string;title:string;kind:'atlas'|'lab'}
interface StudyState {
 saved:SavedItem[]; notes:Record<string,string>; completed:string[]; scores:Record<string,boolean>
 toggleSaved:(item:SavedItem)=>void; setNote:(id:string,note:string)=>void; complete:(id:string)=>void; score:(id:string,correct:boolean)=>void
}
export const useStudy=create<StudyState>()(persist(set=>({
 saved:[],notes:{},completed:[],scores:{},
 toggleSaved:item=>set(state=>({saved:state.saved.some(x=>x.id===item.id&&x.kind===item.kind)?state.saved.filter(x=>x.id!==item.id||x.kind!==item.kind):[...state.saved,item]})),
 setNote:(id,note)=>set(state=>({notes:{...state.notes,[id]:note.slice(0,8000)}})),
 complete:id=>set(state=>({completed:state.completed.includes(id)?state.completed:[...state.completed,id]})),
 score:(id,correct)=>set(state=>({scores:{...state.scores,[id]:correct}})),
}),{name:'anatomylab-study-v1'}))
