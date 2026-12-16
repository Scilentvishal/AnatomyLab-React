import {create} from 'zustand'
import {persist} from 'zustand/middleware'
export interface SavedItem {id:string;title:string;kind:'atlas'|'lab'}
export interface TestAttempt {id:string;title:string;date:string;score:number;maxScore:number;correct:number;wrong:number;skipped:number;chapterId?:string|undefined}
interface StudyState {
 saved:SavedItem[]; notes:Record<string,string>; completed:string[]; scores:Record<string,boolean>
 lastChapterId:string; completedChapters:string[]; wrongQuestions:string[]; masteredQuestions:string[]; dailyGoal:number; testHistory:TestAttempt[]; recentModels:SavedItem[]
 toggleSaved:(item:SavedItem)=>void; setNote:(id:string,note:string)=>void; complete:(id:string)=>void; score:(id:string,correct:boolean)=>void
 setLastChapter:(chapterId:string)=>void; toggleChapterComplete:(chapterId:string)=>void; recordQuestionResult:(questionId:string,correct:boolean)=>void; addTestAttempt:(attempt:TestAttempt)=>void; setDailyGoal:(goal:number)=>void; recordRecentModel:(item:SavedItem)=>void
}
export const useStudy=create<StudyState>()(persist(set=>({
 saved:[],notes:{},completed:[],scores:{},
 lastChapterId:'ch-15-body-fluids-circulation',completedChapters:[],wrongQuestions:[],masteredQuestions:[],dailyGoal:3,testHistory:[],recentModels:[],
 toggleSaved:item=>set(state=>({saved:state.saved.some(x=>x.id===item.id&&x.kind===item.kind)?state.saved.filter(x=>x.id!==item.id||x.kind!==item.kind):[...state.saved,item]})),
 setNote:(id,note)=>set(state=>({notes:{...state.notes,[id]:note.slice(0,8000)}})),
 complete:id=>set(state=>({completed:state.completed.includes(id)?state.completed:[...state.completed,id]})),
 score:(id,correct)=>set(state=>({scores:{...state.scores,[id]:correct}})),
 setLastChapter:lastChapterId=>set({lastChapterId}),
 toggleChapterComplete:chapterId=>set(state=>({completedChapters:state.completedChapters.includes(chapterId)?state.completedChapters.filter(c=>c!==chapterId):[...state.completedChapters,chapterId]})),
 recordQuestionResult:(questionId,correct)=>set(state=>({
  wrongQuestions:correct?state.wrongQuestions.filter(id=>id!==questionId):state.wrongQuestions.includes(questionId)?state.wrongQuestions:[...state.wrongQuestions,questionId],
  masteredQuestions:correct?(state.masteredQuestions.includes(questionId)?state.masteredQuestions:[...state.masteredQuestions,questionId]):state.masteredQuestions.filter(id=>id!==questionId),
 })),
 addTestAttempt:attempt=>set(state=>({testHistory:[attempt,...state.testHistory].slice(0,40)})),
 setDailyGoal:goal=>set({dailyGoal:Math.max(1,Math.min(10,goal))}),
 recordRecentModel:item=>set(state=>({recentModels:[item,...state.recentModels.filter(x=>x.id!==item.id||x.kind!==item.kind)].slice(0,8)})),
}),{
 name:'anatomylab-study-v1',
 merge:(persisted,current)=>({...current,...((persisted&&typeof persisted==='object'?persisted:{}) as Partial<StudyState>)}),
}))
