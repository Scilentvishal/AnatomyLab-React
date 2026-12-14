import {getAtlasPart,teachingOrgans} from '../../core/catalog'
import type { Point3 } from '../../core/types'
import type { Diagram, Shape, Tube } from '../../features/Schematic'
import type { LabTopic } from './catalog'

type Geometry = Omit<Shape, 'name' | 'color'> | Omit<Tube, 'name' | 'color'>
interface Structure {
  name: string
  description: string
  color: string
  geometry: Geometry[]
}

const red = '#cb6772', rose = '#e39d9d', amber = '#dfb579', violet = '#aa8ac7'
const blue = '#79a8da', teal = '#75c3b9', ivory = '#e3d1b2'
const solid = (pos: Point3, scale: Point3, type: Shape['type'] = 'sphere', rotation: Point3 = [0, 0, 0]): Geometry =>
  ({ pos, scale, type, rotation })
const path = (radius: number, ...points: Point3[]): Geometry => ({ radius, points })
const part = (name: string, description: string, color: string, ...geometry: Geometry[]): Structure =>
  ({ name, description, color, geometry })
const repeat = (count: number, draw: (index: number) => Geometry) => Array.from({ length: count }, (_, i) => draw(i))
const anatomy = (title: string, summary: string, chapter: number, atlasIds: string[], structures: Structure[]) =>
  ({ title, summary, chapter, atlasIds, structures })

const models = {
  'lung-detail': anatomy('Lungs & airways', 'Follow airflow from the trachea to an enlarged alveolar cluster.', 22, ['lung-left', 'lung-right', 'trachea', 'bronchi'], [
    part('Lungs', 'The lungs contain branching airways and the gas-exchange surfaces.', rose,
      solid([-.76,-.25,-.3],[.65,1.2,.43],'shell'), solid([.76,-.25,-.3],[.65,1.18,.43],'shell')),
    part('Trachea', 'The trachea conducts air toward the two main bronchi.', blue, path(.13,[0,1.6,0],[0,.55,.1])),
    part('Main bronchi', 'Each main bronchus carries air into one lung.', teal,
      path(.1,[-.88,-.1,.26],[0,.56,.1],[.78,-.07,.26])),
    part('Bronchioles', 'These smaller airways distribute airflow toward the gas-exchange region.', ivory,
      path(.052,[.66,.02,.26],[.92,-.35,.38],[1.24,-.78,.48]), path(.045,[-.71,.02,.26],[-.99,-.46,.4],[-1.17,-.7,.4])),
    part('Alveoli', 'Oxygen and carbon dioxide diffuse between alveolar air and nearby capillary blood. The cluster is enlarged.', amber,
      ...repeat(7,i=>solid([1.22+Math.cos(i)*.19,-.93+Math.sin(i)*.21,.48],[.14,.14,.14]))),
    part('Alveolar capillaries', 'These small vessels bring blood close to alveolar air so gases can diffuse across the respiratory membrane.', red,
      path(.04,[.79,-1.08,.58],[1.02,-1.26,.64],[1.37,-1.25,.64],[1.57,-1.08,.62],[1.54,-.78,.6],[1.34,-.62,.55])),
  ]),
  'kidney-detail': anatomy('Kidney cross-section', 'Explore the regions of a kidney and follow urine into the ureter.', 25, [], [
    part('Renal cortex', 'The outer region contains renal corpuscles and portions of the tubules.', red, solid([-.27,.1,-.38],[1.05,1.43,.69],'shell')),
    part('Renal pyramids', 'These medullary structures contain collecting ducts that drain toward a calyx.', rose,
      ...repeat(5,i=>solid([-.52-.43*Math.sin(i*Math.PI/4),.98-i*.43,.15],[.37,.13,.17],'sphere',[0,0,-.66+i*.33]))),
    part('Renal calyces', 'Calyces collect urine from the papillae and pass it into the renal pelvis.', amber,
      ...repeat(5,i=>path(.075,[-.39-.25*Math.sin(i*Math.PI/4),.91-i*.41,.24],[.14,.75-i*.34,.23],[.37,.1,.24]))),
    part('Renal pelvis', 'This funnel collects urine from the calyces and narrows into the ureter.', teal, solid([.39,.02,.22],[.35,.33,.22])),
    part('Ureter', 'Smooth muscle contractions propel urine from the pelvis to the bladder.', blue, path(.11,[.43,-.09,.24],[.75,-.43,.21],[.72,-1.54,.18])),
  ]),
  'bladder-detail': anatomy('Urinary bladder', 'Trace urine into the bladder and out through the urethra.', 25, [], [
    part('Ureters', 'Each ureter delivers urine from a kidney into the bladder.', amber,
      path(.08,[-1,1.47,0],[-.86,.47,.02],[-.49,-.26,.12]), path(.08,[1,1.47,0],[.86,.47,.02],[.49,-.26,.12])),
    part('Detrusor muscle', 'The smooth muscle of the bladder wall contracts during urination.', rose, solid([0,.09,0],[.86,.81,.61],'shell')),
    part('Trigone', 'The trigone lies between the two ureter openings and the internal urethral opening.', violet,
      path(.068,[-.49,-.26,.15],[0,-.65,.23],[.49,-.26,.15],[-.49,-.26,.15])),
    part('Urethra', 'The urethra carries urine from the bladder to the exterior.', teal, path(.11,[0,-.65,.23],[0,-1.5,.23])),
  ]),
  'brain-detail': anatomy('Brain cross-section', 'Inspect a schematic sagittal view of the brain and its central structures.', 13, ['brain', 'brainstem'], [
    part('Cerebrum', 'The cerebral cortex supports perception, voluntary movement and higher cognitive functions.', rose, solid([-.1,.47,-.33],[1.52,1.03,.7],'shell')),
    part('Corpus callosum', 'This white matter tract connects the two cerebral hemispheres.', ivory, path(.12,[-.92,.3,.16],[-.56,.72,.16],[.16,.79,.16],[.65,.47,.16])),
    part('Lateral ventricle', 'This cavity contains cerebrospinal fluid and communicates with the third ventricle.', blue, path(.085,[-.76,.22,.32],[-.28,.49,.32],[.23,.53,.32],[.55,.24,.32])),
    part('Thalamus', 'The thalamus relays many sensory and motor signals between subcortical structures and cortex.', violet, solid([.02,.12,.14],[.36,.24,.26])),
    part('Midbrain', 'The upper brainstem helps coordinate eye movements and orienting reflexes.', amber, path(.17,[.06,-.06,.04],[.24,-.35,.06])),
    part('Pons', 'The middle brainstem relays signals to the cerebellum and helps regulate breathing.', violet, solid([.32,-.52,.12],[.28,.24,.24])),
    part('Medulla oblongata', 'The lower brainstem continues into the spinal cord and helps control breathing, circulation and swallowing.', blue, path(.16,[.31,-.68,.06],[.29,-.91,.05],[.23,-1.31,.04])),
    part('Cerebellum', 'The cerebellum helps coordinate movement and balance.', teal, solid([.85,-.53,-.07],[.63,.44,.39])),
  ]),
  'cord-detail': anatomy('Spinal cord cross-section', 'Inspect gray matter, white matter and the roots of a spinal nerve.', 13, ['spinal-cord', 'spinal-nerve-roots-left', 'spinal-nerve-roots-right'], [
    part('White matter', 'Outer spinal white matter carries ascending and descending signals.', ivory, solid([0,0,-.28],[.93,.87,.49],'shell')),
    part('Gray matter', 'The central butterfly-shaped region contains neuronal cell bodies and local circuits.', violet,
      path(.14,[-.49,-.49,.18],[-.27,-.19,.18],[0,.07,.18],[.27,.27,.18],[.43,.54,.18]),
      path(.14,[.49,-.49,.18],[.27,-.19,.18],[0,.07,.18],[-.27,.27,.18],[-.43,.54,.18])),
    part('Central canal', 'This small channel contains cerebrospinal fluid.', blue, solid([0,.07,.34],[.09,.09,.1])),
    part('Dorsal root', 'The dorsal root brings sensory signals into the spinal cord.', amber, path(.07,[.42,.47,.04],[1.1,.56,.02],[1.46,.15,.02])),
    part('Ventral root', 'The ventral root carries motor signals out of the spinal cord.', teal, path(.07,[.45,-.43,.03],[1.12,-.32,.02],[1.46,.15,.02])),
  ]),
  'eye-detail': anatomy('Eye cross-section', 'Follow light through the front of the eye to the retina.', 14, ['eye-left', 'eye-right'], [
    part('Sclera', 'The tough outer coat supports and protects the eyeball.', ivory, solid([.19,0,-.3],[1.2,1.05,.77],'shell')),
    part('Cornea', 'The clear curved front surface bends incoming light.', teal, solid([-.99,0,.03],[.22,.57,.4],'shell',[0,-.8,0])),
    part('Iris', 'This ring of muscle changes pupil diameter to regulate light entry.', blue, solid([-.75,0,.07],[.43,.43,.12],'torus',[0,1.4,0])),
    part('Lens', 'The lens changes shape to focus at different distances.', amber, solid([-.51,0,.22],[.16,.43,.36])),
    part('Retina', 'Photoreceptors in the retina convert light into signals used for vision.', rose,
      path(.082,[.61,.83,.24],[1.09,.54,.24],[1.28,0,.24],[1.09,-.54,.24],[.61,-.83,.24])),
    part('Optic nerve', 'Axons from retinal ganglion cells carry visual information to the brain.', violet, path(.12,[1.22,-.18,.04],[1.63,-.3,.08],[1.87,-.47,.1])),
  ]),
  'ear-detail': anatomy('Ear cross-section', 'Trace the sound pathway, then inspect the balance organs.', 14, [], [
    part('Ear canal', 'The external auditory canal conducts sound to the eardrum.', rose, path(.19,[-1.72,.1,0],[-1.31,.02,0],[-.85,.07,0])),
    part('Eardrum', 'Sound makes this membrane vibrate and move the malleus.', teal, solid([-.77,.07,0],[.069,.36,.31],'sphere',[0,0,.23])),
    part('Malleus', 'The malleus receives vibrations directly from the eardrum and passes them to the incus.', ivory,
      path(.063,[-.72,.15,.11],[-.57,.39,.11],[-.43,.42,.11])),
    part('Incus', 'The incus passes vibrations from the malleus to the stapes.', amber,
      path(.058,[-.43,.42,.11],[-.31,.36,.11],[-.25,.2,.11],[-.11,.19,.11])),
    part('Stapes', 'The footplate of this small, stirrup-shaped bone transmits motion to the oval window.', violet,
      path(.039,[-.11,.19,.11],[-.035,.28,.11],[.125,.25,.11],[.125,.095,.11],[-.035,.09,.11],[-.11,.19,.11])),
    part('Cochlea', 'Hair cells in the cochlea convert mechanical vibrations into signals for hearing.', amber,
      path(.095,...Array.from({length:41},(_,i):Point3=>[.78+(.58-i*.012)*Math.cos(i*.28),-.37+(.58-i*.012)*Math.sin(i*.28),.21+i*.009]))),
    part('Semicircular canals', 'These three canals sense head rotation in different planes.', blue,
      solid([.66,.68,-.13],[.46,.65,.22],'torus'),solid([.94,.72,-.11],[.46,.61,.23],'torus',[0,1,0]),solid([.79,.69,-.11],[.5,.46,.23],'torus',[1.1,0,0])),
  ]),
  'nose-detail': anatomy('Nasal cavity & smell', 'Follow air through the nasal cavity and locate the olfactory region.', 14, ['nasal-cavity'], [
    part('Nasal cavity', 'The mucosa warms and humidifies inhaled air and traps many particles.', rose,
      solid([0,-.07,-.28],[1.29,.79,.44],'shell')),
    part('Nasal conchae', 'Curved shelves increase mucosal surface area and direct air through the passages.', ivory,
      ...repeat(3,i=>path(.10,[-.8,.2-i*.29,.13],[-.21,.28-i*.29,.25],[.61,.12-i*.29,.16]))),
    part('Olfactory epithelium', 'Receptors near the roof of the nasal cavity detect odor molecules.', teal,
      path(.075,[-.39,.6,.04],[.21,.63,.06],[.61,.44,.07])),
    part('Olfactory bulb', 'Receives signals from olfactory receptor neurons above the nasal cavity.', violet,
      solid([.16,.89,-.04],[.43,.17,.22])),
  ]),
  'tongue-detail': anatomy('Tongue & taste', 'Inspect the muscular tongue and an enlarged teaching view of its taste structures.', 14, ['tongue'], [
    part('Tongue musculature', 'Intrinsic muscles change tongue shape. Extrinsic muscles move the tongue during speaking and swallowing.', rose,
      solid([0,-.13,-.19],[.8,1.23,.43])),
    part('Papillae', 'Surface projections help handle food. Some types contain taste buds.', amber,
      ...repeat(16,i=>solid([.51*Math.sin(i*2.4),.91*Math.cos(i*2.4),.23],[.085,.086,.065]))),
    part('Taste bud', 'Taste receptor cells respond to dissolved chemicals. The bud shown here is enlarged.', teal,
      solid([1.12,.35,.18],[.19,.31,.19])),
    part('Sensory fibers', 'Sensory nerves carry taste signals from the mouth toward the brainstem.', violet,
      path(.047,[1.12,.2,.24],[1.01,-.24,.19],[.51,-.61,.07])),
  ]),
  'salivary-detail': anatomy('Major salivary glands', 'Locate the three pairs of major salivary glands relative to the lower jaw.', 23, ['salivary-glands'], [
    part('Mandible', 'The lower jaw provides a landmark for the salivary glands.', ivory,
      path(.13,[-1.26,.48,-.16],[-1.01,-.56,-.02],[0,-.91,.39],[1.01,-.56,-.02],[1.26,.48,-.16])),
    part('Parotid glands', 'The large glands near the ears deliver saliva to the cheek through parotid ducts.', rose,
      solid([-1,.36,.02],[.3,.47,.27]),solid([1,.36,.02],[.3,.47,.27])),
    part('Submandibular glands', 'Glands beneath the jaw contribute much of the saliva present at rest.', amber,
      solid([-.62,-.63,.07],[.28,.18,.24]),solid([.62,-.63,.07],[.28,.18,.24])),
    part('Sublingual glands', 'These glands lie under the tongue and drain through several small ducts.', teal,
      solid([-.28,-.38,.52],[.22,.12,.22]),solid([.28,-.38,.52],[.22,.12,.22])),
  ]),
  'upper-gut': anatomy('Esophagus & stomach', 'Follow swallowed food into the stomach and through the pylorus.', 23, [], [
    part('Esophagus', 'Peristaltic muscle contractions propel a swallowed bolus toward the stomach.', violet, path(.17,[-.59,1.61,0],[-.54,.99,0],[-.43,.49,.1])),
    part('Stomach wall', 'Layers of smooth muscle churn food and mix it with gastric secretions.', rose, solid([-.32,-.37,-.29],[1.03,.94,.6],'shell',[0,0,-.31])),
    part('Gastric rugae', 'Folds in the stomach lining flatten as the stomach expands.', amber,
      ...repeat(5,i=>path(.045,[-1.05+i*.24,.19,.24],[-1.15+i*.24,-.22,.34],[-.91+i*.24,-.74,.28]))),
    part('Pyloric sphincter', 'The pylorus regulates the passage of stomach contents into the duodenum.', teal, solid([.79,-.82,.19],[.21,.21,.17],'torus',[0,1.16,0])),
    part('Duodenum', 'The first part of the small intestine receives chyme, bile and pancreatic secretions.', blue, path(.16,[.82,-.82,.08],[1.27,-.82,.08],[1.43,-1.02,.05],[1.3,-1.38,.05])),
  ]),
  'intestines-detail': anatomy('Small & large intestines', 'Compare intestinal regions and inspect an enlarged sample of small-intestinal villi.', 23, [], [
    part('Small intestine', 'Most nutrient absorption takes place along the small intestine.', rose,
      path(.13,[-.74,.55,0],[.36,.64,0],[.87,.27,0],[-.54,.13,0],[-.65,-.19,0],[.81,-.22,0],[.63,-.59,0],[-.98,-.72,0])),
    part('Colon', 'The colon absorbs water and electrolytes and helps form feces.', amber,
      path(.22,[-1.12,-.75,0],[-1.21,.88,0],[-.61,1.16,0],[.61,1.16,0],[1.18,.88,0],[1.12,-.71,0],[.43,-.92,0],[.26,-1.12,0])),
    part('Rectum', 'The rectum temporarily holds feces before defecation.', violet, path(.17,[.26,-1.1,0],[.21,-1.43,0],[.23,-1.61,0])),
    part('Intestinal villi', 'These enlarged projections represent the lining that increases absorptive surface area.', teal,
      solid([.26,-.36,.75],[1.21,.12,.31],'box'), ...repeat(5,i=>solid([-.2+i*.23,-.1,.75],[.082,.26,.1]))),
  ]),
  'biliary-detail': anatomy('Liver, gallbladder & pancreas', 'Follow bile and pancreatic secretions into the duodenum.', 23, [], [
    part('Liver', 'The liver produces bile and processes nutrients arriving from the digestive tract.', red, solid([-.39,.84,-.37],[1.34,.63,.57],'sphere',[0,0,-.16])),
    part('Gallbladder', 'The gallbladder stores and concentrates bile between meals.', teal, solid([-.62,.41,.22],[.2,.41,.2],'sphere',[0,0,.42])),
    part('Bile ducts', 'Hepatic and gallbladder drainage joins the route carrying bile to the duodenum.', amber,
      path(.065,[-.58,.72,.32],[-.18,.37,.34],[.02,-.29,.34],[.01,-.72,.33]), path(.055,[-.6,.19,.28],[-.4,.12,.33],[-.14,.21,.34])),
    part('Pancreas', 'Pancreatic acinar cells secrete digestive enzymes and the islets release hormones into blood.', rose, solid([.48,-.42,-.07],[.99,.25,.34],'sphere',[0,0,.24])),
    part('Pancreatic duct', 'The duct carries pancreatic secretions toward the duodenum.', violet, path(.053,[1.35,-.19,.21],[.82,-.36,.26],[.31,-.48,.29],[.01,-.72,.33])),
    part('Duodenum', 'Its lumen receives bile and pancreatic secretions.', blue, path(.15,[-.64,-.14,.01],[-.5,-.75,.03],[-.17,-.99,.09],[.38,-.94,.08],[.58,-.75,.06])),
  ]),
  'lobule-detail': anatomy('Liver lobule', 'Trace blood and bile through an enlarged liver lobule.', 23, [], [
    part('Hepatocyte plates', 'Hepatocytes exchange substances with blood and secrete bile.', rose,
      ...repeat(6,i=>solid([Math.cos(i*Math.PI/3)*.67,Math.sin(i*Math.PI/3)*.67,-.18],[.53,.17,.17],'sphere',[0,0,i*Math.PI/3]))),
    part('Sinusoids', 'These capillary channels convey blood toward the central vein.', red,
      ...repeat(6,i=>path(.055,[Math.cos((i+.5)*Math.PI/3)*1.22,Math.sin((i+.5)*Math.PI/3)*1.22,.12],[0,0,.12]))),
    part('Central vein', 'This vein collects blood from the sinusoids.', blue, solid([0,0,.14],[.18,.27,.18],'cylinder',[Math.PI/2,0,0])),
    part('Bile ducts', 'Small ducts at the lobule periphery receive bile draining away from the central vein.', teal,
      ...repeat(6,i=>solid([Math.cos(i*Math.PI/3)*1.31,Math.sin(i*Math.PI/3)*1.31,.11],[.12,.16,.12],'cylinder',[Math.PI/2,0,0]))),
  ]),
  'islet-detail': anatomy('Pancreatic islet', 'Compare hormone-producing cells with the surrounding exocrine tissue.', 17, [], [
    part('Acinar cells', 'Acinar cells release digestive enzymes into the pancreatic duct system.', rose,
      ...repeat(14,i=>solid([Math.cos(i*.45)*1.13,Math.sin(i*.45)*1.13,-.1],[.27,.27,.27]))),
    part('Beta cells', 'Beta cells release insulin, which helps lower blood glucose.', teal, ...repeat(7,i=>solid([(i%3)*.36-.42,Math.floor(i/3)*.32-.4,.21],[.2,.19,.19]))),
    part('Alpha cells', 'Alpha cells release glucagon, which helps raise blood glucose.', amber, ...repeat(5,i=>solid([.53*Math.cos(i*.9),.54*Math.sin(i*.9),.37],[.18,.18,.18]))),
    part('Islet capillary', 'Blood carries hormones released by the islet to other tissues.', red, path(.061,[-1.4,-.69,.52],[-.61,-.59,.52],[.06,-.09,.56],[.73,.68,.51],[1.27,.65,.42])),
  ]),
  'thyroid-detail': anatomy('Thyroid & parathyroids', 'Inspect the two thyroid lobes and the posterior parathyroid glands.', 17, ['thyroid'], [
    part('Trachea', 'The thyroid lies in front of and alongside the upper trachea.', blue, path(.28,[0,1.42,-.24],[0,-1.4,-.24])),
    part('Thyroid lobes', 'Follicular cells make thyroid hormones that regulate metabolism.', rose,
      solid([-.62,.17,0],[.43,.96,.37],'sphere',[0,0,.21]),solid([.62,.17,0],[.43,.96,.37],'sphere',[0,0,-.21])),
    part('Isthmus', 'This bridge connects the right and left lobes across the front of the trachea.', red, solid([0,-.18,.15],[.58,.2,.27])),
    part('Parathyroid glands', 'These small glands usually lie behind the thyroid and release parathyroid hormone to regulate blood calcium.', amber,
      ...repeat(4,i=>solid([i%2?.63:-.63,i<2?.53:-.23,-.36],[.13,.19,.12]))),
  ]),
  'adrenal-detail': anatomy('Adrenal gland cross-section', 'Inspect the outer cortical zones and the central medulla.', 17, ['adrenal-gland-left', 'adrenal-gland-right'], [
    part('Capsule', 'A connective tissue capsule surrounds the adrenal gland.', ivory, solid([0,0,-.49],[1.24,1.36,.69],'shell',[0,0,-.3])),
    part('Zona glomerulosa', 'The outer cortical zone produces aldosterone.', amber, solid([0,0,-.35],[1.08,1.19,.69],'shell',[0,0,-.3])),
    part('Zona fasciculata', 'The middle cortical zone produces glucocorticoids, including cortisol.', rose, solid([0,0,-.19],[.9,1.02,.6],'shell',[0,0,-.3])),
    part('Zona reticularis', 'The inner cortical zone produces adrenal androgens.', violet, solid([0,0,-.03],[.64,.78,.49],'shell',[0,0,-.3])),
    part('Medulla', 'The medulla releases epinephrine and norepinephrine during sympathetic activation.', teal, solid([0,0,.19],[.39,.6,.35],'sphere',[0,0,-.3])),
  ]),
  'pituitary-detail': anatomy('Pituitary gland', 'Inspect the pituitary lobes and their connection to the hypothalamus.', 17, ['pituitary-gland'], [
    part('Hypothalamus', 'Hypothalamic signals regulate the anterior pituitary. Its neurons also produce oxytocin and vasopressin.', violet, solid([0,.92,-.11],[.93,.55,.54])),
    part('Pituitary stalk', 'The stalk connects the pituitary to the hypothalamus and carries vessels and axons.', blue, path(.125,[0,.66,0],[.1,.22,.03],[.15,-.43,.08])),
    part('Anterior pituitary', 'The anterior lobe produces hormones including growth hormone and thyroid-stimulating hormone.', rose, solid([-.39,-.6,.12],[.59,.48,.45])),
    part('Posterior pituitary', 'The posterior lobe stores and releases oxytocin and vasopressin made in the hypothalamus.', amber, solid([.4,-.6,.07],[.34,.43,.37])),
  ]),
  'spleen-detail': anatomy('Spleen cross-section', 'Compare splenic red pulp with white pulp around small arteries.', 21, ['spleen'], [
    part('Capsule', 'The fibrous outer coat encloses the spleen.', violet, solid([0,0,-.4],[1.31,.94,.7],'shell',[0,0,.45])),
    part('Red pulp', 'Red pulp filters the blood and removes aged or damaged red blood cells.', red, solid([0,0,-.19],[1.13,.78,.42],'sphere',[0,0,.45])),
    part('White pulp', 'Lymphoid tissue near small arteries responds to antigens carried in blood.', ivory, ...repeat(5,i=>solid([-.83+i*.4,Math.sin(i)*.34,.26],[.18,.18,.17]))),
    part('Arterial branches', 'Branches of the splenic artery bring blood into the organ.', amber, path(.063,[-1.25,-.49,.42],[-.66,-.21,.44],[.17,.02,.43],[.97,.3,.34])),
  ]),
  'thymus-detail': anatomy('Thymus cross-section', 'Follow developing T cells through a simplified thymic lobule.', 21, ['thymus'], [
    part('Thymic lobes', 'The thymus has two lobes divided internally into smaller lobules.', violet,
      solid([-.55,0,-.3],[.67,1.12,.52],'shell'),solid([.55,0,-.3],[.59,.99,.5],'shell')),
    part('Cortex', 'The outer part of each lobule contains immature T cells undergoing development and selection.', blue,
      ...repeat(3,i=>solid([-.54,.66-i*.66,.05],[.46,.36,.3],'shell'))),
    part('Medulla', 'The inner region contributes to selection against strongly self-reactive T cells.', rose,
      ...repeat(3,i=>solid([-.52,.66-i*.66,.22],[.25,.23,.19]))),
    part('Thymic corpuscles', 'Hassall corpuscles are concentric arrangements of epithelial cells in the medulla.', amber,
      ...repeat(3,i=>solid([-.52,.66-i*.66,.4],[.105,.105,.055],'torus'))),
  ]),
  'node-detail': anatomy('Lymph node cross-section', 'Follow lymph through the node and compare its immune regions.', 21, [], [
    part('Capsule', 'Connective tissue encloses the node and supports its internal structure.', ivory, solid([0,0,-.34],[1.03,.95,.65],'shell')),
    part('Afferent vessels', 'Several incoming vessels deliver lymph to the outer surface.', teal,
      path(.077,[-1.49,.86,.04],[-1.08,.72,.07],[-.79,.65,.08]),path(.077,[1.38,1.08,.04],[.97,.82,.07],[.68,.69,.08])),
    part('Cortical follicles', 'B cells are concentrated in follicles in the outer cortex.', violet,
      ...repeat(6,i=>solid([.78*Math.cos(i*.62),.69*Math.sin(i*.62),.24],[.16,.16,.16]))),
    part('Medulla', 'Medullary cords and sinuses lie near the hilum, where lymph exits.', blue, solid([0,-.37,.11],[.49,.31,.28])),
    part('Efferent vessel', 'The outgoing vessel carries filtered lymph away from the hilum.', amber, path(.085,[0,-.53,.12],[.13,-.97,.12],[.39,-1.43,.09])),
  ]),
  'ovarian-detail': anatomy('Ovaries, uterine tubes & uterus', 'Trace the route from ovulation to the uterine cavity and inspect the uterine wall.', 27, [], [
    part('Ovaries', 'Ovarian follicles contain developing oocytes, and ovarian cells produce hormones.', violet,
      solid([-1.48,.2,.05],[.37,.25,.25]),solid([1.48,.2,.05],[.37,.25,.25])),
    part('Uterine tubes', 'Cilia and smooth muscle help move the oocyte or early embryo toward the uterus.', rose,
      path(.09,[-1.45,.36,.14],[-1.33,.75,.1],[-.84,.78,.04],[-.54,.43,.04]),path(.09,[1.45,.36,.14],[1.33,.75,.1],[.84,.78,.04],[.54,.43,.04])),
    part('Myometrium', 'The smooth muscle layer forms most of the uterine wall and contracts during labor.', red, solid([0,.02,-.21],[.72,.66,.49],'shell')),
    part('Endometrium', 'The inner lining changes during the menstrual cycle and supports implantation.', amber,
      path(.085,[-.45,.39,.21],[0,-.19,.28],[.45,.39,.21],[-.45,.39,.21])),
    part('Cervix', 'The cervix is the lower part of the uterus and opens into the vagina.', teal, path(.17,[0,-.29,.04],[0,-.86,.04])),
    part('Vagina', 'The vagina extends from the cervix to the external opening and forms part of the birth canal.', violet,
      path(.20,[0,-.84,.04],[0,-1.18,.12],[0,-1.48,.21])),
  ]),
  'testicular-detail': anatomy('Testes & sperm ducts', 'Trace sperm production, maturation and transport in a schematic view.', 27, [], [
    part('Testis', 'The testis contains sperm-producing tubules and testosterone-producing cells.', rose, solid([-.67,-.56,-.16],[.54,.69,.46],'shell')),
    part('Seminiferous tubules', 'Developing sperm cells mature through stages within these tubules.', amber,
      path(.059,[-.96,-.23,.29],[-.43,-.44,.29],[-.96,-.62,.29],[-.48,-.84,.29],[-.97,-.95,.29])),
    part('Epididymis', 'Sperm mature and are stored along this coiled duct on the testis.', violet, path(.109,[-.79,.13,.14],[-.21,.01,.14],[-.14,-.48,.14],[-.22,-1.03,.14])),
    part('Ductus deferens', 'This muscular duct transports sperm from the epididymis toward the ejaculatory duct.', teal,
      path(.081,[-.22,-1.03,.14],[.12,-.65,.2],[.01,.61,.15],[.54,1.18,.07],[1.01,.64,.07])),
    part('Seminal vesicle', 'This gland contributes fluid to semen. Its duct joins the ductus deferens.', rose,
      solid([1.11,.79,-.1],[.26,.34,.21],'sphere',[0,0,-.28])),
    part('Ejaculatory duct', 'The ejaculatory duct opens into the prostatic urethra.', blue, path(.064,[1.01,.64,.07],[.8,.39,.12],[.91,.19,.13])),
    part('Prostate', 'The prostate surrounds the proximal urethra and contributes fluid to semen.', amber,
      solid([.91,.12,-.1],[.29,.22,.26],'shell')),
    part('Urethra', 'The urethra carries urine and provides the final passage for semen.', ivory,
      path(.07,[.91,.46,.15],[.91,.19,.16],[.89,-.25,.16],[1.09,-.57,.14])),
  ]),
  'skin-detail': anatomy('Skin layers', 'Peel through the skin layers and inspect a hair follicle and sweat gland.', 5, ['skin'], [
    part('Epidermis', 'The outer epithelial layer forms the main barrier to water loss and external exposure.', amber, solid([0,.78,0],[3.16,.29,1.33],'box')),
    part('Dermis', 'The dermis contains connective tissue, blood vessels, nerves and skin appendages.', rose, solid([0,.14,-.23],[3.16,.99,.88],'box')),
    part('Hypodermis', 'The fatty layer beneath the skin helps cushion and insulate deeper tissues.', ivory,
      ...repeat(14,i=>solid([(i%7)*.42-1.26, i<7?-.52:-.78,.22],[.23,.2,.45]))),
    part('Hair follicle', 'The follicle surrounds and supports the growing hair root.', violet, path(.11,[-.88,-.27,.5],[-.69,.2,.52],[-.44,.72,.5],[-.23,1.21,.51])),
    part('Sweat gland', 'A coiled secretory portion produces sweat, which travels along a duct to the surface.', teal,
      path(.054,...Array.from({length:34},(_,i):Point3=>[.61+.15*Math.sin(i*.64),-.34+.12*Math.cos(i*.64),.48+i*.004]),[.82,.04,.58],[.79,.93,.57])),
  ]),
  'long-bone': anatomy('Long bone cross-section', 'Inspect the shaft, marrow cavity and spongy ends of a long bone.', 6, ['femur-left', 'femur-right'], [
    part('Compact bone', 'Dense bone forms the outer shaft and resists bending.', ivory, solid([0,0,-.28],[.48,1.11,.54],'shell')),
    part('Medullary cavity', 'The central shaft cavity typically contains yellow marrow in adults.', amber, solid([0,0,.23],[.23,1,.24],'cylinder')),
    part('Spongy bone', 'Trabeculae form a light supporting network near the ends of a long bone.', rose,
      ...repeat(12,i=>path(.049,[-.44+(i%6)*.16,i<6?1.03:-1.03,.2],[-.32+(i%6)*.13,i<6?1.42:-1.42,.36])),
      solid([0,1.17,-.19],[.62,.39,.37],'shell'),solid([0,-1.17,-.19],[.62,.39,.37],'shell')),
    part('Articular cartilage', 'At a synovial joint, this smooth layer covers the articulating bone surface.', teal, solid([0,1.49,.05],[.55,.122,.39]),solid([0,-1.49,.05],[.55,.122,.39])),
  ]),
  'skeletal-muscle': anatomy('Skeletal muscle & tendon', 'Follow force transmission from muscle fibers to a tendon and bone.', 10, ['biceps-brachii-left', 'biceps-brachii-right'], [
    part('Muscle belly', 'The muscle belly contains bundles of contractile skeletal muscle fibers.', red, solid([-.33,0,-.29],[1.27,.66,.55],'shell')),
    part('Fascicle', 'A fascicle is a bundle of muscle fibers surrounded by perimysium.', rose,
      ...repeat(5,i=>path(.07,[-1.15,-.28+i*.14,.14],[-.34,-.35+i*.18,.23],[.67,-.24+i*.12,.16]))),
    part('Muscle fiber', 'An individual fiber is a long multinucleated cell that generates force by contracting.', violet, path(.056,[-.91,-.42,.55],[-.19,-.47,.56],[.69,-.34,.55])),
    part('Tendon', 'The tendon transmits muscle tension to the bone.', ivory, path(.17,[.59,.01,.02],[1.02,.03,.02],[1.56,.04,.02])),
    part('Bone attachment', 'Force applied at the attachment can move the bone about a joint.', amber, solid([1.64,0,-.17],[.18,.81,.26],'cylinder',[0,0,-.13])),
  ]),
  'vessel-detail': anatomy('Artery & vein cross-sections', 'Compare vessel walls, the vessel lumen and a venous valve.', 20, ['aorta'], [
    part('Arterial wall', 'An artery generally has a thicker muscular middle layer than a comparable vein.', red, solid([-.9,0,-.12],[.61,.61,.48],'torus')),
    part('Arterial lumen', 'The lumen is the passage through which blood flows. The disk marks its open area.', amber, solid([-.9,0,-.32],[.41,.41,.08])),
    part('Venous wall', 'A vein generally has a thinner muscular layer and a more distensible lumen.', blue, solid([.86,0,-.12],[.56,.65,.28],'torus')),
    part('Venous valve', 'Valves in many veins help prevent backward flow.', teal,
      solid([.65,-.05,.2],[.22,.34,.076],'sphere',[0,.30,-.31]),solid([1.05,-.05,.2],[.22,.34,.076],'sphere',[0,-.30,.31])),
  ]),
} satisfies Record<string, ReturnType<typeof anatomy>>

export type AnatomyModel = keyof typeof models

const references: Record<number, string> = {
  5: '5-1-layers-of-the-skin', 6: '6-3-bone-structure', 10: '10-2-skeletal-muscle',
  13: '13-2-the-central-nervous-system', 14: '14-1-sensory-perception',
  17: '17-introduction', 20: '20-1-structure-and-function-of-blood-vessels',
  21: '21-1-anatomy-of-the-lymphatic-and-immune-systems', 22: '22-1-organs-and-structures-of-the-respiratory-system',
  23: '23-introduction', 25: '25-introduction', 27: '27-introduction',
}

export const anatomyModels = Object.keys(models) as AnatomyModel[]
export const anatomyTopics: LabTopic[] = anatomyModels.map(id => {
  const { title, summary, chapter, atlasIds, structures } = models[id]
  const atlasId=atlasIds[0]??teachingOrgans.find(part=>part.topic===id)?.id
  const target = (structures.length + title.length) % structures.length
  const answer = structures[target]!
  return {
    id, title, summary, category: 'Anatomy',
    ...(atlasId ? { atlasId } : {}),
    source: 'https://openstax.org/books/anatomy-and-physiology-2e/pages/' + references[chapter],
    parts: structures.map(({ name, description, color }) => ({ id: name, name, description, color })),
    steps: structures.map(({ name, description }) => ({ name, detail: description })),
    question: {
      prompt: 'Which structure matches this description? ' + answer.description,
      options: structures.map(({ name }) => name),
      answer: target,
      explanation: answer.name + '. ' + answer.description,
    },
  }
})

export function anatomyTopicForAtlas(atlasId: string): AnatomyModel | undefined {
  const topic=getAtlasPart(atlasId)?.topic
  return topic&&isAnatomyModel(topic)?topic:anatomyModels.find(id=>models[id].atlasIds.includes(atlasId))
}

export function isAnatomyModel(id: string): id is AnatomyModel {
  return Object.hasOwn(models, id)
}

export function anatomyScene(id: AnatomyModel): Diagram {
  const scene: Diagram = { shapes: [], tubes: [] }
  for (const {name, color, geometry} of models[id].structures) {
    for (const item of geometry) {
      if ('points' in item) scene.tubes.push({ ...item, name, color })
      else scene.shapes.push({ ...item, name, color })
    }
  }
  return scene
}
