import {useMemo} from 'react'
import {Viewer} from '../../components/Viewer'
import {SoftwareViewer,hasWebGL} from '../SoftwareViewer'
import {diagrams,diagramFrame,Solid,Path,type Diagram} from '../Schematic'
import {makeScene,sceneFrame} from '../../modules/lab/scenes'
import type {LabTopic} from '../../modules/lab/catalog'
import type {Point3} from '../../core/types'
export function LabViewport({topic,step,selected,onSelect,practical}:{topic:LabTopic;step:number;selected:string;onSelect:(id:string)=>void;practical:boolean}){
 const frame=useMemo(()=>topic.id==='cardiac'?diagramFrame('heart'):sceneFrame(topic.id),[topic.id])
 const scene=useMemo<Diagram>(()=>{
  if(topic.id!=='cardiac')return makeScene(topic.id,step)
  const ventricle=step===2||step===3, atria=step===1
  const active=diagrams.heart.shapes.map(shape=>({...shape,scale:shape.name.includes('ventricle')&&ventricle?shape.scale.map(v=>v*.90) as Point3:shape.name.includes('atrium')&&atria?shape.scale.map(v=>v*.92) as Point3:shape.scale,color:shape.name.includes('valve')?((shape.name==='Tricuspid valve'||shape.name==='Mitral valve')?(step<=1?'#75cead':'#c6a389'):(step===3?'#75cead':'#c6a389')):shape.color}))
  return {shapes:active,tubes:diagrams.heart.tubes}
 },[topic.id,step])
 const highlighted=selected||(!practical&&topic.category==='Histology'?topic.parts[Math.min(step,topic.parts.length-1)]?.id??'':'')
 const click=(id:string)=>{if(topic.parts.some(p=>p.id===id))onSelect(id)}
 const overlay=<div className="viewport-tag">{practical?'IDENTIFICATION PRACTICE':topic.category==='Pathology'?'HEALTHY / ALTERED · TEACHING MODEL':'INTERACTIVE TEACHING MODEL'}</div>
 return <div className="lab-visual">{hasWebGL()?<Viewer camera={[0,0,10]} target={frame.center} frame={frame} className="lab-viewer" overlay={overlay}>
 {scene.shapes.map((shape,i)=><Solid key={shape.name+i} shape={shape} selected={highlighted} onSelect={click}/>)}
 {scene.tubes.map((tube,i)=><Path key={tube.name+i} tube={tube} selected={highlighted} onSelect={click}/>)}
 </Viewer>:<div className="viewer lab-viewer lab-software"><SoftwareViewer shapes={scene.shapes} tubes={scene.tubes} frame={frame} selectedName={highlighted} identify onSelect={click}/>{overlay}</div>}
 {topic.category==='Pathology'&&<div className="comparison-captions"><span>Healthy reference (initial left)</span><span>Altered example (initial right)</span></div>}
 </div>
}
