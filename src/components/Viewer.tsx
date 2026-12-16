import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { OrbitControls, Grid } from '@react-three/drei'
import { Component, Suspense, type ReactNode, useEffect, useMemo, useRef, useState } from 'react'
import { RotateCcw, ZoomIn, ZoomOut, Maximize2 } from 'lucide-react'
import type { RefObject } from 'react'
import type { OrbitControls as OrbitControlsType } from 'three-stdlib'
import { Vector3, ACESFilmicToneMapping } from 'three'
import { resolveQuality, useExplorer } from '../core/store'
import type { Point3 } from '../core/types'
import { cameraDistance, type ModelFrame } from '../core/framing'
interface ErrorState {failed:boolean}
class CanvasBoundary extends Component<{children:ReactNode},ErrorState> {
 state={failed:false}
 static getDerivedStateFromError():ErrorState{return {failed:true}}
 componentDidCatch(error:Error){console.error('3D viewer error',error)}
 render(){return this.state.failed?<div className="canvas-message">3D rendering is unavailable. The anatomy information remains available.</div>:this.props.children}
}
export function ViewerControls({controls,onReset,container}:{controls:RefObject<OrbitControlsType|null>;onReset:()=>void;container:RefObject<HTMLDivElement|null>}) {
 const zoom=(factor:number)=>{const c=controls.current;if(!c)return; c.object.position.sub(c.target).multiplyScalar(factor).add(c.target);c.update()}
 return <div className="viewer-controls"><button title="Zoom in" aria-label="Zoom in" onClick={()=>zoom(.8)}><ZoomIn size={18}/></button><button title="Zoom out" aria-label="Zoom out" onClick={()=>zoom(1.25)}><ZoomOut size={18}/></button><button title="Reset camera" aria-label="Reset camera" onClick={onReset}><RotateCcw size={17}/></button><button title="Fullscreen" aria-label="Fullscreen" onClick={()=>{if(document.fullscreenElement)void document.exitFullscreen();else void container.current?.requestFullscreen().catch(error=>console.error('Fullscreen unavailable',error))}}><Maximize2 size={17}/></button></div>
}
function FrameCamera({controls,frame,revision}:{controls:RefObject<OrbitControlsType|null>;frame:ModelFrame;revision:number}){
 const {size,invalidate}=useThree(),center=frame.center.join(','),extent=frame.size.join(',')
 const goal=useRef<{target:Vector3;position:Vector3}|null>(null)
 useEffect(()=>{
  const target=new Vector3(...frame.center)
  const distance=cameraDistance(frame.size,size.width/Math.max(size.height,1))
  goal.current={target,position:target.clone().add(new Vector3(0,0,distance))};invalidate()
 },[center,extent,size.width,size.height,revision])
 useFrame((_,dt)=>{
  const control=controls.current,g=goal.current;if(!control||!g)return
  const factor=1-Math.exp(-8*Math.min(dt,.05));control.target.lerp(g.target,factor);control.object.position.lerp(g.position,factor);control.update()
  if(control.target.distanceTo(g.target)<.0001&&control.object.position.distanceTo(g.position)<.0002){control.target.copy(g.target);control.object.position.copy(g.position);control.update();goal.current=null}else invalidate()
 })
 return null
}
interface ViewerProps {children:ReactNode;camera:Point3;target:Point3;grid?:boolean;className?:string;onReset?:()=>void;overlay?:ReactNode;controlsRef?:RefObject<OrbitControlsType|null>;frame?:ModelFrame;revision?:number;onHoverClear?:()=>void}
export function Viewer({children,camera,target,grid=false,className='',onReset,overlay,controlsRef,frame,revision=0,onHoverClear}:ViewerProps){
 const local=useRef<OrbitControlsType>(null),container=useRef<HTMLDivElement>(null)
 const controls=controlsRef??local
 const quality=useExplorer(s=>s.quality),tier=resolveQuality(quality)
 // Camera options must be stable across hover and selection renders. FrameCamera owns subsequent movement.
 const initialCamera=useMemo(()=>({position:camera,fov:35,near:.0005,far:100}),[camera[0],camera[1],camera[2]])
 const initialTarget=useMemo(()=>target,[target[0],target[1],target[2]])
 const [refresh,setRefresh]=useState(0)
 return <div ref={container} className={'viewer '+className} onPointerLeave={onHoverClear} onPointerCancel={onHoverClear}>
 <CanvasBoundary><Canvas onPointerLeave={onHoverClear} onPointerCancel={onHoverClear} onPointerDown={onHoverClear} onWheel={onHoverClear} frameloop="demand" dpr={tier==='low'?1:tier==='medium'?[1,1.25]:[1,1.75]} camera={initialCamera} gl={{antialias:tier!=='low',alpha:true,stencil:true,localClippingEnabled:true,powerPreference:'low-power',toneMapping:ACESFilmicToneMapping,toneMappingExposure:1.08}} fallback={<div className="canvas-message">WebGL is unavailable.</div>}>
 <hemisphereLight args={['#eef7ff','#1e3344',1.12]}/><directionalLight position={[4,6,7]} intensity={2.1} color="#fff7ee"/><directionalLight position={[-5,3,-4]} intensity={1.35} color="#8bc7ff"/><directionalLight position={[0,-4,4]} intensity={.55} color="#d6eef5"/>
 <Suspense fallback={null}>{children}</Suspense>
 {grid&&<Grid position={[0,-.004,0]} args={[4,4]} cellSize={.1} sectionSize={.5} sectionColor="#2c5066" cellColor="#213e53" fadeDistance={3} infiniteGrid/>}
 <OrbitControls ref={controls} onChange={()=>onHoverClear?.()} makeDefault target={initialTarget} enableDamping dampingFactor={.08} minDistance={.002} maxDistance={25}/>
 {frame&&<FrameCamera controls={controls} frame={frame} revision={revision+refresh}/>}
 </Canvas></CanvasBoundary>
 {overlay}
 <ViewerControls controls={controls} onReset={()=>{onHoverClear?.();if(frame)setRefresh(prev=>prev+1);else controls.current?.reset();onReset?.()}} container={container}/>
 </div>
}
