import { writeFile } from 'node:fs/promises'
import {
  Box3, Color, CatmullRomCurve3, Mesh, MeshStandardMaterial, Scene,
  SphereGeometry, TubeGeometry, Vector3,
} from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { GLTFExporter } from 'three/addons/exporters/GLTFExporter.js'

// Schematic adult surface models aligned to the existing atlas in metres.
// Positive X is anatomical left, positive Z is anterior, and Y is superior.
const scene = new Scene()
const catalog = []
const source = 'https://openstax.org/books/anatomy-and-physiology-2e/pages/'
const sections = {
  digestive:'23-introduction', urinary:'25-introduction', senses:'14-1-sensory-perception',
  reproductive:'27-introduction', lymph:'21-1-anatomy-of-the-lymphatic-and-immune-systems',
}
const oval = (position, scale, tilt=0) => {
  const geometry = new SphereGeometry(1, 24, 16)
  geometry.scale(...scale).rotateZ(tilt).translate(...position)
  return geometry
}
const tube = (radius, ...points) => new TubeGeometry(
  new CatmullRomCurve3(points.map(point => new Vector3(...point))), Math.max(20, points.length*4), radius, 8,
)
function kidney(side, y) {
  const geometry = new SphereGeometry(1,32,24)
  const positions = geometry.attributes.position
  for(let i=0;i<positions.count;i++) {
    const x=positions.getX(i), vertical=positions.getY(i)
    // Draw the medial indentation around the renal hilum.
    const indent=x<0?.53*x*x*Math.exp(-vertical*vertical*8):0
    positions.setX(i,(x+indent)*side)
  }
  if(side<0) {
    const index=geometry.index
    for(let i=0;i<index.count;i+=3) {
      const b=index.getX(i+1),c=index.getX(i+2)
      index.setX(i+1,c); index.setX(i+2,b)
    }
  }
  geometry.computeVertexNormals()
  return geometry.scale(.03,.059,.024).rotateZ(side*.16).translate(side*.061,y,-.022)
}
function organ(id,name,group,description,color,geometry,topic,variant) {
  for(const item of geometry){
    item.normalizeNormals()
  }
  const united = mergeGeometries(geometry)
  geometry.forEach(item=>item.dispose())
  if(!united)throw Error('Could not build '+name)
  const model = new Mesh(united,new MeshStandardMaterial({color:new Color(color)}))
  model.name=id
  scene.add(model)
  const bounds=new Box3().setFromObject(model,true)
  catalog.push({
    id,name,group,system:'other',asset:'teaching-organs',tissue:'organ',
    center:bounds.getCenter(new Vector3()).toArray(),min:bounds.min.toArray(),max:bounds.max.toArray(),
    description,source:source+sections[group],...(topic?{topic}:{}),...(variant?{variant}:{}),
  })
}

for(const [side,label,y] of [[1,'left',1.098],[-1,'right',1.077]]) {
  organ('kidney-'+label,(side===1?'Left':'Right')+' kidney','urinary',
    'Filters blood and regulates water, electrolytes and acid–base balance. Urine drains from the renal pelvis into the ureter.',
    '#ab5a64',[kidney(side,y)],'kidney-detail')
  organ('ureter-'+label,(side===1?'Left':'Right')+' ureter','urinary',
    'Its smooth muscle propels urine from the renal pelvis into the urinary bladder.',
    '#deb68c',[tube(.0038,[side*.044,y,-.013],[side*.044,1.019,-.017],[side*.047,.961,-.023],[side*.029,.908,.004],[side*.016,.864,.042])],'bladder-detail')
  organ('ear-'+label,(side===1?'Left':'Right')+' ear','senses',
    'The outer ear collects sound, the middle ear conducts vibrations and the inner ear houses the organs of hearing and balance.',
    '#d49b8e',[oval([side*.081,1.566,.007],[.008,.027,.016]),tube(.0032,[side*.081,1.543,.012],[side*.088,1.556,.003],[side*.088,1.58,.001],[side*.085,1.592,.009],[side*.082,1.586,.022])],'ear-detail')
}
organ('urinary-bladder','Urinary bladder','urinary','A muscular reservoir that stores urine and empties into the urethra.',
  '#d6b692',[oval([0,.87,.048],[.037,.041,.028])],'bladder-detail')
organ('urethra-ovarian','Urethra (ovarian anatomy)','reproductive','A short channel carrying urine from the bladder to the exterior.',
  '#bc9f7d',[tube(.0038,[0,.842,.058],[0,.819,.065],[0,.804,.067])],'bladder-detail','ovarian')
organ('urethra-testicular','Urethra (testicular anatomy)','reproductive','Carries urine from the bladder, passing through the prostate and penis.',
  '#bc9f7d',[tube(.0038,[0,.842,.045],[0,.823,.042],[0,.804,.051],[0,.797,.081],[0,.771,.106],[0,.754,.111])],'testicular-detail','testicular')
organ('esophagus','Esophagus','digestive','A muscular tube that moves swallowed food to the stomach through coordinated contractions.',
  '#c58478',[tube(.011,[0,1.466,-.011],[.005,1.34,-.032],[.014,1.248,-.027],[.012,1.194,-.004],[.029,1.158,.017])],'upper-gut')
organ('liver','Liver','digestive','Processes absorbed nutrients, makes bile and carries out hundreds of metabolic functions. It is the largest internal organ.',
  '#9f4f4e',[oval([-.058,1.161,.031],[.071,.044,.047],.15),oval([.018,1.161,.038],[.049,.023,.036],.17)],'biliary-detail')
organ('gallbladder','Gallbladder','digestive','Stores and concentrates liver bile, then releases it into the biliary tract.',
  '#739d54',[oval([-.032,1.119,.049],[.012,.023,.012],-.28)],'biliary-detail')
organ('bile-ducts','Bile ducts','digestive','Carry bile from the liver and gallbladder into the duodenum.',
  '#8daa5c',[tube(.0031,[-.03,1.141,.037],[-.018,1.113,.025],[-.027,1.088,.021],[-.034,1.065,.025])],'biliary-detail')
organ('stomach','Stomach','digestive','Stores and churns food, mixes it with acid and enzymes, and passes chyme into the duodenum.',
  '#cf8e83',[oval([.056,1.139,.034],[.043,.051,.032],.49),oval([.031,1.105,.04],[.037,.022,.026],.24)],'upper-gut')
organ('pancreas','Pancreas','digestive','Releases digestive enzymes into the duodenum and hormones such as insulin into the blood.',
  '#d79f77',[tube(.014,[-.035,1.083,.016],[.001,1.09,.013],[.041,1.104,.009],[.076,1.12,.003])],'biliary-detail')
organ('duodenum','Duodenum','digestive','First segment of the small intestine, receiving chyme, bile and pancreatic secretions.',
  '#c69978',[tube(.012,[-.008,1.107,.037],[-.034,1.103,.026],[-.047,1.081,.025],[-.039,1.051,.02],[.018,1.049,.007])],'upper-gut')
organ('small-intestine','Small intestine','digestive','Its folds and villi provide surface area for digestion and nutrient absorption.',
  '#d89783',[tube(.011,[.022,1.061,.012],[.063,1.045,.04],[-.05,1.031,.056],[-.066,1.01,.043],[.064,.999,.048],[.061,.975,.055],[-.061,.963,.051],[-.06,.937,.061],[.053,.925,.053],[.019,.905,.043],[-.071,.921,.03])],'intestines-detail')
organ('colon','Colon','digestive','Absorbs water and electrolytes and propels intestinal contents toward the rectum.',
  '#ba776e',[tube(.018,[-.08,.921,.028],[-.087,.983,.037],[-.084,1.056,.044],[-.045,1.068,.077],[.012,1.053,.08],[.074,1.074,.051],[.086,1.037,.04],[.083,.962,.037],[.064,.933,.045],[.038,.916,.025],[.011,.922,-.008])],'intestines-detail')
organ('appendix','Vermiform appendix','digestive','A narrow, blind-ended tube attached to the cecum, containing lymphoid tissue.',
  '#a96362',[tube(.005,[-.082,.914,.019],[-.072,.901,.018],[-.064,.891,.006],[-.069,.887,-.003])],'intestines-detail')
organ('rectum','Rectum','digestive','Terminal storage segment of the large intestine before the anal canal.',
  '#bc8275',[tube(.014,[.011,.922,-.008],[0,.892,-.015],[0,.854,-.001],[0,.827,.018])],'intestines-detail')
organ('tongue','Tongue','senses','A muscular organ that manipulates food, contributes to speech and contains structures involved in taste.',
  '#bf717a',[oval([0,1.534,.058],[.023,.013,.034],0)],'tongue-detail')
organ('nasal-cavity','Nasal cavity','senses','Warms, humidifies and filters inspired air. The upper part contains olfactory receptors.',
  '#d49a92',[oval([.008,1.573,.056],[.007,.025,.03]),oval([-.008,1.573,.056],[.007,.025,.03])],'nose-detail')
organ('salivary-glands','Major salivary glands','digestive','The parotid, submandibular and sublingual glands secrete saliva into the mouth.',
  '#d2aa77',[-1,1].flatMap(x=>[oval([x*.044,1.538,.012],[.014,.022,.015]),oval([x*.025,1.506,.035],[.013,.009,.018]),oval([x*.013,1.519,.059],[.006,.006,.017])]),'salivary-detail')
organ('lymph-nodes','Lymph node groups','lymph','Clusters shown in the neck, armpits and groin filter lymph and support immune responses.',
  '#7da376',[-1,1].flatMap(side=>[[.027,1.478,.027],[.10,1.375,.023],[.074,.859,.044]].flatMap(([x,y,z])=>[0,1,2].map(i=>oval([side*(x+i*.003),y-i*.013,z],[.005,.008,.005])))),'node-detail')
organ('uterus','Uterus','reproductive','A muscular pelvic organ whose lining supports implantation and whose wall expands during pregnancy.',
  '#c77c85',[oval([0,.895,.016],[.031,.03,.019]),tube(.011,[0,.893,.013],[0,.869,.011],[0,.849,.021])],'ovarian-detail','ovarian')
organ('vagina','Vagina','reproductive','A muscular canal extending from the cervix to the vestibule.',
  '#c48891',[tube(.012,[0,.85,.02],[0,.829,.028],[0,.802,.041])],'ovarian-detail','ovarian')
organ('prostate','Prostate','reproductive','A gland below the bladder that surrounds the proximal urethra and adds secretions to semen.',
  '#b58c99',[oval([0,.824,.039],[.021,.015,.017])],'testicular-detail','testicular')
organ('seminal-vesicles','Seminal vesicles','reproductive','Paired glands behind the bladder that contribute fluid to semen.',
  '#b695aa',[-1,1].map(side=>oval([side*.021,.851,.008],[.01,.022,.009],side*-.6)),'testicular-detail','testicular')
for(const [side,label] of [[1,'left'],[-1,'right']]) {
  const sidedName=side===1?'Left':'Right'
  organ('ovary-'+label,sidedName+' ovary','reproductive','Contains follicles and produces reproductive hormones.',
    '#b99ac1',[oval([side*.048,.902,.012],[.013,.009,.009])],'ovarian-detail','ovarian')
  organ('uterine-tube-'+label,sidedName+' uterine tube','reproductive','Helps convey the oocyte or early embryo toward the uterus.',
    '#cd8ba3',[tube(.0038,[side*.022,.913,.016],[side*.034,.923,.014],[side*.053,.917,.013],[side*.053,.907,.013])],'ovarian-detail','ovarian')
  organ('epididymis-'+label,sidedName+' epididymis','reproductive','A coiled duct where sperm mature and are stored.',
    '#ad8fb3',[tube(.0044,[side*.011,.783,.06],[side*.024,.784,.055],[side*.029,.771,.052],[side*.023,.751,.055])],'testicular-detail','testicular')
  organ('testis-'+label,sidedName+' testis','reproductive','Produces sperm within seminiferous tubules and testosterone in interstitial cells.',
    '#c195a8',[oval([side*.018,.766,.06],[.014,.021,.014])],'testicular-detail','testicular')
  organ('ductus-deferens-'+label,sidedName+' ductus deferens','reproductive','A muscular duct carrying sperm from the epididymis toward an ejaculatory duct.',
    '#c9a5b4',[tube(.003,[side*.019,.778,.059],[side*.029,.824,.07],[side*.044,.862,.045],[side*.022,.865,.014],[side*.007,.834,.024])],'testicular-detail','testicular')
}

// Binary export uses FileReader in browsers. Node provides Blob.arrayBuffer.
globalThis.FileReader=class {
  readAsArrayBuffer(blob) {
    blob.arrayBuffer().then(buffer=>{
      this.result=buffer
      this.onloadend?.()
    },error=>this.onerror?.(error))
  }
}
const binary=await new GLTFExporter().parseAsync(scene,{binary:true})
await writeFile(new URL('../public/models/teaching-organs.glb',import.meta.url),Buffer.from(binary))
await writeFile(new URL('../src/core/teaching-organ-parts.json',import.meta.url),JSON.stringify(catalog,null,2)+'\n')
console.log('Built '+catalog.length+' teaching organ models.')
