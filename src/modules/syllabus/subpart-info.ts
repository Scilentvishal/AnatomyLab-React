import type {Subpart} from '../../core/subparts'
import {cardiovascular} from '../cardiovascular/content'
import {labelInfo} from './label-info'
export interface StructureStudy {characteristics:string;function:string;source?:string;groupFunction?:boolean}
const base='https://openstax.org/books/anatomy-and-physiology-2e/pages/'
const skull=base+'7-2-the-skull', bone=base+'6-3-bone-structure', lung=base+'22-2-the-lungs', eye=base+'14-1-sensory-perception', heart=base+'19-1-heart-anatomy'
const study=(characteristics:string,fn:string,source?:string,groupFunction=false):StructureStudy=>({characteristics,function:fn,...(source?{source}:{}),...(groupFunction?{groupFunction:true}:{})})
const skullInfo:Record<string,StructureStudy>={
 'Ethmoid bone':study('Light, irregular bone between the orbits; includes the cribriform plate and part of the nasal septum.','Contributes to the nasal cavity and medial orbital walls; allows olfactory nerve fibers to reach the brain.',skull),
 'Frontal bone':study('Unpaired bone of the forehead, anterior cranial floor and roofs of the orbits.','Protects the anterior brain and forms the superior boundaries of the eye sockets.',skull),
 'Parietal bone':study('Paired flat cranial bones forming much of the roof and upper sides of the cranial vault.','Encloses and protects the cerebral hemispheres.',skull),
 'Temporal bone':study('Paired bones of the lateral cranial base, containing the bony ear region and mandibular fossa.','Protects hearing and balance structures and participates in temporomandibular articulation.',skull),
 'Occipital bone':study('Posterior cranial bone surrounding the foramen magnum, with occipital condyles.','Protects the back of the brain and articulates with the first cervical vertebra.',skull),
 'Sphenoid bone':study('Butterfly-shaped bone at the cranial base; the sella turcica houses the pituitary gland.','Links cranial bones and forms parts of the cranial floor and orbit.',skull),
 'Maxilla':study('Paired upper-jaw bones containing tooth sockets and contributing to the hard palate and orbit.','Supports upper teeth and forms a structural boundary between the oral and nasal cavities.',skull),
 'Zygomatic bone':study('Paired cheekbones forming the lateral rim and wall of the orbit.','Supports the cheek and helps form the attachment area used by jaw muscles.',skull),
 'Nasal bone':study('Small paired bones forming the bridge of the nose.','Provides rigid support for the upper external nose.',skull),
 'Lacrimal bone':study('Tiny paired bones in the medial orbital wall near the lacrimal sac.','Contributes to the channel directing tears toward the nasal cavity.',skull),
 'Palatine bone':study('Paired L-shaped bones behind the maxillae, contributing to the posterior hard palate.','Separates portions of the nasal and oral cavities and contributes to the orbit.',skull),
 'Vomer':study('Thin, unpaired bone forming the posteroinferior bony nasal septum.','Separates the right and left nasal passages.',skull),
 'Inferior nasal concha bone':study('Paired curled bones projecting from the lateral nasal walls.','Increases surface area for air conditioning and influences nasal airflow.',skull),
 'Mandible':study('Movable lower jaw, with a body, rami, tooth sockets and condylar processes.','Supports lower teeth and enables chewing, speaking and jaw movement.',skull),
}
const exact:Record<string,StructureStudy>={
 ...skullInfo,
 'Skull':study('Cranial vault and facial skeleton, including the separately movable mandible.','Protects the brain, supports the face and provides bony cavities for the sensory organs.',skull),
 'Right lung':study('Three-lobed lung in the right thoracic cavity, divided by horizontal and oblique fissures.','Exchanges oxygen and carbon dioxide with the pulmonary circulation.',lung),
 'Left lung':study('Two-lobed lung in the left thoracic cavity, with a cardiac notch.','Exchanges oxygen and carbon dioxide with the pulmonary circulation.',lung),
 'Medulla oblongata':study('Lowest region of the brainstem, continuous with the spinal cord.','Helps regulate breathing and circulation and coordinates swallowing and coughing.',base+'13-2-the-central-nervous-system'),
 'Pons':study('Bulging middle region of the brainstem, between the midbrain and medulla.','Relays signals to the cerebellum and helps regulate breathing.',base+'13-2-the-central-nervous-system'),
 'Midbrain':study('Upper region of the brainstem, immediately above the pons.','Helps control eye movements and orienting responses to sights and sounds.',base+'13-2-the-central-nervous-system'),
 'Brain (cerebrum)':study('Largest part of the brain, divided into left and right cerebral hemispheres.','Supports conscious sensation, voluntary activity, cognition, memory and language.',base+'13-2-the-central-nervous-system'),
 'Skin (body surface)':study('External body covering with epidermal and dermal layers.','Provides a protective barrier, supports sensation and contributes to temperature regulation.',base+'5-1-layers-of-the-skin'),
 'Epidermis':study('Superficial keratinized stratified squamous epithelium.','Limits water loss and helps shield underlying tissue.',base+'5-1-layers-of-the-skin'),
 'Dermis':study('Connective tissue beneath the epidermis containing vessels, nerves and skin appendages.','Provides mechanical strength and supports sensation and temperature regulation.',base+'5-1-layers-of-the-skin'),
 'Subcutaneous tissue':study('Connective and adipose tissue beneath the dermis.','Cushions underlying tissues, provides insulation and helps anchor skin.',base+'5-1-layers-of-the-skin'),
 'Tunica intima':study('Innermost blood-vessel layer with an endothelial lining.','Provides a smooth interface with blood and participates in local vascular signaling.',base+'20-1-structure-and-function-of-blood-vessels'),
 'Tunica media':study('Middle vessel layer, containing smooth muscle and variable elastic tissue.','Adjusts vessel diameter and supports regulation of resistance and blood flow.',base+'20-1-structure-and-function-of-blood-vessels'),
 'Tunica externa':study('Outer connective tissue coat of arteries and veins.','Provides structural reinforcement and attachment to surrounding tissues.',base+'20-1-structure-and-function-of-blood-vessels'),
 'Red pulp':study('Blood-rich splenic tissue composed of splenic cords and venous sinuses.','Filters circulating blood and removes aging or damaged erythrocytes.',base+'21-1-anatomy-of-the-lymphatic-and-immune-systems'),
 'White pulp':study('Lymphoid tissue within the spleen, organized around arterial vessels.','Supports immune responses to blood-borne antigens.',base+'21-1-anatomy-of-the-lymphatic-and-immune-systems'),
 'Splenic capsule':study('Fibrous connective-tissue covering of the spleen.','Helps maintain organ structure and provides support for internal trabeculae.',base+'21-1-anatomy-of-the-lymphatic-and-immune-systems'),
 'Compact bone':study('Dense osseous tissue forming much of the external cortex of bones.','Provides mechanical strength and resists load.',bone),
 'Spongy bone':study('Trabecular tissue with internal spaces, especially prominent in long-bone ends.','Distributes forces efficiently and provides space for marrow.',bone),
 'Medullary cavity':study('Central cavity in the shaft of a typical long bone.','Contains marrow and reduces the mass of the bone.',bone),
 'Skeletal muscle fibers':study('Elongated, multinucleated striated cells organized into muscle fascicles.','Generate tension by contraction.',base+'10-2-skeletal-muscle'),
 'Tendon':study('Dense collagen-rich connective tissue associated with a muscle attachment.','Transfers generated muscle tension to surrounding attachment structures.',base+'10-2-skeletal-muscle'),
 'Cornea':study('Clear, curved, avascular anterior surface of the eye.','Refracts incoming light and protects the front of the eye.',eye),
 'Iris':study('Pigmented circular diaphragm with smooth muscle surrounding the pupil.','Adjusts pupil size to regulate the light reaching the retina.',eye),
 'Lens':study('Transparent, biconvex, flexible structure behind the iris.','Changes curvature during accommodation to focus images on the retina.',eye),
 'Sclera':study('Tough, opaque fibrous outer coat continuous with the cornea.','Maintains globe shape, protects internal tissues and provides muscle attachment.',eye),
 'Thyroid gland':study('Endocrine gland in the anterior neck with paired lobes and an isthmus.','Releases thyroid hormones to regulate metabolism; calcitonin participates in calcium regulation.',base+'17-4-the-thyroid-gland'),
 'Inferior parathyroid gland':study('Small endocrine gland usually found near the lower posterior thyroid.','Produces parathyroid hormone to help regulate circulating calcium.',base+'17-5-the-parathyroid-glands'),
 'Superior parathyroid gland':study('Small endocrine gland usually found near the upper posterior thyroid.','Produces parathyroid hormone to help regulate circulating calcium.',base+'17-5-the-parathyroid-glands'),
 'Trachea':study('Airway supported by C-shaped cartilage rings with a posterior membranous wall.','Conducts air toward the bronchi and assists clearance of inhaled particles.',base+'22-1-organs-and-structures-of-the-respiratory-system'),
 'Spleen':study('Lymphoid organ in the upper left abdomen with white pulp and red pulp.','Filters circulating blood, recycles aged red cells and participates in immune responses.',base+'21-1-anatomy-of-the-lymphatic-and-immune-systems'),
 'Proximal end':study('Teaching highlight of the end closer to the trunk; anatomical boundaries are approximate.','Typically participates in an articulation and transmits forces into the shaft.',bone),
 'Shaft (diaphysis)':study('Teaching highlight of the elongated central region of a long bone.','Provides structural leverage and resistance to bending; houses the marrow cavity in typical long bones.',bone),
 'Distal end':study('Teaching highlight of the end farther from the trunk; anatomical boundaries are approximate.','Helps form the distal articulation and distribute forces at the joint.',bone),
 'Atlas (C1)':study('Ring-shaped first cervical vertebra, without a typical vertebral body.','Supports the skull and permits nodding at the atlanto-occipital joints.',base+'7-3-the-vertebral-column'),
 'Axis (C2)':study('Second cervical vertebra, distinguished by the dens (odontoid process).','Provides the pivot for head rotation with the atlas.',base+'7-3-the-vertebral-column'),
 'Body of sternum':study('Long central portion of the sternum, joined to costal cartilages.','Anchors the anterior rib cage and contributes to thoracic protection.',base+'7-4-the-thoracic-cage'),
 'Manubrium of sternum':study('Broad upper part of sternum, articulating with clavicles and upper costal cartilages.','Connects the shoulder girdle and upper ribs to the anterior chest wall.',base+'7-4-the-thoracic-cage'),
 'Xiphoid process':study('Small inferior end of the sternum; often variably ossified.','Provides attachment for the diaphragm and abdominal wall structures.',base+'7-4-the-thoracic-cage'),
 'Nephron':study('Microscopic functional unit of the kidney (~1 million per kidney), composed of a renal corpuscle and renal tubule.','Filters blood plasma, reabsorbs water and needed solutes, and secretes wastes to form urine.',base+'25-4-microscopic-anatomy-of-the-kidney'),
 'Glomerulus':study('High-pressure tuft of fenestrated capillaries inside the renal corpuscle.','Filters water and small solutes from blood into Bowman’s capsule.',base+'25-4-microscopic-anatomy-of-the-kidney'),
 'Glomerular (Bowman’s) capsule':study('Double-walled cup-shaped chamber surrounding the glomerulus.','Collects glomerular filtrate and directs it into the proximal convoluted tubule.',base+'25-4-microscopic-anatomy-of-the-kidney'),
 'Proximal convoluted tubule':study('Coiled cortical tubule lined by simple cuboidal epithelium with dense microvilli.','Reabsorbs most filtered water, ions, glucose and amino acids.',base+'25-4-microscopic-anatomy-of-the-kidney'),
 'Loop of Henle':study('U-shaped hairpin loop dipping into the renal medulla with descending and ascending limbs.','Establishes the medullary osmotic gradient needed to concentrate urine.',base+'25-4-microscopic-anatomy-of-the-kidney'),
 'Distal convoluted tubule':study('Coiled cortical tubule following the loop of Henle.','Performs hormonally regulated reabsorption of sodium/calcium and secretion of potassium/hydrogen ions.',base+'25-4-microscopic-anatomy-of-the-kidney'),
 'Collecting duct':study('Tubule receiving filtrate from multiple nephrons and descending through medullary pyramids.','Adjusts final water reabsorption under antidiuretic hormone (ADH) and empties at the renal papilla.',base+'25-4-microscopic-anatomy-of-the-kidney'),
 'Renal capsule':study('Tough fibrous connective-tissue covering directly adhering to the kidney surface.','Protects the kidney from trauma and helps maintain its shape.',base+'25-3-gross-anatomy-of-the-kidney'),
 'Renal cortex':study('Outer reddish-brown granular region of the kidney beneath the capsule.','Houses renal corpuscles and convoluted tubules.',base+'25-3-gross-anatomy-of-the-kidney'),
 'Renal medulla':study('Inner darker region of the kidney organized into cone-shaped renal pyramids.','Contains loops of Henle and collecting ducts that concentrate urine.',base+'25-3-gross-anatomy-of-the-kidney'),
 'Renal pyramids':study('Cone-shaped medullary tissue masses whose apices point toward the renal sinus.','House parallel bundles of collecting ducts draining toward minor calyces.',base+'25-3-gross-anatomy-of-the-kidney'),
 'Renal columns':study('Inward extensions of cortical tissue separating adjacent renal pyramids.','Anchor the cortex and provide pathways for interlobar blood vessels.',base+'25-3-gross-anatomy-of-the-kidney'),
 'Renal papillae':study('Rounded apices of the renal pyramids projecting into minor calyces.','Deliver urine from papillary ducts into the calyceal system.',base+'25-3-gross-anatomy-of-the-kidney'),
 'Minor & major calyces':study('Cup-shaped and converging funnel-like chambers in the renal sinus.','Collect urine from renal papillae and channel it into the renal pelvis.',base+'25-3-gross-anatomy-of-the-kidney'),
 'Renal pelvis':study('Large funnel-shaped expansion continuous with the ureter at the renal hilum.','Collects urine from major calyces and directs it down the ureter.',base+'25-3-gross-anatomy-of-the-kidney'),
 'Right lobe':study('Largest anatomical lobe of the liver, occupying the right upper quadrant.','Carries out metabolic processing, detoxification and bile production.',base+'23-6-accessory-organs-in-digestion-the-liver-pancreas-and-gallbladder'),
 'Left lobe':study('Smaller left anatomical lobe of the liver separated from the right by the falciform ligament.','Contributes to metabolic, synthetic and bile-secreting functions.',base+'23-6-accessory-organs-in-digestion-the-liver-pancreas-and-gallbladder'),
 'Caudate lobe':study('Posterior hepatic lobe located near the inferior vena cava.','Receives blood from both right and left portal branches and drains into the IVC.',base+'23-6-accessory-organs-in-digestion-the-liver-pancreas-and-gallbladder'),
 'Quadrate lobe':study('Inferior hepatic lobe located between the gallbladder and round ligament.','Part of the functional left liver contributing to bile production.',base+'23-6-accessory-organs-in-digestion-the-liver-pancreas-and-gallbladder'),
 'Falciform ligament':study('Sickle-shaped peritoneal fold attaching the liver to the anterior abdominal wall and diaphragm.','Divides the right and left anatomical lobes externally.',base+'23-6-accessory-organs-in-digestion-the-liver-pancreas-and-gallbladder'),
 'Hepatic lobule':study('Hexagonal microscopic functional unit of the liver centered around a central vein.','Arranges hepatocytes in plates between sinusoids for blood processing and bile secretion.',base+'23-6-accessory-organs-in-digestion-the-liver-pancreas-and-gallbladder'),
 'Portal triad':study('Corner arrangement in each hepatic lobule containing a portal venule, hepatic arteriole and bile ductule.','Delivers mixed blood to sinusoids and collects newly formed bile.',base+'23-6-accessory-organs-in-digestion-the-liver-pancreas-and-gallbladder'),
 'Central tendon':study('Strong aponeurotic sheet at the apex of the diaphragm.','Serves as the insertion for diaphragmatic muscle fibers and transmits the inferior vena cava.',base+'22-3-the-process-of-breathing'),
 'Carina':study('Cartilaginous ridge at the inferior end of the trachea where it bifurcates into main bronchi.','Triggers a strong cough reflex when irritated.',base+'22-1-organs-and-structures-of-the-respiratory-system'),
}
const clean=(name:string)=>name.replace(/ \((left|right)\)$/i,'')
export function structureStudy(name:string,tissue?:string,parent?:string):StructureStudy{
 const n=clean(name),s=n.toLowerCase(),direct=exact[n]
 if(direct)return direct
 const cv=Object.values(cardiovascular.structures).find(v=>v.name.toLowerCase()===s)
 if(cv)return study(cv.description,cv.function,heart)
 if(labelInfo[n])return study('Named structure in the teaching model; its scale and shape may be simplified.',labelInfo[n]!)
 if(s.includes('lobe of')&&s.includes('lung'))return study('An anatomical lung division separated from adjacent lobes by fissures. Contains smaller bronchopulmonary territories.','Houses conducting airways and gas-exchanging alveoli, contributing to oxygen uptake and carbon dioxide removal.',lung)
 if(s.includes('lobe of thymus'))return study('One lobe of the thymus, a lymphoid organ of the anterior mediastinum.','Supports development and selection of T lymphocytes.',base+'21-1-anatomy-of-the-lymphatic-and-immune-systems')
 if(s.includes('papillary muscle'))return study('Muscular projection in a ventricle associated with chordae tendineae.','Tensions chordae during ventricular contraction to limit atrioventricular valve leaflet prolapse.',heart)
 if(s.includes('leaflet')&&s.includes('atrioventricular'))return study('A flexible leaflet of the tricuspid or mitral valve between atrium and ventricle.','Allows forward filling and helps prevent backflow during ventricular systole.',heart)
 if(s.includes('leaflet')&&(s.includes('pulmonary')||s.includes('coronary')))return study('A semilunar valve cusp at the outlet of a ventricle.','Opens during ejection and closes against reverse pressure to limit backflow.',heart)
 if(s.includes('aorta'))return study('A region of the major systemic elastic artery leaving the left ventricle.','Distributes oxygenated blood toward systemic arterial branches.',base+'20-5-circulatory-pathways')
 if(s.includes('vertebra'))return study('An individual vertebra with an articulating body and arch, varying by region.','Supports axial load and protects the spinal cord while allowing controlled spinal movement.',base+'7-3-the-vertebral-column')
 if(s.includes('rib')&&!s.includes('muscle'))return study('A curved component of the bony thoracic cage.','Protects thoracic organs and participates in chest expansion during breathing.',base+'7-4-the-thoracic-cage')
 if(s.includes('phalanx'))return study('A small long bone of a digit, with articulating ends and a shaft.','Supports digit motion and provides leverage for grasping or locomotion.',base+'8-2-bones-of-the-upper-limb')
 if(s.includes('metacarpal')||s.includes('metatarsal'))return study('One of the long bones between the proximal cluster of small bones and the digits.','Transfers loads and provides attachment and leverage during hand or foot movement.',base+'8-2-bones-of-the-upper-limb')
 if(s.includes('intervertebral disc'))return study('Fibrocartilaginous structure between adjacent vertebral bodies.','Distributes compressive load and allows controlled movement of the vertebral column.',base+'7-3-the-vertebral-column')
 if(s.includes('biceps brachii'))return study('One of the two heads of biceps brachii in the anterior upper arm.','Contributes to elbow flexion and forearm supination.',base+'11-5-muscles-of-the-pectoral-girdle-and-upper-limbs')
 if(s.includes('triceps brachii'))return study('One head of triceps brachii in the posterior upper arm.','Contributes to elbow extension.',base+'11-5-muscles-of-the-pectoral-girdle-and-upper-limbs')
 if(s.includes('deltoid'))return study('A named region of the large shoulder muscle originating from the clavicle or scapula.','Contributes to shoulder movement; fiber regions share and modify shoulder abduction, flexion or extension.',base+'11-5-muscles-of-the-pectoral-girdle-and-upper-limbs')
 if(s.includes('quadriceps')||s.includes('vastus')||s.includes('rectus femoris'))return study('A portion of the anterior thigh extensor muscle group.','Contributes to extension of the knee; rectus femoris also crosses the hip.',base+'11-6-appendicular-muscles-of-the-pelvic-girdle-and-lower-limbs')
 if(s.includes('pituitary')||s==='adenohypophysis'||s==='neurohypophysis')return study('Endocrine structure associated with the hypothalamus at the skull base.','Participates in hormone-mediated regulation of other glands and body processes.',base+'17-3-the-pituitary-gland-and-hypothalamus',true)
 if(s.includes('cerebell')||parent==='cerebellum')return study('A named region of cerebellar gray or white matter, within the posterior cranial fossa.','The cerebellum coordinates movement, posture, balance and motor learning.',base+'13-2-the-central-nervous-system',true)
 if(s.includes('bronch')||tissue==='airway')return study('Part of the branching respiratory conducting passages.','Transports air toward smaller airways and the gas-exchanging lung tissue.',base+'22-1-organs-and-structures-of-the-respiratory-system',true)
 if(tissue==='artery'||s.includes('artery')||s.includes('arteries'))return study('Named arterial vessel or branch; its caliber and course depend on its location.','Carries blood away from the heart toward downstream arterial territories.',base+'20-1-structure-and-function-of-blood-vessels',true)
 if(tissue==='vein'||s.includes('vein'))return study('Named venous vessel or tributary; veins generally operate at lower pressure than arteries.','Returns blood toward the heart or toward a larger collecting vein.',base+'20-1-structure-and-function-of-blood-vessels',true)
 if(tissue==='muscle'||tissue==='tendon')return study(tissue==='tendon'?'Dense connective tissue associated with muscle attachment.':'Named skeletal muscle or muscle division; fibers attach to connective tissues.',tissue==='tendon'?'Transfers muscle tension to its attachment.':'Contributes to movement, stabilization and posture within its local muscle group.',base+'10-3-muscle-fiber-contraction-and-relaxation',true)
 if(tissue==='nerve'||s.includes('nerve'))return study('Neural structure containing axons or nerve fibers.','Transmits sensory and/or motor information, depending on the pathway.',base+'13-4-the-peripheral-nervous-system',true)
 if(tissue==='brain')return study('A named region of central nervous system tissue in the brain.','Participates in processing and transmission of neural information; exact roles depend on the specific region.',base+'13-2-the-central-nervous-system',true)
 if(tissue==='bone'||tissue==='cartilage'||tissue==='tooth')return study('An anatomical skeletal structure associated with the named region.','Provides support, protection, articulation or load transfer according to its position.',base+'6-1-the-functions-of-the-skeletal-system',true)
 if(tissue==='skin')return study('Surface region of the integumentary system.','Provides a protective barrier, contributes to sensation and helps regulate heat exchange.',base+'5-1-layers-of-the-skin',true)
 return study('Named anatomical tissue or structure in the reference atlas.','Specific local functions require a more detailed anatomical reference. This view provides structural context.')
}
export function subpartStudy(part:Subpart){return structureStudy(part.name,part.tissue,part.meshId)}
