import {useEffect,useMemo,useRef,useState} from 'react'
import {Plane, Vector3} from 'three'
import {sectionCoordinate,sectionNormal,type Section} from '../../core/section'
import { hraOrganForTopic } from '../../core/hra-organs'
import type { ModelFrame } from '../../core/framing'
import {SectionControls} from '../SectionControls'
import {Viewer} from '../../components/Viewer'
import { HraOrganScene } from '../HraOrganScene'
import {SoftwareViewer,hasWebGL} from '../SoftwareViewer'
import {diagrams,diagramFrame,geometryFrame,Solid,Path,type Diagram} from '../Schematic'
import {makeScene,sceneFrame} from '../../modules/lab/scenes'
import {sceneTransition} from '../../modules/lab/scene-transition'
import type {LabTopic} from '../../modules/lab/catalog'
import type {Point3} from '../../core/types'
function labScene(topic:LabTopic, step:number):Diagram {
 if(topic.id!=='cardiac')return makeScene(topic.id,step)
 const ventricle=step===2||step===3, atria=step===1
 const active=diagrams.heart.shapes.map(shape=>({...shape,scale:shape.name.includes('ventricle')&&ventricle?shape.scale.map(v=>v*.90) as Point3:shape.name.includes('atrium')&&atria?shape.scale.map(v=>v*.92) as Point3:shape.scale,color:shape.name.includes('valve')?((shape.name==='Tricuspid valve'||shape.name==='Mitral valve')?(step<=1?'#75cead':'#c6a389'):(step===3?'#75cead':'#c6a389')):shape.color}))
 return {shapes:active,tubes:diagrams.heart.tubes}
}
export function LabViewport({topic,step,playing,speed,onAdvance,selected,onSelect,practical,isolated,zoomed,onRestore}:{topic:LabTopic;step:number;playing:boolean;speed:number;onAdvance:(step:number)=>void;selected:string;onSelect:(id:string)=>void;practical:boolean;isolated:boolean;zoomed:boolean;onRestore:()=>void}){
 const hraSpec=useMemo(()=>hraOrganForTopic(topic.id),[topic.id])
 const fullFrame=useMemo(()=>topic.id==='cardiac'?diagramFrame('heart'):sceneFrame(topic.id),[topic.id])
 const [hraFrame,setHraFrame]=useState<ModelFrame|null>(null)
 const gpu=hasWebGL()
 const useHra=Boolean(gpu&&hraSpec)
 const next=(step+1)%topic.steps.length
 const current=useMemo(()=>labScene(topic,step),[topic.id,step])
 const upcoming=useMemo(()=>labScene(topic,next),[topic.id,next])
 const transition=useMemo(()=>sceneTransition(current,upcoming),[current,upcoming])
 const [playhead,setPlayhead]=useState({step,progress:0})
 const progress=playhead.step===step?playhead.progress:0
 const elapsed=useRef({step,value:0})
 const resetOnLoop=next===0&&topic.id!=='breathing'&&topic.id!=='cardiac'&&topic.id!=='joint'
 const reducedMotion=useMemo(()=>window.matchMedia('(prefers-reduced-motion: reduce)').matches,[])
 useEffect(()=>{
  if(elapsed.current.step!==step){
   elapsed.current={step,value:0}
   setPlayhead({step,progress:0})
  }
  if(!playing)return
  const duration=1800
  let frame=0,last=performance.now(),lastPaint=last
  const animate=(now:number)=>{
   elapsed.current.value+=Math.max(0,now-last)*speed
   last=now
   const fraction=Math.min(1,elapsed.current.value/duration)
   if(fraction===1){
    elapsed.current={step:next,value:0}
    setPlayhead({step:next,progress:0})
    onAdvance(next)
    return
   }
   if(!document.hidden&&!resetOnLoop&&!reducedMotion&&now-lastPaint>=(gpu?16:30)){
    lastPaint=now
    setPlayhead({step,progress:fraction})
   }
   frame=requestAnimationFrame(animate)
  }
  frame=requestAnimationFrame(animate)
  return ()=>cancelAnimationFrame(frame)
 },[step,next,playing,speed,gpu,onAdvance,reducedMotion,resetOnLoop])
 const scene=useMemo(()=>resetOnLoop||practical?current:transition(progress),[current,practical,progress,resetOnLoop,transition])
 const [section,setSection]=useState<Section|null>(hraSpec?.defaultSection??null)
 const [sliceOuterOnly,setSliceOuterOnly]=useState(hraSpec?.defaultSliceOuterOnly??false)
 const [ghostOuter,setGhostOuter]=useState(false)
 useEffect(()=>{
  setSection(hraSpec?.defaultSection??null)
  setSliceOuterOnly(hraSpec?.defaultSliceOuterOnly??false)
  setGhostOuter(false)
 },[topic.id,hraSpec])
 const visibleScene=useMemo<Diagram>(()=>isolated?{
  shapes:scene.shapes.filter(shape=>shape.name===selected),
  tubes:scene.tubes.filter(tube=>tube.name===selected),
 }:scene,[isolated,scene,selected])
 const frame=useHra
  ?(hraFrame??{center:[0,0,0],size:[2.2,2.2,1.5]})
  :useMemo(()=>zoomed||isolated?geometryFrame(visibleScene,selected)??fullFrame:fullFrame,[zoomed,isolated,visibleScene,selected,fullFrame])
 const activeSection=practical||isolated?null:section
 const planes=useMemo(()=>activeSection?[new Plane(new Vector3(...sectionNormal(activeSection.axis)),sectionCoordinate(fullFrame,activeSection))]:[],[activeSection,fullFrame])
 const anatomy=topic.category==='Anatomy'
 const highlighted=selected||(!practical&&topic.category==='Histology'?topic.parts[Math.min(step,topic.parts.length-1)]?.id??'':'')
 const click=(id:string)=>{if(topic.parts.some(p=>p.id===id))onSelect(id)}
 const hasOuterShell=Boolean(hraSpec?.parts.some(p=>p.outerWall))
 const overlay=<div className="viewport-tag">{practical?'IDENTIFICATION PRACTICE':isolated?'ISOLATED STRUCTURE':useHra?(activeSection?'MEDICAL 3D CROSS-SECTION · NIH HRA':'MEDICAL 3D ORGAN · NIH HRA'):topic.category==='Pathology'?'HEALTHY / ALTERED · TEACHING MODEL':'INTERACTIVE TEACHING MODEL'}</div>
 return <div className="lab-visual">
 {anatomy&&!practical&&!isolated&&<SectionControls section={section} onChange={setSection}/>}
 {useHra&&hasOuterShell&&!practical&&!isolated&&(
  <div className="inside-entry" style={{padding:'6px 15px',borderBottom:'1px solid var(--line)'}}>
   {activeSection&&(
    <button type="button" className="outline-button compact-btn" aria-pressed={sliceOuterOnly} onClick={()=>setSliceOuterOnly(v=>!v)}>
     {sliceOuterOnly?'Outer shell cut (internals intact)':'Full planar cut (all parts)'}
    </button>
   )}
   <button type="button" className="outline-button compact-btn" aria-pressed={ghostOuter} onClick={()=>setGhostOuter(v=>!v)}>
    {ghostOuter?'See-through: On':'See-through shell'}
   </button>
  </div>
 )}
 {gpu?<Viewer camera={useHra?[frame.center[0],frame.center[1],frame.center[2]+Math.max(...frame.size)*2.6]:[0,0,10]} target={frame.center} frame={frame} onReset={onRestore} className="lab-viewer" overlay={overlay}>
 {useHra&&hraSpec?(
  <HraOrganScene spec={hraSpec} selected={highlighted} dimOthers={!!highlighted&&!practical&&!isolated} isolated={isolated} realistic={!practical} ghostOuter={ghostOuter} section={activeSection} sliceOuterOnly={sliceOuterOnly} onSelect={click} onFrameChange={setHraFrame}/>
 ):<>
  {visibleScene.shapes.map((shape,i)=><Solid key={shape.motionId??shape.name+i} shape={shape} selected={highlighted} planes={planes} dim={!!highlighted&&!practical&&anatomy&&shape.name!==highlighted} onSelect={click}/>)}
  {visibleScene.tubes.map((tube,i)=><Path key={tube.name+i} tube={tube} selected={highlighted} planes={planes} dim={!!highlighted&&!practical&&anatomy&&tube.name!==highlighted} onSelect={click}/>)}
 </>}
 </Viewer>:<div className="viewer lab-viewer lab-software"><SoftwareViewer shapes={visibleScene.shapes} tubes={visibleScene.tubes} onReset={onRestore} frame={frame} selectedName={highlighted} section={activeSection} sectionFrame={fullFrame} dimOthers={!!highlighted&&!practical&&anatomy} identify onSelect={click}/>{overlay}</div>}
 {topic.category==='Pathology'&&<div className="comparison-captions"><span>Healthy reference (initial left)</span><span>Altered example (initial right)</span></div>}
 </div>
}
