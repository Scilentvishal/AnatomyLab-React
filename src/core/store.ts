import { create } from 'zustand'
import type { Layer, StructureId, StudyMode } from './types'
interface ExplorerState {
 quality: "efficient" | "detailed"; setQuality:(quality:"efficient"|"detailed")=>void; selected: StructureId; mode: StudyMode; labels:boolean; layers:Record<Layer,boolean>; isFocused:boolean; isPlaying:boolean; speed:number; progress:number; frameRevision:number;
 select:(id:StructureId,focus?:boolean)=>void; setMode:(mode:StudyMode)=>void; toggleLabels:()=>void; toggleLayer:(layer:Layer)=>void; reset:()=>void; setPlaying:(value:boolean)=>void; setSpeed:(value:number)=>void; setProgress:(value:number)=>void;
}
export const useExplorer=create<ExplorerState>(set=>({
 quality:'efficient',setQuality:quality=>set({quality}),selected:'heart',mode:'anatomy',labels:false,layers:{skin:false,skeleton:true,circulation:true,respiratory:false,muscular:false,nervous:false,other:false},isFocused:false,isPlaying:false,speed:1,progress:0,frameRevision:0,
 select:(selected,isFocused=true)=>set(s=>({selected,isFocused,frameRevision:s.frameRevision+1})),setMode:mode=>set({mode,progress:0,isPlaying:false}),toggleLabels:()=>set(s=>({labels:!s.labels})),toggleLayer:layer=>set(s=>({layers:{...s.layers,[layer]:!s.layers[layer]}})),reset:()=>set(s=>({isFocused:false,selected:'heart',frameRevision:s.frameRevision+1})),setPlaying:isPlaying=>set({isPlaying}),setSpeed:speed=>set({speed}),setProgress:progress=>set({progress})
}))
