import {useMemo,useState} from 'react'
import {Plane, Vector3} from 'three'
import {sectionCoordinate,sectionNormal,type Section} from '../../core/section'
import {SectionControls} from '../SectionControls'
import {Viewer} from '../../components/Viewer'
import {SoftwareViewer,hasWebGL} from '../SoftwareViewer'
import {diagrams,diagramFrame,geometryFrame,Solid,Path,type Diagram} from '../Schematic'
import {makeScene,sceneFrame} from '../../modules/lab/scenes'
import type {LabTopic} from '../../modules/lab/catalog'
import type {Point3} from '../../core/types'
export function LabViewport({topic,step,selected,onSelect,practical,isolated,zoomed,onRestore}:{topic:LabTopic;step:number;selected:string;onSelect:(id:string)=>void;practical:boolean;isolated:boolean;zoomed:boolean;onRestore:()=>void}){
 const fullFrame=useMemo(()=>topic.id==='cardiac'?diagramFrame('heart'):sceneFrame(topic.id),[topic.id])
 const scene=useMemo<Diagram>(()=>{
  if(topic.id!=='cardiac')return makeScene(topic.id,step)
  const ventricle=step===2||step===3, atria=step===1
  const active=diagrams.heart.shapes.map(shape=>({...shape,scale:shape.name.includes('ventricle')&&ventricle?shape.scale.map(v=>v*.90) as Point3:shape.name.includes('atrium')&&atria?shape.scale.map(v=>v*.92) as Point3:shape.scale,color:shape.name.includes('valve')?((shape.name==='Tricuspid valve'||shape.name==='Mitral valve')?(step<=1?'#75cead':'#c6a389'):(step===3?'#75cead':'#c6a389')):shape.color}))
  return {shapes:active,tubes:diagrams.heart.tubes}
 },[topic.id,step])
 const [section,setSection]=useState<Section|null>(null)
 const visibleScene=useMemo<Diagram>(()=>isolated?{
  shapes:scene.shapes.filter(shape=>shape.name===selected),
  tubes:scene.tubes.filter(tube=>tube.name===selected),
 }:scene,[isolated,scene,selected])
 const frame=useMemo(()=>zoomed||isolated?geometryFrame(visibleScene,selected)??fullFrame:fullFrame,[zoomed,isolated,visibleScene,selected,fullFrame])
 const activeSection=practical||isolated?null:section
 const planes=useMemo(()=>activeSection?[new Plane(new Vector3(...sectionNormal(activeSection.axis)),sectionCoordinate(fullFrame,activeSection))]:[],[activeSection,fullFrame])
 const anatomy=topic.category==='Anatomy'
 const highlighted=selected||(!practical&&topic.category==='Histology'?topic.parts[Math.min(step,topic.parts.length-1)]?.id??'':'')
 const click=(id:string)=>{if(topic.parts.some(p=>p.id===id))onSelect(id)}
 const overlay=<div className="viewport-tag">{practical?'IDENTIFICATION PRACTICE':isolated?'ISOLATED STRUCTURE':topic.category==='Pathology'?'HEALTHY / ALTERED · TEACHING MODEL':'INTERACTIVE TEACHING MODEL'}</div>
 return <div className="lab-visual">{anatomy&&!practical&&!isolated&&<SectionControls section={section} onChange={setSection}/>}{hasWebGL()?<Viewer camera={[0,0,10]} target={frame.center} frame={frame} onReset={onRestore} className="lab-viewer" overlay={overlay}>
 {visibleScene.shapes.map((shape,i)=><Solid key={shape.name+i} shape={shape} selected={highlighted} planes={planes} dim={!!highlighted&&!practical&&anatomy&&shape.name!==highlighted} onSelect={click}/>)}
 {visibleScene.tubes.map((tube,i)=><Path key={tube.name+i} tube={tube} selected={highlighted} planes={planes} dim={!!highlighted&&!practical&&anatomy&&tube.name!==highlighted} onSelect={click}/>)}
 </Viewer>:<div className="viewer lab-viewer lab-software"><SoftwareViewer shapes={visibleScene.shapes} tubes={visibleScene.tubes} onReset={onRestore} frame={frame} selectedName={highlighted} section={activeSection} sectionFrame={fullFrame} dimOthers={!!highlighted&&!practical&&anatomy} identify onSelect={click}/>{overlay}</div>}
 {topic.category==='Pathology'&&<div className="comparison-captions"><span>Healthy reference (initial left)</span><span>Altered example (initial right)</span></div>}
 </div>
}
