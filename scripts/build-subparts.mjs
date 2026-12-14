// Recover individually selectable ranges from the preserved source-object triangle order.
// A range is assigned only when the disconnected components match the ordered manifest,
// or when explicitly curated against their spatial bounds. Unresolved names stay reference-only.
import fs from 'node:fs';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js';
globalThis.self=globalThis
const loader=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder)
const atlas=JSON.parse(fs.readFileSync('src/core/atlas-parts.json'))
const manifest=JSON.parse(fs.readFileSync('public/models/manifest.json')).structures
const output={}
const curated={
 skull:[0,1079,3499,3657,3815,3973,4131,5449,6803,6890,6981,9364,9790,10216,12302,14398,16655,19487,22319,22561,22897,23233],
 heart:[0,680,1304,2840,3610,4148,7222,7568,8110,18401,18619,20544,22020,22380,23061,23530,25026,25432],
 aorta:[0,504,780,984,1206],
 'lung-right':[0,4801,7873,11863],
 'bones-of-left-foot':[0,540,852,910,1060,1130,1204,1276,1542,1882,2118,2260,2456,2746,2788,2890,2980,3072,3308,3424,3584,3710,3830,3960,4224,4310,4822,5070],
 'bones-of-right-foot':[0,540,852,910,1060,1130,1204,1276,1542,1882,2118,2260,2456,2746,2788,2890,2980,3072,3308,3424,3584,3710,3830,3960,4224,4310,4822,5070],
 'lower-teeth':[0,182,364,1086,1808,2010,2212,2358,2504,2658,2812,3130,3448,3660,3870],
 // Source order, checked against mirrored bounds and superior–inferior brainstem landmarks.
 brainstem:[0,772,1553,1795,2037,2049,2061,3043,4029,4784,5538,5764,5988,7749,9494,9732,9970,10202,10434],
 'spinal-cord':[0,940,4808],
 'gastrocnemius-left':[0,1162,2596],
 'gastrocnemius-right':[0,1162,2596],
}
function components(geometry){
 const p=geometry.attributes.position,idx=geometry.index,n=p.count,parent=Array.from({length:n},(_,i)=>i)
 const root=i=>{while(parent[i]!==i){parent[i]=parent[parent[i]];i=parent[i]}return i}
 const join=(a,b)=>{parent[root(b)]=root(a)}
 // Do not weld coincident vertices: adjoining bones can touch without being one source object.
 for(let i=0;i<idx.count;i+=3){join(idx.getX(i),idx.getX(i+1));join(idx.getX(i),idx.getX(i+2))}
 const parts=new Map()
 for(let i=0;i<idx.count;i+=3){const k=root(idx.getX(i));let c=parts.get(k);if(!c){c={first:i/3,last:i/3,count:0};parts.set(k,c)}c.last=i/3;c.count++}
 return [...parts.values()].sort((a,b)=>a.first-b.first)
}
function bounds(mesh,ranges){
 const p=mesh.geometry.attributes.position,idx=mesh.geometry.index,min=[Infinity,Infinity,Infinity],max=[-Infinity,-Infinity,-Infinity]
 for(const [start,count] of ranges)for(let i=start*3;i<(start+count)*3;i++){const v=idx.getX(i),xyz=[p.getX(v),p.getY(v),p.getZ(v)];for(let k=0;k<3;k++){min[k]=Math.min(min[k],xyz[k]);max[k]=Math.max(max[k],xyz[k])}}
 return {min:min.map(x=>+x.toFixed(6)),max:max.map(x=>+x.toFixed(6))}
}
const readable=s=>s.replace(/\.l$/,' (left)').replace(/\.r$/,' (right)').trim().replace(/\*/g,'')
for(const system of [...new Set(atlas.map(x=>x.system))]){
 const b=fs.readFileSync('public/models/'+system+'.glb'),g=await loader.parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),'')
 for(const item of atlas.filter(x=>x.system===system)){
  const m=manifest.find(x=>x.id===item.id),mesh=g.scene.getObjectByName(item.id)
  if(!mesh?.geometry?.index||!m)continue
  const total=mesh.geometry.index.count/3,names=m.sourceObjects??[],c=components(mesh.geometry)
  let boundaries=curated[item.id]
  if(!boundaries&&names.length>1&&c.length===names.length&&c.every(x=>x.count===x.last-x.first+1))boundaries=[...c.map(x=>x.first),total]
  if(boundaries&&boundaries.length===names.length+1&&boundaries.at(-1)===total){
   const segments=names.map((source,i)=>{const ranges=[[boundaries[i],boundaries[i+1]-boundaries[i]]];return {id:item.id+'::'+i,name:readable(source),ranges,...bounds(mesh,ranges)}})
   const consistent=segments.every(s=>{const x=(s.min[0]+s.max[0])/2;return !(s.name.endsWith('(left)')&&x<-.007||s.name.endsWith('(right)')&&x>.007)})
   output[item.id]=consistent?{segments,reference:[]}:{segments:[],reference:names.map(readable)}
  }else if(/^(femur|tibia|fibula|humerus|radius|ulna)-(left|right)$/.test(item.id)){
   // Broad approximate study zones along the superior-inferior axis, not exact landmarks.
   const p=mesh.geometry.attributes.position,idx=mesh.geometry.index,y0=item.min[1],y1=item.max[1],groups=[[],[],[]]
   for(let i=0;i<total;i++){const y=(p.getY(idx.getX(i*3))+p.getY(idx.getX(i*3+1))+p.getY(idx.getX(i*3+2)))/3,frac=(y-y0)/(y1-y0),z=frac>.78?0:frac<.22?2:1;const runs=groups[z],last=runs.at(-1);if(last&&last[0]+last[1]===i)last[1]++;else runs.push([i,1])}
   output[item.id]={segments:['Proximal end','Shaft (diaphysis)','Distal end'].map((name,i)=>({id:item.id+'::region-'+i,name,ranges:groups[i],...bounds(mesh,groups[i]),approximate:true})),reference:[]}
  }else if(names.length>1){output[item.id]={segments:[],reference:names.map(readable)}}
 }
}
fs.writeFileSync('src/core/atlas-subparts.json',JSON.stringify(output))
console.log(Object.entries(output).filter(([,v])=>v.segments.length).map(([k,v])=>k+':'+v.segments.length).join(' '))
console.log('Segmented:',Object.values(output).filter(x=>x.segments.length).length,'subparts:',Object.values(output).reduce((a,x)=>a+x.segments.length,0),'merged inventories:',Object.values(output).filter(x=>x.reference.length).length)
