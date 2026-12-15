import type {Point3} from '../../core/types'
import type {ModelFrame} from '../../core/framing'
import type {Diagram,Shape,Tube} from '../../features/Schematic'
import { anatomyScene, isAnatomyModel } from './anatomy'
import type {LabModel} from './catalog'
const R='#d6666b', B='#779fc7', C='#71bab9', E='#e5d4b4', Y='#e1b572', P='#c98ba9', N='#785d9b'
const S=(name:string,pos:Point3,scale:Point3,color:string,type:NonNullable<Shape['type']>='sphere',rotation:Point3=[0,0,0]):Shape=>({name,pos,scale,color,type,rotation})
const T=(name:string,points:Point3[],color:string,radius=.065):Tube=>({name,points,color,radius})
const empty=():Diagram=>({shapes:[],tubes:[]})
const H=Math.PI/2
const span=(n:number,fn:(i:number)=>Shape)=>Array.from({length:n},(_,i)=>fn(i))
const bone=(name:string,x:number,y:number,length:number,rotation=0)=>S(name,[x,y,0],[.31,length,.32],E,'cylinder',[0,0,rotation])
const particle=(name:string,x:number,y:number,z:number,color=Y)=>({...S(name,[x,y,z],[.105,.105,.105],color),motionId:'process-marker'})
function shift(d:Diagram,x:number):Diagram{return {shapes:d.shapes.map(v=>({...v,pos:[v.pos[0]+x,v.pos[1],v.pos[2]]})),tubes:d.tubes.map(v=>({...v,points:v.points.map(p=>[p[0]+x,p[1],p[2]])}))}}
function merge(a:Diagram,b:Diagram):Diagram{return {shapes:[...a.shapes,...b.shapes],tubes:[...a.tubes,...b.tubes]}}
const compare=(a:Diagram,b:Diagram)=>merge(shift(a,-1.75),shift(b,1.75))
function neuron(step:number):Diagram{
 const shapes=[S('soma',[-1.5,0,0],[.54,.56,.4],Y),S('soma',[-1.5,0,.32],[.19,.2,.13],N),...span(4,i=>S('myelin',[-.65+i*.55,0,0],[.21,.26,.25],B,'cylinder',[0,0,H])),S('synapse',[1.72,0,0],[.26,.46,.31],P),S('synapse',[2.17,0,0],[.18,.45,.31],P)]
 const tubes=[T('axon',[[-1.2,0,0],[-.55,0,0],[1.5,0,0],[1.72,.2,0]],Y,.07),...Array.from({length:5},(_,i)=>T('soma',[[-1.6,0,0],[-1.96,Math.sin(i*1.05)*.67,0],[-2.3,Math.sin(i*1.05)*1.14,0]],Y,.055))]
 shapes.push(particle(step===0?'soma':step===3?'synapse':'axon',[-1.55,-.82,.6,1.92][step]??1.92,.05,.35,'#f6f4a2'))
 return {shapes,tubes}
}
export function makeScene(id:LabModel,step:number):Diagram{
 if(isAnatomyModel(id))return anatomyScene(id)
 let d=empty()
 switch(id){
 case 'cardiac':return d // Reuses the existing chamber model in the view.
 case 'breathing':{
  const expansion=[1,1.08,1.16,1.06][step]??1
  d.shapes=[S('lungs',[-.76,-.1,0],[.65*expansion,1.22*expansion,.55],R,'lung'),S('lungs',[.76,-.1,0],[.65*expansion,1.18*expansion,.55],R,'lung'),S('diaphragm',[0,-1.27-(expansion-1)*1.8,0],[1.42,.18+(1.16-expansion)*.65,.66],Y)]
  d.tubes=[T('airway',[[0,1.75,0],[0,.95,.04],[0,.35,.06]],B,.13),T('airway',[[0,.65,.1],[-.55,.2,.52],[-.95,-.3,.54]],B,.10),T('airway',[[0,.65,.1],[.55,.2,.52],[.95,-.3,.54]],B,.1)]
  break
 }
 case 'neuron':case 'nervous': return neuron(Math.min(step,3))
 case 'joint':{
  const theta=[0,.65,1.2][step]??0
  d.shapes=[bone('upper',0,.87,.72),S('upper',[0,.16,0],[.47,.43,.43],E),S('cartilage',[0,0,.04],[.48,.16,.44],C),bone('lower',Math.sin(theta)*.86,-Math.cos(theta)*.86,.82,theta),S('lower',[Math.sin(theta)*.2,-Math.cos(theta)*.2,0],[.42,.28,.4],E)]
  d.tubes=[T('ligament',[[.28,.39,.35],[.4,-.05,.44],[Math.sin(theta)*.6+.24,-Math.cos(theta)*.6,.34]],'#c6a789',.06)]
  break
 }
 case 'clot':{
  d.shapes=[S('vessel',[0,-.64,-.2],[3.7,.4,.7],R,'box'),...span(5,i=>S('rbc',[-1.55+i*.75,.43+(i%2)*.32,0],[.27,.21,.08],R,'torus')),...span(step===0?2:step===1?9:12,i=>S('platelets',[-.45+(i%4)*.24, -.32+Math.floor(i/4)*.18,.36], [.16,.11,.09],Y))]
  if(step===2)d.tubes=Array.from({length:7},(_,i)=>T('fibrin',[[-.62,-.35+i*.11,.49],[0,.25-Math.sin(i)*.25,.65],[.75,-.3+i*.10,.49]],E,.023))
  break
 }
 case 'nephron':{
  d.shapes=[S('capsule',[-1.27,.95,-.1],[.65,.65,.42],Y,'shell'),...span(9,i=>S('glomerulus',[-1.27+Math.sin(i*2.1)*.33,.95+Math.cos(i*2.1)*.33,.16],[.19,.19,.18],R)),particle(step===0?'capsule':step===1?'pct':step===2?'dct':'duct',[-.83,-.25,.78,1.62][step]??1.62,[.9,.5,.75,-.8][step]??-.8,.3,'#f6e49b')]
  d.tubes=[
    T('pct',[[-.74,.7,.03],[-.15,.7,.05],[-.65,.18,.04],[-.32,-.05,.02]],C,.105),
    T('henle',[[-.32,-.05,.02],[-.38,-1.27,0],[.35,-1.34,0],[.42,-.05,.02]],'#5d9fd6',.085),
    T('dct',[[.42,-.05,.02],[.25,.62,.03],[1.06,.95,.06],[1.4,.55,.04]],N,.095),
    T('duct',[[1.62,1.3,0],[1.62,.55,0],[1.62,-1.5,0]],B,.13)
  ]
  break
 }
 case 'artery':{
  const vessel=(severity:number):Diagram=>({shapes:[S('wall',[0,0,-.13],[1.02,1.02,.38],R,'torus'),S('lumen',[0,0,-.7],[.92,.92,.10],'#347d9f'),...(severity>0?[S('plaque',[.48,.17,.14],[.22+severity*.19,.30+severity*.19,.23],Y)]:[])],tubes:[]})
  return compare(vessel(0),vessel(step+1))
 }
 case 'arthritis':{
  const j=(severity:number):Diagram=>({shapes:[bone('bone',0,.9,.55),bone('bone',0,-.9,.55),S('bone',[0,.37,0],[.7,.33,.49],E),S('bone',[0,-.37,0],[.7,.33,.49],E),S('cartilage',[0,.09,.1],[.7,.12/(severity+1),.48],C),S('cartilage',[0,-.09,.1],[.7,.12/(severity+1),.48],C),...(severity?[S('wear',[.3,.1,.5],[.09+severity*.08,.055,.085],Y)]:[])],tubes:[]})
  return compare(j(0),j(step+1))
 }
 case 'sickle':{
  const normal:Diagram={shapes:span(6,i=>S('normal',[(i%2)*.72-.36,Math.floor(i/2)*.65-.65,0],[.25,.25,.11],R,'torus',[.3,-.3,0])),tubes:[]}
  const diseased:Diagram={shapes:[],tubes:Array.from({length:step+2},(_,i)=>{const x=(i%2)*.72-.36,y=Math.floor(i/2)*.65-.65;return T('sickled',[[x-.25,y+.23,0],[x-.13,y-.03,.05],[x+.15,y-.19,0],[x+.30,y-.11,0]],'#b95164',.09)})}
  return compare(normal,diseased)
 }
 case 'cataract':{
  const eye=(severity:number):Diagram=>({shapes:[S('eye',[0,0,-.37],[1,1,.68],B,'shell'),S('lens',[0,0,.45],[.57,.57,.22],'#a0ccd9'),...(severity?[S('opacity',[0,0,.63],[.14+severity*.12,.14+severity*.12,.075],E)]:[])],tubes:[]})
  return compare(eye(0),eye(step+1))
 }
 case 'adme':{
  const organs:Point3[]=[[-1.65,.15,0],[-.55,.15,0],[.55,.15,0],[1.65,.15,0]]
  d.shapes=[S('gut',organs[0]!,[.45,.63,.34],Y,'shell'),S('liver',organs[1]!,[.46,.56,.35],'#b67b68'),S('blood',organs[2]!,[.38,.57,.31],R,'torus',[0,0,.7]),S('kidney',organs[3]!,[.35,.61,.3],P),particle(['gut','liver','blood','kidney'][step]??'gut',organs[step]?.[0]??-1.65,.15,.68,'#f9e69a')]
  d.tubes=[T('blood',[[-1.65,-.45,0],[-.55,-.66,0],[.55,-.45,0],[1.65,-.66,0]],R,.075)]
  break
 }
 case 'receptor':{
  d.shapes=[...span(15,i=>S('membrane',[-1.8+(i%8)*.48, i<8?-.62:-1.02,0],[.22,.18,.22],C)),S('receptor',[0,-.4,.25],[.62,.61,.37],B,'shell'),S('ligand',[step===0?1.25:0,step===0?.8:.02,.5],[.24,.25,.22],step===2?P:Y,step===2?'box':'sphere')]
  break
 }
 case 'kinetics':{
  d.shapes=span(8,i=>S('amount',[(i%4)*.72-1.08,Math.floor(i/4)*.72-.36,0],[.24,.24,.24],i<Math.ceil(8/2**step)?C:'#405767'))
  break
 }
 case 'muscle':{
  d.shapes=[...span(6,i=>S('fiber',[(i%2)*1.4-.7,Math.floor(i/2)*.65-.65,0],[.84,.28,.28],P)),...span(6,i=>S('nucleus',[(i%2)*1.4-.7,Math.floor(i/2)*.65-.65,.25],[.15,.10,.08],N)),...span(3,i=>S('disc',[0,i*.65-.65,.2],[.085,.27,.17],Y,'box'))]
  d.tubes=Array.from({length:18},(_,i)=>{const x=(i%6)*.45-1.12,y=Math.floor(i/6)*.65-.65;return T('fiber',[[x,y-.18,.29],[x,y+.18,.29]],'#a56884',.025)})
  break
 }
 case 'epithelium':{
  d.shapes=[S('base',[0,-.49,0],[4.1,.2,1.5],C,'box'),...span(16,i=>S('cells',[(i%8)*.5-1.75,0,(i<8?-.4:.4)],[.48,.88,.7],Y,'box')),...span(16,i=>S('nucleus',[(i%8)*.5-1.75,-.05,(i<8?-.4:.4)+.34],[.13,.19,.075],N))]
  break
 }
 case 'bone':{
  d.shapes=[...span(3,i=>S('lamellae',[0,0,-.12],[.55+i*.40,.55+i*.40,.22],i%2?E:'#c2a57c','torus')),S('canal',[0,0,.04],[.23,.23,.45],R),...span(12,i=>S('lacunae',[Math.cos(i*H/3)*1.07,Math.sin(i*H/3)*1.07,.1],[.095,.06,.07],'#885b47'))]
  break
 }
 }
 return d
}
export function sceneFrame(id:LabModel):ModelFrame{
 return {center:[0,0,0],size:['artery','arthritis','sickle','cataract'].includes(id)?[6,3.3,1.9]:['neuron','nervous','adme','epithelium','clot'].includes(id)?[5,3,1.7]:[3.8,3.9,2]}
}
