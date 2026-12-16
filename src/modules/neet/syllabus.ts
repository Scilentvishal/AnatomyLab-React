import { getAtlasPart } from '../../core/catalog'
import { getTopic, type LabTopic } from '../lab/catalog'

export type NeetClass = 11 | 12
export type SyllabusStatus = 'official' | 'supplementary' | 'removed'
export type QuestionKind = 'mcq' | 'assertion-reason' | 'statement' | 'match'

export interface NeetUnit {
  id: string
  number: number
  classLevel: NeetClass
  title: string
  weightage: string
}

export interface NeetTopicEntry {
  id: string
  title: string
  summary: string
  keyPoints: string[]
  misconception?: string | undefined
  labTopicId?: LabTopic['id'] | undefined
  atlasId?: string | undefined
}

export interface NeetChapter {
  id: string
  unitId: string
  classLevel: NeetClass
  number: number
  title: string
  status: SyllabusStatus
  overview: string
  objectives: string[]
  highYield: string[]
  misconceptions: string[]
  keyTerms: { term: string; definition: string }[]
  topics: NeetTopicEntry[]
  source: string
}

export interface NeetQuestion {
  id: string
  chapterId: string
  kind: QuestionKind
  difficulty: 'easy' | 'medium' | 'hard'
  prompt: string
  options: string[]
  answer: number
  explanation: string
  source: string
  verified: boolean
}

export interface NeetScoreSummary {
  score: number
  maxScore: number
  correct: number
  wrong: number
  skipped: number
  accuracy: number
}

const ncert = 'https://ncert.nic.in/textbook.php'
const openstax = 'https://openstax.org/books/anatomy-and-physiology-2e/pages/'

export const neetUnits: NeetUnit[] = [
  { id: 'unit-1', number: 1, classLevel: 11, title: 'Diversity in Living World', weightage: 'High (Botany & Zoology)' },
  { id: 'unit-2', number: 2, classLevel: 11, title: 'Structural Organisation in Animals and Plants', weightage: 'Medium–High' },
  { id: 'unit-3', number: 3, classLevel: 11, title: 'Cell Structure and Function', weightage: 'High' },
  { id: 'unit-4', number: 4, classLevel: 11, title: 'Plant Physiology', weightage: 'Medium–High' },
  { id: 'unit-5', number: 5, classLevel: 11, title: 'Human Physiology', weightage: 'Very High' },
  { id: 'unit-6', number: 6, classLevel: 12, title: 'Reproduction', weightage: 'High' },
  { id: 'unit-7', number: 7, classLevel: 12, title: 'Genetics and Evolution', weightage: 'Very High' },
  { id: 'unit-8', number: 8, classLevel: 12, title: 'Biology and Human Welfare', weightage: 'Medium–High' },
  { id: 'unit-9', number: 9, classLevel: 12, title: 'Biotechnology and its Applications', weightage: 'High' },
  { id: 'unit-10', number: 10, classLevel: 12, title: 'Ecology and Environment', weightage: 'High' },
]

const t = (
  id: string,
  title: string,
  summary: string,
  keyPoints: string[],
  extra?: { misconception?: string; labTopicId?: LabTopic['id']; atlasId?: string },
): NeetTopicEntry => ({
  id,
  title,
  summary,
  keyPoints,
  ...(extra?.misconception ? { misconception: extra.misconception } : {}),
  ...(extra?.labTopicId ? { labTopicId: extra.labTopicId } : {}),
  ...(extra?.atlasId ? { atlasId: extra.atlasId } : {}),
})

export const neetChapters: NeetChapter[] = [
  // UNIT 1 — Class 11
  {
    id: 'ch-01-living-world', unitId: 'unit-1', classLevel: 11, number: 1, title: 'The Living World', status: 'official',
    overview: 'Covers biodiversity, binomial nomenclature, taxonomic categories, and systematics.',
    objectives: ['Apply ICBN/ICZN binomial nomenclature rules', 'Order the 7 obligate taxonomic categories from Kingdom to Species'],
    highYield: ['Binomial names are Latinized and italicized; genus starts uppercase, specific epithet lowercase.', 'Taxonomic hierarchy: Species → Genus → Family → Order → Class → Phylum/Division → Kingdom.'],
    misconceptions: ['Growth and reproduction alone are NOT defining features of all living organisms (mules/worker bees do not reproduce; mountains grow extrinsically).'],
    keyTerms: [{ term: 'Taxon', definition: 'A concrete taxonomic group of any rank (e.g., Mammalia, Wheat).' }, { term: 'Systematics', definition: 'Study of organism diversity and their evolutionary relationships.' }],
    topics: [
      t('living-taxonomy', 'Binomial nomenclature & taxonomic hierarchy', 'Standardized naming and hierarchical grouping of organisms.', ['Proposed by Carolus Linnaeus; consists of Generic name + Specific epithet.', 'Specificity increases and shared characters increase as we move from Kingdom toward Species.']),
    ],
    source: ncert,
  },
  {
    id: 'ch-02-biological-classification', unitId: 'unit-1', classLevel: 11, number: 2, title: 'Biological Classification', status: 'official',
    overview: 'Whittaker’s five-kingdom classification (Monera, Protista, Fungi, Plantae, Animalia) plus viruses, viroids, prions, and lichens.',
    objectives: ['Distinguish archaebacteria, eubacteria, protists, and fungal classes', 'Contrast viruses, viroids, and prions'],
    highYield: ['Five-kingdom criteria: cell structure, body organization, mode of nutrition, reproduction, phylogenetic relationships.', 'Viroids (T.O. Diener, 1971) are free low-molecular-weight RNA without a protein coat.'],
    misconceptions: ['Mycoplasma completely lacks a cell wall and can survive without oxygen—not all bacteria have peptidoglycan walls.'],
    keyTerms: [{ term: 'Heterocyst', definition: 'Specialized nitrogen-fixing cell in cyanobacteria like Nostoc and Anabaena.' }, { term: 'Mycorrhiza', definition: 'Symbiotic association between fungi (Glomus) and roots of higher plants.' }],
    topics: [
      t('monera-protista', 'Kingdom Monera & Protista', 'Prokaryotic bacteria and unicellular eukaryotic protists.', ['Archaebacteria thrive in extreme habitats due to distinct cell wall lipids.', 'Diatoms leave silica-rich indestructible cell walls forming diatomaceous earth.']),
      t('fungi-viruses', 'Kingdom Fungi, Viruses, Viroids & Lichens', 'Chitinous heterotrophic fungi and acellular infectious agents.', ['Fungal classes: Phycomycetes, Ascomycetes, Basidiomycetes, Deuteromycetes (imperfect fungi).', 'Lichens are dual organisms (phycobiont + mycobiont) and serve as SO₂ pollution indicators.']),
    ],
    source: ncert,
  },
  {
    id: 'ch-03-plant-kingdom', unitId: 'unit-1', classLevel: 11, number: 3, title: 'Plant Kingdom', status: 'official',
    overview: 'Classification and life cycles of Algae, Bryophytes, Pteridophytes, and Gymnosperms.',
    objectives: ['Compare Chlorophyceae, Phaeophyceae, and Rhodophyceae pigments and stored food', 'Differentiate dominant gametophyte vs sporophyte phases'],
    highYield: ['Chlorophyceae store starch; Phaeophyceae store laminarin/mannitol; Rhodophyceae store floridean starch.', 'Bryophytes are amphibians of the plant kingdom with a dominant haploid gametophyte.'],
    misconceptions: ['Selaginella and Salvinia are heterosporous pteridophytes—a precursor to seed habit, though they do not form true seeds.'],
    keyTerms: [{ term: 'Prothallus', definition: 'Small, inconspicuous, free-living multicellular photosynthetic gametophyte of pteridophytes.' }, { term: 'Double fertilization', definition: 'Unique to angiosperms (covered in Class 12 Ch. 20).' }],
    topics: [
      t('algae-bryo', 'Algae & Bryophytes', 'Thalloid aquatic algae and non-vascular land pioneers.', ['Rhodophyceae possess r-phycoerythrin and completely lack flagellated stages.', 'Sphagnum (peat moss) provides peat used as fuel and packing material.']),
      t('pterido-gymno', 'Pteridophytes & Gymnosperms', 'First vascular terrestrial plants and naked-seeded plants.', ['Gymnosperms have naked ovules (no ovary wall) and needle-like leaves adapted to conserve water.']),
    ],
    source: ncert,
  },
  {
    id: 'ch-04-animal-kingdom', unitId: 'unit-1', classLevel: 11, number: 4, title: 'Animal Kingdom', status: 'official',
    overview: 'Basis of classification (symmetry, germ layers, coelom, segmentation, notochord) across non-chordates and chordates.',
    objectives: ['Classify phyla from Porifera to Chordata using key diagnostic features', 'Distinguish pseudocoelomates, acoelomates, and true coelomates'],
    highYield: ['Aschelminthes are pseudocoelomates; Platyhelminthes are acoelomates; Annelida through Chordata are eucoelomates.', 'Echinodermata show radial symmetry as adults but bilateral symmetry as larvae.'],
    misconceptions: ['Cyclostomes (Petromyzon, Myxine) lack jaws and paired fins; cartilaginous fishes (Chondrichthyes) lack an operculum and air bladder.'],
    keyTerms: [{ term: 'Cnidoblast', definition: 'Stinging cell containing a nematocyst unique to phylum Cnidaria.' }, { term: 'Notochord', definition: 'Mesodermally derived rod-like dorsal supporting structure in chordates.' }],
    topics: [
      t('non-chordates', 'Non-Chordate Phyla (Porifera to Hemichordata)', 'Diagnostic traits from cellular sponges to marine hemichordates.', ['Porifera: choanocytes and water canal system; Echinodermata: water vascular system.']),
      t('chordates', 'Phylum Chordata & Vertebrate Classes', 'Urochordata, Cephalochordata, and Vertebrata.', ['Mammals possess mammary glands, hair, pinnae, and mostly viviparous reproduction.']),
    ],
    source: ncert,
  },

  // UNIT 2 — Class 11
  {
    id: 'ch-05-morphology-plants', unitId: 'unit-2', classLevel: 11, number: 5, title: 'Morphology of Flowering Plants', status: 'official',
    overview: 'External morphology of root, stem, leaf, inflorescence, flower, fruit, seed, and NMC-prescribed plant families.',
    objectives: ['Identify placentation, aestivation, and floral symmetry types', 'Compare Malvaceae, Cruciferae, Leguminosae, Compositae, and Gramineae'],
    highYield: ['Placentation: marginal (pea), axile (china rose, tomato, lemon), parietal (mustard, Argemone), free central (Dianthus, Primrose), basal (sunflower, marigold).', 'Vexillary aestivation is characteristic of Papilionaceae (Fabaceae/Leguminosae).'],
    misconceptions: ['Potato tuber is a modified underground stem (has eyes/nodes), whereas sweet potato is a modified adventitious root.'],
    keyTerms: [{ term: 'Actinomorphic', definition: 'Radial floral symmetry (e.g., mustard, Datura, chilli).' }, { term: 'Coleoptile & Coleorhiza', definition: 'Protective sheaths enclosing the plumule and radicle in monocot seeds.' }],
    topics: [
      t('vegetative-morphology', 'Root, Stem & Leaf Modifications', 'Tap, fibrous, and adventitious roots; phyllotaxy and venation.', ['Whorled phyllotaxy: Alstonia; opposite: Calotropis, guava; alternate: china rose, mustard.']),
      t('floral-families', 'Flower, Fruit, Seed & NMC Plant Families', 'Floral formula interpretation across Malvaceae, Cruciferae, Leguminosae, Compositae, Gramineae.', ['Epipetalous stamens in Solanaceae/Compositae; monadelphous in Malvaceae; diadelphous in Fabaceae.']),
    ],
    source: ncert,
  },
  {
    id: 'ch-06-anatomy-plants', unitId: 'unit-2', classLevel: 11, number: 6, title: 'Anatomy of Flowering Plants', status: 'official',
    overview: 'Tissue systems (epidermal, ground, vascular) and internal anatomy of dicot and monocot roots, stems, and leaves.',
    objectives: ['Contrast radial, conjoint collateral, open, and closed vascular bundles', 'Identify stomata, trichomes, bulliform cells, and Casparian strips'],
    highYield: ['Casparian strips of suberin occur in endodermal cells of roots.', 'Monocot stems have scattered, conjoint, closed vascular bundles without secondary growth.'],
    misconceptions: ['Bulliform cells in monocot (grass) upper epidermis curl leaves inward during water stress—not present in dicot leaves.'],
    keyTerms: [{ term: 'Stomata', definition: 'Epidermal pores flanked by bean-shaped (dicot) or dumbbell-shaped (grass) guard cells.' }, { term: 'Endarch vs Exarch', definition: 'Protoxylem toward center (stem) vs toward periphery (root).' }],
    topics: [
      t('plant-tissues', 'Epidermal, Ground & Vascular Tissue Systems', 'Structural organization of stomata, parenchyma, collenchyma, sclerenchyma, xylem, and phloem.', ['Open vascular bundles contain cambium between xylem and phloem (dicot stems).']),
      t('dicot-monocot-anatomy', 'Internal Anatomy of Root, Stem & Leaf', 'Dorsiventral (dicot) vs isobilateral (monocot) leaves and root/stem TS.', ['Dorsiventral leaves have differentiated palisade and spongy mesophyll.']),
    ],
    source: ncert,
  },
  {
    id: 'ch-07-animal-tissues-frog', unitId: 'unit-2', classLevel: 11, number: 7, title: 'Structural Organisation in Animals', status: 'official',
    overview: 'Animal tissues (epithelial, connective, muscular, neural) and morphology/anatomy of Frog (Rana tigrina).',
    objectives: ['Classify epithelial and connective tissues by structure and location', 'Describe frog digestive, circulatory (3-chambered heart), respiratory, and reproductive systems'],
    highYield: ['Cell junctions: tight (stop leakage), adhering (cement neighbors), gap (rapid ion/molecule communication).', 'Frog has a 3-chambered heart (2 atria, 1 ventricle), hepatic & renal portal systems, and nucleated RBCs.'],
    misconceptions: ['Cockroach is excluded in updated NCERT rationalized textbooks; Frog (Rana tigrina) is the primary NCERT vertebrate model.'],
    keyTerms: [{ term: 'Cloaca', definition: 'Common chamber in frogs receiving fecal matter, urine, and gametes.' }, { term: 'Intercalated discs', definition: 'Communication junctions enabling cardiac muscle cells to contract as a unit.' }],
    topics: [
      t('epithelial-connective', 'Epithelial & Connective Tissues', 'Simple/compound epithelia, loose/dense connective tissue, bone, cartilage, and blood.', ['Squamous epithelium lines alveoli and blood vessels for diffusion; cuboidal lines PCT/ducts.'], { labTopicId: 'epithelium' }),
      t('muscle-neural-tissues', 'Muscular & Neural Tissues', 'Skeletal (striated), smooth, and cardiac muscles alongside neurons.', ['Cardiac muscle is involuntary, branched, uninucleate, and striated.'], { labTopicId: 'muscle' }),
      t('frog-anatomy', 'Frog Morphology & Organ Systems', 'Cutaneous/buccopharyngeal/pulmonary respiration, 3-chambered heart, and urogenital system.', ['Adult frogs respire through skin in water and lungs + skin + buccal cavity on land.']),
    ],
    source: ncert,
  },

  // UNIT 3 — Class 11
  {
    id: 'ch-08-cell-unit-life', unitId: 'unit-3', classLevel: 11, number: 8, title: 'Cell: The Unit of Life', status: 'official',
    overview: 'Prokaryotic vs eukaryotic cells, fluid mosaic membrane model, endomembrane system, semi-autonomous organelles, cytoskeleton, and nucleus.',
    objectives: ['Describe the Singer & Nicolson fluid mosaic model', 'Identify organelles belonging to the endomembrane system vs semi-autonomous organelles'],
    highYield: ['Endomembrane system = ER + Golgi apparatus + Lysosomes + Vacuoles (mitochondria, chloroplasts, peroxisomes are excluded).', 'Prokaryotes have 70S ribosomes (50S + 30S); eukaryotes have 80S cytoplasmic ribosomes and 70S inside mitochondria/chloroplasts.'],
    misconceptions: ['Mesosomes are plasma membrane infoldings in prokaryotes for cell wall formation, DNA replication, and respiration—NOT membrane-bound organelles.'],
    keyTerms: [{ term: 'Plasmodesmata', definition: 'Cytoplasmic channels connecting adjacent plant cells across cell walls.' }, { term: 'Kinetochore', definition: 'Disc-shaped protein structure at the centromere where spindle fibers attach.' }],
    topics: [
      t('prokaryotic-eukaryotic', 'Prokaryotic & Eukaryotic Cell Architecture', 'Cell envelope, plasmids, plasma membrane, and compartmentalization.', ['Fluid mosaic model explains quasi-fluid nature of lipids enabling lateral protein movement.']),
      t('organelles-nucleus', 'Endomembrane System, Mitochondria, Plastids & Nucleus', 'Structure and division of labor across eukaryotic organelles.', ['Golgi apparatus is the primary site of glycoprotein and glycolipid synthesis.']),
    ],
    source: ncert,
  },
  {
    id: 'ch-09-biomolecules', unitId: 'unit-3', classLevel: 11, number: 9, title: 'Biomolecules', status: 'official',
    overview: 'Amino acids, proteins, polysaccharides, nucleic acids, primary/secondary metabolites, and enzyme kinetics & classification.',
    objectives: ['Distinguish primary vs secondary metabolites and peptide/glycosidic/phosphodiester bonds', 'Classify enzymes into 6 IUBMB classes and explain competitive inhibition'],
    highYield: ['RuBisCO is the most abundant protein in the whole biosphere; collagen is the most abundant protein in the animal world.', 'Competitive inhibitor (e.g., malonate inhibiting succinate dehydrogenase) increases Km without changing Vmax.'],
    misconceptions: ['Lipids (MW < 800 Da) appear in the acid-insoluble macromolecular fraction ONLY because membrane vesicles are not water-soluble, not because they are polymers.'],
    keyTerms: [{ term: 'Zwitterion', definition: 'Dipolar amino acid ion carrying both positive and negative charges at isoelectric pH.' }, { term: 'Holoenzyme', definition: 'Catalytically active enzyme consisting of apoenzyme (protein) + cofactor.' }],
    topics: [
      t('macromolecules', 'Proteins, Polysaccharides, Lipids & Nucleic Acids', 'Monomers, linkage bonds, and structural levels (1°, 2°, 3°, 4°).', ['Quaternary structure is shown by adult human hemoglobin (2 alpha + 2 beta subunits).']),
      t('enzymes-kinetics', 'Enzymes: Classification & Inhibition', 'Oxidoreductases, transferases, hydrolases, lyases, isomerases, ligases.', ['Enzymes lower activation energy of the transition state without altering equilibrium.']),
    ],
    source: ncert,
  },
  {
    id: 'ch-10-cell-cycle-division', unitId: 'unit-3', classLevel: 11, number: 10, title: 'Cell Cycle and Cell Division', status: 'official',
    overview: 'Interphase (G1, S, G2, G0), equational division (Mitosis), and reductional division (Meiosis I & II).',
    objectives: ['Track chromosome number (2n) vs DNA content (2C/4C) through G1, S, G2, M', 'Order the 5 substages of Prophase I (Leptotene → Diakinesis)'],
    highYield: ['During S phase, DNA content doubles (2C → 4C) while chromosome number remains constant (2n).', 'Pachytene: crossing over mediated by recombinase; Diplotene: chiasmata visible as synaptonemal complex dissolves.'],
    misconceptions: ['Centromeres split during Anaphase of Mitosis and Anaphase II of Meiosis—NOT during Anaphase I (where homologous chromosomes separate).'],
    keyTerms: [{ term: 'Synapsis', definition: 'Pairing of homologous chromosomes during Zygotene of Prophase I.' }, { term: 'Quiescent stage (G0)', definition: 'Metabolically active non-dividing state entered by cells such as adult cardiomyocytes.' }],
    topics: [
      t('interphase-mitosis', 'Interphase & Mitosis', 'DNA replication in S phase followed by Karyokinesis and Cytokinesis.', ['Plant cytokinesis occurs centrifugally via cell plate; animal cytokinesis occurs centripetally via cleavage furrow.']),
      t('meiosis-stages', 'Meiosis I & Meiosis II', 'Prophase I substages, recombination, reductional separation, and genetic variation.', ['Leptotene → Zygotene → Pachytene → Diplotene → Diakinesis (L-Z-P-D-D).']),
    ],
    source: ncert,
  },

  // UNIT 4 — Class 11 (Removed: Transport in Plants, Mineral Nutrition)
  {
    id: 'ch-r1-transport-plants', unitId: 'unit-4', classLevel: 11, number: 0, title: 'Transport in Plants', status: 'removed',
    overview: 'Excluded from current NMC/NTA NEET-UG syllabus; retained in catalog only for reference clarity.',
    objectives: ['Know that this chapter is excluded from current NEET-UG testing'],
    highYield: ['Excluded from current NMC/NTA NEET-UG syllabus.'], misconceptions: [], keyTerms: [],
    topics: [], source: ncert,
  },
  {
    id: 'ch-r2-mineral-nutrition', unitId: 'unit-4', classLevel: 11, number: 0, title: 'Mineral Nutrition', status: 'removed',
    overview: 'Excluded from current NMC/NTA NEET-UG syllabus.',
    objectives: ['Know that this chapter is excluded from current NEET-UG testing'],
    highYield: ['Excluded from current NMC/NTA NEET-UG syllabus.'], misconceptions: [], keyTerms: [],
    topics: [], source: ncert,
  },
  {
    id: 'ch-11-photosynthesis', unitId: 'unit-4', classLevel: 11, number: 11, title: 'Photosynthesis in Higher Plants', status: 'official',
    overview: 'Chloroplast structure, photosynthetic pigments, light reactions (PS II, PS I, photophosphorylation), Calvin (C3) cycle, Hatch-Slack (C4) pathway, and photorespiration.',
    objectives: ['Trace non-cyclic vs cyclic electron flow and chemiosmotic ATP synthesis', 'Contrast C3 and C4 plants (Kranz anatomy and photorespiration)'],
    highYield: ['Splitting of water occurs on the inner side of the thylakoid membrane (PS II).', 'C4 plants (maize, sugarcane, sorghum) lack photorespiration due to Kranz anatomy and PEPcase in mesophyll cells.'],
    misconceptions: ['Cyclic photophosphorylation involves ONLY PS I and produces ATP only—neither NADPH nor O₂ is evolved.'],
    keyTerms: [{ term: 'Kranz anatomy', definition: 'Wreath-like bundle sheath cells around vascular bundles in C4 leaves.' }, { term: 'RuBisCO', definition: 'RuBP carboxylase-oxygenase; dual affinity for CO₂ and O₂.' }],
    topics: [
      t('light-reactions', 'Chloroplast Pigments & Light Reactions', 'Z-scheme, photolysis of water, and chemiosmotic proton gradient.', ['Proton gradient builds inside the thylakoid lumen; ATP synthase F1 protrudes into stroma.']),
      t('calvin-c4', 'Calvin Cycle (C3), C4 Pathway & Photorespiration', 'Carboxylation, reduction, regeneration, and C4 CO₂ concentration.', ['Fixing 1 glucose via C3 cycle requires 6 turns: 18 ATP and 12 NADPH.']),
    ],
    source: ncert,
  },
  {
    id: 'ch-12-respiration-plants', unitId: 'unit-4', classLevel: 11, number: 12, title: 'Respiration in Plants', status: 'official',
    overview: 'Glycolysis, fermentation, pyruvate oxidation, TCA (Krebs) cycle, mitochondrial ETS, oxidative phosphorylation, and respiratory quotient (RQ).',
    objectives: ['Balance inputs and outputs of Glycolysis and Krebs cycle', 'Calculate RQ values for carbohydrates, fats, and proteins'],
    highYield: ['Glycolysis (EMP pathway) occurs in the cytoplasm of all living organisms and requires no O₂.', 'O₂ acts as the final hydrogen acceptor at Complex IV (cytochrome c oxidase) in the inner mitochondrial membrane.'],
    misconceptions: ['Substrate-level phosphorylation occurs directly in Glycolysis and the Krebs cycle (succinyl-CoA → succinate), independent of ETS.'],
    keyTerms: [{ term: 'Amphibolic pathway', definition: 'Respiratory pathway serving both catabolism and anabolism.' }, { term: 'Respiratory Quotient', definition: 'Ratio of volume of CO₂ evolved to volume of O₂ consumed (RQ = 1 for carbs, ~0.7 for fats).' }],
    topics: [
      t('glycolysis-krebs', 'Glycolysis, Fermentation & Krebs Cycle', 'Glucose → Pyruvate → Acetyl-CoA → CO₂ + NADH + FADH₂.', ['Net gain in glycolysis per glucose: 2 ATP + 2 NADH.']),
      t('ets-rq', 'Mitochondrial ETS, ATP Synthase & RQ', 'Complexes I–V, chemiosmosis, and amphibolic intermediates.', ['Complex V (ATP synthase) couples proton return from intermembrane space to matrix with ATP synthesis.']),
    ],
    source: ncert,
  },
  {
    id: 'ch-13-plant-growth', unitId: 'unit-4', classLevel: 11, number: 13, title: 'Plant Growth and Development', status: 'official',
    overview: 'Arithmetic vs geometric growth curves, differentiation/dedifferentiation/redifferentiation, plasticity, and the five Plant Growth Regulators (PGRs).',
    objectives: ['Distinguish roles of Auxin, Gibberellins, Cytokinins, Ethylene, and Abscisic acid', 'Define vernalization and photoperiodism concepts'],
    highYield: ['Auxin promotes apical dominance and rooting; Cytokinin delays senescence and promotes lateral bud growth.', 'Abscisic acid (ABA) is the stress hormone inducing stomatal closure and seed dormancy; Ethylene promotes fruit ripening and triple response.'],
    misconceptions: ['Ethylene is a gaseous PGR acting mostly as a growth inhibitor, though it promotes rapid internode elongation in deep-water rice and sprouting in potato.'],
    keyTerms: [{ term: 'Plasticity', definition: 'Ability of plants to form different structures in response to environment or life phase (heterophylly).' }, { term: 'Bolting', definition: 'Internode elongation just prior to flowering induced by gibberellins in rosette plants.' }],
    topics: [
      t('growth-curves', 'Growth Phases & Differentiation', 'Meristematic, elongation, maturation phases and dedifferentiation.', ['Arithmetic growth is linear (Lt = L0 + rt); geometric growth follows a sigmoid curve.']),
      t('plant-hormones', 'Plant Growth Regulators (PGRs)', 'Physiological effects and agricultural applications of all 5 PGRs.', ['Gibberellins increase sugarcane stem length and grape stalk length; 2,4-D acts as a selective dicot weedicide.']),
    ],
    source: ncert,
  },

  // UNIT 5 — Class 11 (Removed: Digestion & Absorption)
  {
    id: 'ch-r3-digestion', unitId: 'unit-5', classLevel: 11, number: 0, title: 'Digestion and Absorption', status: 'removed',
    overview: 'Excluded from current NMC/NTA NEET-UG syllabus. 3D digestive organs remain available in Explore as supplementary anatomy.',
    objectives: ['Explore digestive organs in the supplementary 3D Atlas if needed'],
    highYield: ['Excluded from current NMC/NTA NEET-UG syllabus.'], misconceptions: [], keyTerms: [],
    topics: [
      t('supp-gi', 'Supplementary Digestive Anatomy (Explore 3D)', 'Stomach, intestines, liver, gallbladder, and pancreas 3D models.', ['Retained for general anatomy reference outside NEET-UG exam scope.'], { labTopicId: 'upper-gut', atlasId: 'stomach' }),
    ],
    source: openstax + '23-introduction',
  },
  {
    id: 'ch-14-breathing-gases', unitId: 'unit-5', classLevel: 11, number: 14, title: 'Breathing and Exchange of Gases', status: 'official',
    overview: 'Human respiratory tract, breathing mechanism, respiratory volumes & capacities, O₂/CO₂ transport, regulation, and disorders.',
    objectives: ['Explore lungs, trachea, alveoli, and diaphragm in 3D', 'Interpret the sigmoidal oxygen-hemoglobin dissociation curve and respiratory volumes'],
    highYield: ['Quiet inspiration is active (diaphragm contraction + external intercostals); quiet expiration is passive elastic recoil.', '70% of CO₂ is transported as bicarbonate (HCO₃⁻) via carbonic anhydrase inside RBCs.'],
    misconceptions: ['A shift of the O₂ dissociation curve to the RIGHT (high pCO₂, high H⁺, high temp) favors O₂ dissociation at tissues (Bohr effect)—not binding!'],
    keyTerms: [{ term: 'Vital Capacity (VC)', definition: 'TV + IRV + ERV — maximum air breathed out after forced inspiration.' }, { term: 'Pneumotaxic center', definition: 'Pons center that moderates the medullary respiratory rhythm center.' }],
    topics: [
      t('respiratory-anatomy', 'Human Respiratory Tract & Alveolus', 'Conducting zone (nostrils to terminal bronchioles) and respiratory membrane.', ['Alveolar diffusion membrane has 3 thin layers (<1 mm total): squamous epithelium, basement substance, capillary endothelium.'], { labTopicId: 'lung-detail', atlasId: 'lung-left' }),
      t('breathing-mechanics', 'Mechanism of Breathing & Gas Exchange', 'Pressure-volume mechanics, diaphragm excursion, and partial-pressure gradients.', ['Intrapulmonary pressure drops below atmospheric pressure during inspiration.'], { labTopicId: 'breathing', atlasId: 'diaphragm' }),
      t('alveolus-gas-transport', 'Alveolar Gas Exchange & O₂/CO₂ Transport', 'Respiratory membrane diffusion and hemoglobin binding.', ['Each hemoglobin molecule binds up to 4 O₂ molecules reversibly.'], { labTopicId: 'alveolus-exchange' }),
    ],
    source: openstax + '22-1-organs-and-structures-of-the-respiratory-system',
  },
  {
    id: 'ch-15-body-fluids-circulation', unitId: 'unit-5', classLevel: 11, number: 15, title: 'Body Fluids and Circulation', status: 'official',
    overview: 'Blood & lymph composition, ABO/Rh grouping, coagulation, heart anatomy, conduction system, cardiac cycle, ECG, double circulation, and disorders.',
    objectives: ['Explore all 4 heart chambers, 4 valves, papillary muscles, and coronary vessels in 3D', 'Relate P-QRS-T ECG waves to atrial/ventricular depolarization and repolarization'],
    highYield: ['Heart sounds: Lub (1st, closure of AV valves at ventricular systole); Dub (2nd, closure of semilunar valves).', 'Cardiac output = Stroke volume (~70 mL) × Heart rate (~72 bpm) ≈ 5,040 mL/min.'],
    misconceptions: ['Pulmonary arteries carry DEOXYGENATED blood from right ventricle to lungs; pulmonary veins carry OXYGENATED blood to left atrium.'],
    keyTerms: [{ term: 'SA Node', definition: 'Natural pacemaker in the upper right atrium generating ~70–75 impulses/min.' }, { term: 'Hepatic portal system', definition: 'Vein carrying nutrient-rich blood from intestine to liver before systemic return.' }],
    topics: [
      t('heart-structure-3d', 'Human Heart Chambers, Valves & Great Vessels', 'Interactive 17-segment 3D heart and open-chamber view.', ['Left ventricular myocardium is ~3× thicker than right to pump through systemic circulation.'], { labTopicId: 'cardiac', atlasId: 'heart' }),
      t('blood-coagulation', 'Blood Cells, Coagulation & Lymph', 'RBCs, WBCs, platelets, fibrin clot formation, and ABO/Rh compatibility.', ['Thrombin converts soluble fibrinogen into insoluble fibrin threads in the presence of Ca²⁺.'], { labTopicId: 'clot' }),
      t('portal-coronary', 'Double Circulation, Hepatic Portal & Coronary Pathways', 'Systemic, pulmonary, coronary, and hepatic portal circuits.', ['Atherosclerosis narrows coronary arteries, causing angina or heart failure.'], { labTopicId: 'portal-detail', atlasId: 'aorta' }),
    ],
    source: openstax + '19-1-heart-anatomy',
  },
  {
    id: 'ch-16-excretory-products', unitId: 'unit-5', classLevel: 11, number: 16, title: 'Excretory Products and their Elimination', status: 'official',
    overview: 'Nitrogenous wastes, gross kidney anatomy, nephron structure, urine formation (GFR, reabsorption, secretion), countercurrent mechanism, and RAAS/ADH regulation.',
    objectives: ['Identify gross kidney layers and all nephron subparts in 3D', 'Trace filtration, selective reabsorption, and secretion along PCT, Loop of Henle, DCT, and collecting duct'],
    highYield: ['70–80% of electrolytes and water are reabsorbed in the PCT; descending limb is permeable to water, ascending limb is impermeable to water.', 'Normal GFR ≈ 125 mL/min (180 L/day); ~99% of filtrate is reabsorbed.'],
    misconceptions: ['Vasa recta runs parallel to Henle’s loop ONLY in juxtamedullary nephrons (~15%), which drive urine concentration—cortical nephrons lack well-developed vasa recta.'],
    keyTerms: [{ term: 'Podocytes', definition: 'Visceral Bowman’s capsule epithelial cells forming filtration slits.' }, { term: 'JGA', definition: 'Juxtaglomerular apparatus releasing renin when GFR/blood pressure falls.' }],
    topics: [
      t('kidney-gross-3d', 'Gross Anatomy of Kidney & Urinary Tract', 'Capsule, cortex, medullary pyramids, renal columns, calyces, pelvis, ureter, bladder.', ['Medullary pyramids drain via renal papillae into minor and major calyces.'], { labTopicId: 'kidney-detail', atlasId: 'kidney-left' }),
      t('nephron-structure-3d', 'Nephron & Urine Formation', 'Glomerulus, Bowman’s capsule, PCT, Loop of Henle, DCT, and collecting duct.', ['Countercurrent multiplier (Henle’s loop) + exchanger (vasa recta) maintain medullary osmolarity up to 1200 mOsmol/L.'], { labTopicId: 'nephron-detail' }),
      t('nephron-physiology', 'Filtration, Reabsorption & Secretion Playback', 'Step-by-step urine formation dynamics.', ['ANF from heart atria causes vasodilation and opposes the RAAS pathway.'], { labTopicId: 'nephron' }),
    ],
    source: openstax + '25-4-microscopic-anatomy-of-the-kidney',
  },
  {
    id: 'ch-17-locomotion-movement', unitId: 'unit-5', classLevel: 11, number: 17, title: 'Locomotion and Movement', status: 'official',
    overview: 'Muscle types, sarcomere ultrastructure, sliding filament mechanism, human axial & appendicular skeleton (206 bones), joints, and disorders.',
    objectives: ['Inspect sarcomere bands (A, I, H, Z, M) and long-bone/skull anatomy in 3D', 'Explain Ca²⁺-troponin interaction and actin-myosin cross-bridge cycling'],
    highYield: ['During contraction, I-band and H-zone shorten while A-band length remains unchanged.', '206 bones = 80 axial + 126 appendicular; 12 pairs of ribs (7 true, 3 false/vertebrochondral, 2 floating).'],
    misconceptions: ['Actin filaments do NOT shorten during contraction—thin filaments slide over thick myosin filaments, pulling Z-lines closer.'],
    keyTerms: [{ term: 'Sarcomere', definition: 'Functional unit of contraction between two successive Z-lines.' }, { term: 'Synovial joint', definition: 'Freely movable joint featuring a fluid-filled synovial cavity (e.g., ball-and-socket, hinge).' }],
    topics: [
      t('sarcomere-3d', 'Sarcomere & Sliding Filament Theory', 'Actin, myosin, Z-lines, M-line, A-band, I-band, and H-zone.', ['ATP hydrolysis provides energy for myosin head cocking; fresh ATP binding detaches cross-bridges.'], { labTopicId: 'sarcomere-detail' }),
      t('skeletal-muscle-3d', 'Skeletal System, Long Bones & Joints', 'Axial/appendicular skeleton, femur cross-section, and hinge joints.', ['Osteoporosis involves decreased bone mass and increased fracture risk, often linked to low estrogen.'], { labTopicId: 'long-bone', atlasId: 'femur-left' }),
    ],
    source: openstax + '10-2-skeletal-muscle',
  },
  {
    id: 'ch-18-neural-control', unitId: 'unit-5', classLevel: 11, number: 18, title: 'Neural Control and Coordination', status: 'official',
    overview: 'Neuron structure, resting & action potential generation/conduction, chemical/electrical synapses, CNS (brain & spinal cord), and rationalized sensory overview.',
    objectives: ['Trace depolarization (Na⁺ influx) and repolarization (K⁺ efflux)', 'Explore brain regions (cerebrum, limbic system, thalamus, hypothalamus, brainstem, cerebellum) in 3D'],
    highYield: ['At resting potential (~ -70 mV), Na⁺/K⁺ pump actively transports 3 Na⁺ out for 2 K⁺ into the axon.', 'Hypothalamus controls body temperature, urge for eating/drinking, and neurosecretory hormones.'],
    misconceptions: ['White matter appears white because of myelinated axons; gray matter contains neuronal cell bodies (outer in cerebrum, inner H-shape in spinal cord).'],
    keyTerms: [{ term: 'Nodes of Ranvier', definition: 'Gaps between adjacent myelin sheaths enabling rapid saltatory conduction.' }, { term: 'Corpus callosum', definition: 'Large nerve tract connecting left and right cerebral hemispheres.' }],
    topics: [
      t('neuron-impulse-3d', 'Neuron & Action Potential Conduction', 'Dendrites, soma, axon, myelin sheath, and impulse propagation.', ['Chemical synapses use neurotransmitters across a synaptic cleft; electrical synapses allow direct current flow.'], { labTopicId: 'neuron', atlasId: 'brain' }),
      t('synapse-3d', 'Chemical Synapse & Reflex Arc', 'Presynaptic vesicles, receptors, and spinal reflex pathway.', ['Neurotransmitters bind ligand-gated channels on the postsynaptic membrane to generate EPSP or IPSP.'], { labTopicId: 'synapse-detail' }),
      t('brain-cord-3d', 'Human Brain & Spinal Cord', 'Cerebrum, thalamus, hypothalamus, midbrain, pons, medulla, cerebellum, spinal cord.', ['Cerebellum integrates balance and precision of voluntary movements.'], { labTopicId: 'brain-detail', atlasId: 'spinal-cord' }),
    ],
    source: openstax + '13-2-the-central-nervous-system',
  },
  {
    id: 'ch-19-chemical-coordination', unitId: 'unit-5', classLevel: 11, number: 19, title: 'Chemical Coordination and Integration', status: 'official',
    overview: 'Endocrine glands (hypothalamus, pituitary, pineal, thyroid, parathyroid, thymus, adrenal, pancreas, gonads) and hormone action mechanisms.',
    objectives: ['Map endocrine hormones to target organs and deficiency/excess disorders', 'Contrast membrane-receptor (second messenger) vs intracellular-receptor hormone signaling'],
    highYield: ['Posterior pituitary does NOT synthesize oxytocin/vasopressin—it stores and releases hormones made by hypothalamic nuclei.', 'Peptide/catecholamine hormones bind membrane receptors via second messengers (cAMP, IP₃, Ca²⁺); steroid/thyroid hormones regulate gene expression intracellularly.'],
    misconceptions: ['Diabetes insipidus (ADH deficiency causing dilute polyuria) is distinct from Diabetes mellitus (insulin deficiency/resistance causing glycosuria).'],
    keyTerms: [{ term: 'Islets of Langerhans', definition: 'Endocrine pancreatic clusters: alpha cells (glucagon), beta cells (insulin).' }, { term: 'Cretinism', definition: 'Stunted physical and mental growth caused by hypothyroidism during pregnancy.' }],
    topics: [
      t('pituitary-thyroid-3d', 'Hypothalamus, Pituitary & Thyroid/Parathyroids', 'Master neuroendocrine axis and metabolic/calcium regulation.', ['PTH raises blood Ca²⁺ (hypercalcemic); thyrocalcitonin (TCT) lowers blood Ca²⁺.'], { labTopicId: 'pituitary-detail', atlasId: 'pituitary-gland' }),
      t('adrenal-pancreas-3d', 'Adrenal Gland & Pancreatic Islets', 'Cortical zones (mineralocorticoids, glucocorticoids, sex corticoids), medulla, and islets.', ['Adrenal cortex zones outside-in (GFR): Glomerulosa, Fasciculata, Reticularis.'], { labTopicId: 'adrenal-detail', atlasId: 'adrenal-gland-left' }),
    ],
    source: openstax + '17-introduction',
  },

  // UNIT 6 — Class 12 (Removed: Reproduction in Organisms)
  {
    id: 'ch-r4-reproduction-organisms', unitId: 'unit-6', classLevel: 12, number: 0, title: 'Reproduction in Organisms', status: 'removed',
    overview: 'Excluded as a standalone chapter from current NMC/NTA NEET-UG syllabus.',
    objectives: ['Know that this chapter is excluded from current NEET-UG testing'],
    highYield: ['Excluded from current NMC/NTA NEET-UG syllabus.'], misconceptions: [], keyTerms: [],
    topics: [], source: ncert,
  },
  {
    id: 'ch-20-flowering-plant-repro', unitId: 'unit-6', classLevel: 12, number: 20, title: 'Sexual Reproduction in Flowering Plants', status: 'official',
    overview: 'Microsporogenesis, megasporogenesis, pollination, outbreeding devices, double fertilization, endosperm/embryo development, apomixis, and polyembryony.',
    objectives: ['Trace the 7-celled, 8-nucleate embryo sac structure', 'Explain syngamy + triple fusion (double fertilization)'],
    highYield: ['Pollen grain exine is made of sporopollenin, the most resistant organic material known.', 'Double fertilization: 1 male gamete + egg → zygote (2n); 2nd male gamete + 2 polar nuclei → PEN (3n).'],
    misconceptions: ['A typical Polygonum-type mature angiosperm embryo sac has 8 nuclei but only 7 cells (the large central cell has 2 polar nuclei).'],
    keyTerms: [{ term: 'Tapetum', definition: 'Innermost anther wall layer that nourishes developing pollen grains.' }, { term: 'Apomixis', definition: 'Seed formation without fertilization, mimicking sexual reproduction (e.g., Asteraceae, grasses).' }],
    topics: [
      t('anther-ovule', 'Pre-Fertilization: Anther, Pollen & Embryo Sac', 'Microsporangium layers, pollen viability, and anatropous ovule.', ['Filiform apparatus in synergids guides the pollen tube into the embryo sac.']),
      t('double-fertilization', 'Pollination, Double Fertilization & Seed', 'Syngamy, triple fusion, albuminous vs non-albuminous seeds.', ['Perisperm is persistent residual nucellus seen in black pepper and beet.']),
    ],
    source: ncert,
  },
  {
    id: 'ch-21-human-reproduction', unitId: 'unit-6', classLevel: 12, number: 21, title: 'Human Reproduction', status: 'official',
    overview: 'Male & female reproductive systems, spermatogenesis, oogenesis, menstrual cycle, fertilization, cleavage, blastocyst implantation, placenta, parturition, and lactation.',
    objectives: ['Explore seminiferous tubules, ovarian follicles, and blastocyst implantation in 3D', 'Correlate LH/FSH surge and estrogen/progesterone curves across the menstrual cycle'],
    highYield: ['LH surge around day 14 ruptures the Graafian follicle to trigger ovulation; corpus luteum secretes progesterone to maintain endometrium.', 'Human placenta secretes hCG, hPL, estrogens, and progestogens.'],
    misconceptions: ['Second meiotic division of the secondary oocyte completes ONLY after sperm entry (fertilization), NOT prior to ovulation!'],
    keyTerms: [{ term: 'Acrosome', definition: 'Cap-like anterior sperm head structure filled with hydrolytic enzymes (hyaluronidase).' }, { term: 'Trophoblast', definition: 'Outer blastocyst layer attaching to endometrium and forming chorionic villi.' }],
    topics: [
      t('male-repro-3d', 'Male Reproductive System & Seminiferous Tubule', 'Testes, accessory ducts/glands, Sertoli cells, Leydig cells, spermatogenesis.', ['LH acts on Leydig cells (testosterone); FSH acts on Sertoli cells (spermiogenesis factors).'], { labTopicId: 'seminiferous-detail', atlasId: 'testis-left' }),
      t('female-repro-3d', 'Female Reproductive System & Ovarian Follicles', 'Ovaries, fallopian tubes, uterus layers, folliculogenesis, and menstrual cycle.', ['Myometrium contracts strongly during parturition under oxytocin; endometrium undergoes cyclic changes.'], { labTopicId: 'ovary-follicle-detail', atlasId: 'uterus' }),
      t('blastocyst-implantation-3d', 'Fertilization, Blastocyst & Implantation', 'Zygote cleavage → morula → blastocyst embedding in endometrium.', ['Inner cell mass differentiates into ectoderm, mesoderm, and endoderm.'], { labTopicId: 'blastocyst-detail' }),
    ],
    source: openstax + '27-introduction',
  },
  {
    id: 'ch-22-reproductive-health', unitId: 'unit-6', classLevel: 12, number: 22, title: 'Reproductive Health', status: 'official',
    overview: 'Population stabilization, contraceptive methods (natural, barrier, IUDs, oral pills, surgical), MTP, STIs, and Assisted Reproductive Technologies (ART).',
    objectives: ['Classify IUDs (non-medicated, Cu-releasing, hormone-releasing) by mechanism', 'Distinguish GIFT, ZIFT, ICSI, and IVF-ET'],
    highYield: ['Copper ions released by CuT/Cu7/Multiload 375 suppress sperm motility and fertilizing capacity.', 'Saheli is a non-steroidal once-a-week oral contraceptive pill developed at CDRI Lucknow.'],
    misconceptions: ['ZIFT (Zygote Intra Fallopian Transfer) transfers embryos up to 8 blastomeres into the fallopian tube, whereas IUT transfers >8 blastomeres into the uterus.'],
    keyTerms: [{ term: 'Amniocentesis', definition: 'Prenatal chromosomal disorder screening via amniotic fluid (legally banned for sex determination).' }, { term: 'ICSI', definition: 'Intracytoplasmic sperm injection directly into an ovum in vitro.' }],
    topics: [
      t('contraception-art', 'Contraceptives, STIs & ART Procedures', 'Mechanism of barrier, IUD, hormonal, surgical contraception and infertility treatments.', ['Lactational amenorrhea is effective only up to ~6 months during intense breastfeeding.'], { labTopicId: 'ovarian-detail' }),
    ],
    source: ncert,
  },

  // UNIT 7 — Class 12
  {
    id: 'ch-23-inheritance-variation', unitId: 'unit-7', classLevel: 12, number: 23, title: 'Principles of Inheritance and Variation', status: 'official',
    overview: 'Mendelian laws, incomplete dominance, codominance, pleiotropy, polygenic inheritance, linkage, sex determination, pedigree analysis, and chromosomal/Mendelian disorders.',
    objectives: ['Solve monohybrid, dihybrid, and test-cross ratios', 'Diagnose autosomal vs X-linked dominant/recessive pedigrees and aneuploidies'],
    highYield: ['In incomplete dominance (snapdragon), F₂ phenotypic and genotypic ratios are both 1:2:1.', 'Down syndrome = trisomy 21; Klinefelter = 47, XXY; Turner = 45, XO.'],
    misconceptions: ['Tightly linked genes on the same chromosome show VERY LOW recombination (<50%), whereas independent assortment produces 50% recombinants.'],
    keyTerms: [{ term: 'Test cross', definition: 'Crossing an F₁ individual with its homozygous recessive parent to determine genotype.' }, { term: 'Pleiotropy', definition: 'A single gene exhibiting multiple phenotypic expressions (e.g., phenylketonuria).' }],
    topics: [
      t('mendel-extensions', 'Mendelian Laws & Non-Mendelian Inheritance', 'Codominance (ABO blood group), incomplete dominance, polygenic traits.', ['ABO blood group demonstrates multiple allelism (IA, IB, i) and codominance (IAIB).']),
      t('linkage-disorders', 'Linkage, Sex Determination & Genetic Disorders', 'Morgan’s Drosophila crosses, sickle-cell anemia, thalassemia, hemophilia.', ['Sickle-cell anemia is a point mutation (GAG → GUG) substituting valine for glutamic acid at position 6 of beta-globin.'], { labTopicId: 'sickle' }),
    ],
    source: ncert,
  },
  {
    id: 'ch-24-molecular-inheritance', unitId: 'unit-7', classLevel: 12, number: 24, title: 'Molecular Basis of Inheritance', status: 'official',
    overview: 'DNA double helix, nucleosome packaging, Hershey-Chase proof, semi-conservative replication, transcription, genetic code, translation, lac operon, HGP, and DNA fingerprinting.',
    objectives: ['Apply Chargaff’s rules and Meselson-Stahl semi-conservative proof', 'Contrast eukaryotic RNA polymerases (I, II, III) and lac operon induction'],
    highYield: ['DNA replication runs 5′ → 3′ continuously on the leading strand and discontinuously (Okazaki fragments) on the lagging strand.', 'Lac operon is negatively regulated by the i-gene repressor; allolactose acts as the inducer.'],
    misconceptions: ['Template strand (3′ → 5′) is transcribed into mRNA, whereas the coding strand (5′ → 3′) matches the mRNA sequence (with T instead of U).'],
    keyTerms: [{ term: 'Nucleosome', definition: 'Negatively charged DNA (~200 bp) wrapped around a positively charged histone octamer.' }, { term: 'VNTR', definition: 'Variable Number of Tandem Repeats (mini-satellite) used in DNA fingerprinting.' }],
    topics: [
      t('dna-replication', 'DNA Structure, Packaging & Replication', 'Double helix, nucleosomes, Griffith/Avery/Hershey-Chase, and replication fork.', ['Avery, MacLeod, and McCarty proved DNA is the transforming principle, confirmed by Hershey-Chase (³²P/³⁵S).']),
      t('transcription-translation', 'Transcription, Genetic Code, Translation & Lac Operon', 'Promoter-terminator, splicing, tRNA adapter, and operon regulation.', ['AUG has dual function: codes for methionine and acts as the initiator codon; UAA, UAG, UGA are stop codons.']),
    ],
    source: ncert,
  },
  {
    id: 'ch-25-evolution', unitId: 'unit-7', classLevel: 12, number: 25, title: 'Evolution', status: 'official',
    overview: 'Origin of life, Miller’s experiment, homologous vs analogous organs, adaptive radiation, Darwinian selection, Hardy-Weinberg equilibrium, and human evolution.',
    objectives: ['Distinguish homologous (divergent) vs analogous (convergent) structures', 'Solve Hardy-Weinberg allele and genotype frequencies (p + q = 1, p² + 2pq + q² = 1)'],
    highYield: ['Homologous = same origin, different function (forelimbs of whale, bat, cheetah, human; thorn of Bougainvillea & tendril of Cucurbita).', 'Hardy-Weinberg equilibrium is disturbed by gene flow, genetic drift, mutation, recombination, and natural selection.'],
    misconceptions: ['Industrial melanism in peppered moths is natural selection, NOT mutation caused by pollution—dark moths existed before industrialization.'],
    keyTerms: [{ term: 'Adaptive radiation', definition: 'Evolution of different species in a given geographical area radiating from one ancestral point (Darwin’s finches, Australian marsupials).' }, { term: 'Founder effect', definition: 'Genetic drift when a small migrated population becomes the founder of a new population.' }],
    topics: [
      t('evidences-hw', 'Evidences of Evolution & Hardy-Weinberg Principle', 'Fossils, comparative anatomy, adaptive radiation, and population genetics.', ['Directional, stabilizing, and disruptive natural selection shift trait distributions differently.']),
    ],
    source: ncert,
  },

  // UNIT 8 — Class 12 (Removed: Strategies for Enhancement in Food Production)
  {
    id: 'ch-26-human-health-disease', unitId: 'unit-8', classLevel: 12, number: 26, title: 'Human Health and Disease', status: 'official',
    overview: 'Common infectious diseases (bacterial, viral, protozoan incl. Plasmodium, dengue/chikungunya, helminthic), innate & acquired immunity, antibodies, AIDS, cancer, and drug/alcohol abuse.',
    objectives: ['Trace the Plasmodium life cycle across mosquito and human liver/RBCs', 'Compare active vs passive immunity and H₂L₂ antibody structure'],
    highYield: ['HIV is a retrovirus with ssRNA genome and reverse transcriptase that depletes helper T-lymphocytes (TH cells).', 'Colostrum provides natural passive immunity via IgA antibodies; tetanus antitoxin provides artificial passive immunity.'],
    misconceptions: ['Widal test confirms Typhoid (Salmonella typhi); ELISA screens for HIV; biopsy/histopathology confirms Cancer.'],
    keyTerms: [{ term: 'Interferons', definition: 'Cytokine barrier proteins secreted by virus-infected cells protecting healthy cells.' }, { term: 'Metastasis', definition: 'Spread of malignant tumor cells via blood to form secondary tumors at distant sites.' }],
    topics: [
      t('pathogens-malaria', 'Pathogens, Malaria Life Cycle & Vector Diseases', 'Typhoid, pneumonia, common cold, dengue, chikungunya, malaria, ascariasis, filariasis.', ['Sporozoites are the infective stage of Plasmodium injected by female Anopheles; haemozoin causes chills and fever.']),
      t('immunity-lymphoid-3d', 'Immunity, Antibodies & Lymphoid Organs', 'Primary (bone marrow, thymus) vs secondary (spleen, lymph nodes, MALT) lymphoid organs.', ['MALT constitutes ~50% of lymphoid tissue in the human body.'], { labTopicId: 'node-detail', atlasId: 'spleen' }),
    ],
    source: openstax + '21-1-anatomy-of-the-lymphatic-and-immune-systems',
  },
  {
    id: 'ch-r5-food-strategies', unitId: 'unit-8', classLevel: 12, number: 0, title: 'Strategies for Enhancement in Food Production', status: 'removed',
    overview: 'Excluded from current NMC/NTA NEET-UG syllabus.',
    objectives: ['Know that this chapter is excluded from current NEET-UG testing'],
    highYield: ['Excluded from current NMC/NTA NEET-UG syllabus.'], misconceptions: [], keyTerms: [],
    topics: [], source: ncert,
  },
  {
    id: 'ch-27-microbes-welfare', unitId: 'unit-8', classLevel: 12, number: 27, title: 'Microbes in Human Welfare', status: 'official',
    overview: 'Microbes in household products, industrial fermenters, antibiotics, bioactive molecules, sewage treatment (BOD), biogas, biocontrol agents, and biofertilizers.',
    objectives: ['Match industrial microbes to products (statins, cyclosporin A, streptokinase, citric acid)', 'Contrast primary (physical) vs secondary (biological/flocs) sewage treatment'],
    highYield: ['Cyclosporin A (immunosuppressant) from Trichoderma polysporum; Statins (blood-cholesterol lowering) from Monascus purpureus; Streptokinase (clot buster) from Streptococcus.', 'Baculoviruses (Nucleopolyhedrovirus) are narrow-spectrum species-specific insecticidal biocontrol agents.'],
    misconceptions: ['Greater BOD of wastewater indicates MORE organic pollution and LESS dissolved oxygen—not cleaner water.'],
    keyTerms: [{ term: 'Flocs', definition: 'Mesh-like masses of aerobic bacteria associated with fungal filaments consuming organic matter in aeration tanks.' }, { term: 'Methanogens', definition: 'Anaerobic bacteria (e.g., Methanobacterium) producing CH₄, CO₂, and H₂ in biogas plants.' }],
    topics: [
      t('industrial-sewage-microbes', 'Industrial Chemicals, Sewage Treatment & Biofertilizers', 'Fermentation products, BOD reduction, Rhizobium/Azospirillum/Anabaena/Glomus.', ['Azolla-Anabaena symbiosis boosts paddy nitrogen fixation; Mycorrhiza (Glomus) enhances phosphorus absorption.']),
    ],
    source: ncert,
  },

  // UNIT 9 — Class 12
  {
    id: 'ch-28-biotech-principles', unitId: 'unit-9', classLevel: 12, number: 28, title: 'Biotechnology: Principles and Processes', status: 'official',
    overview: 'Restriction endonucleases, gel electrophoresis, cloning vector pBR322, selectable markers, competent host transformation, PCR, and stirred-tank bioreactors.',
    objectives: ['Interpret restriction sites, palindromic sequences, and insertional inactivation on pBR322', 'Order the 3 steps of PCR (Denaturation, Annealing, Extension)'],
    highYield: ['EcoRI recognizes 5′-GAATTC-3′ and produces sticky ends; DNA fragments migrate toward the anode (+) in agarose gel under ethidium bromide + UV.', 'Taq polymerase from Thermus aquaticus remains thermostable during 94 °C PCR denaturation.'],
    misconceptions: ['Smaller DNA fragments travel FASTER and FARTHER toward the positive anode during agarose gel electrophoresis—not larger ones.'],
    keyTerms: [{ term: 'Ori', definition: 'Origin of replication controlling initiation of replication and copy number of linked DNA.' }, { term: 'Spooling', definition: 'Precipitating purified DNA threads after adding chilled ethanol.' }],
    topics: [
      t('rdna-tools', 'Restriction Enzymes, Gel Electrophoresis & Cloning Vectors', 'Palindromic cleavage, pBR322 antibiotic resistance genes, insertional inactivation.', ['Agrobacterium tumefaciens Ti plasmid is disarmed to deliver genes into dicot plants.']),
      t('pcr-bioreactors', 'PCR & Downstream Processing', 'Thermal cycling (Denaturation → Annealing → Extension) and bioreactors.', ['PCR amplifies a target DNA segment roughly a billion-fold in ~30 cycles.']),
    ],
    source: ncert,
  },
  {
    id: 'ch-29-biotech-applications', unitId: 'unit-9', classLevel: 12, number: 29, title: 'Biotechnology and its Applications', status: 'official',
    overview: 'Bt crops (Cry proteins), RNA interference (RNAi), genetically engineered human insulin (Humulin), ADA gene therapy, molecular diagnostics (PCR/ELISA), and biopiracy.',
    objectives: ['Explain why Bt protoxin kills insects without harming Bacillus thuringiensis', 'Trace recombinant insulin A/B chain assembly and ADA gene therapy'],
    highYield: ['Bt protoxin activates only in the alkaline pH of the insect midgut; cryIAc/cryIIAb control cotton bollworms, cryIAb controls corn borer.', 'Meloidegyne incognitia infection in tobacco roots is prevented using RNA interference (dsRNA silencing).'],
    misconceptions: ['Natural proinsulin contains an extra C-peptide that is REMOVED during maturation—Eli Lilly synthesized A and B chains separately and joined them via disulfide bonds.'],
    keyTerms: [{ term: 'RNAi', definition: 'Silencing of specific mRNA via complementary dsRNA molecules preventing translation.' }, { term: 'GEAC', definition: 'Genetic Engineering Approval Committee regulating GM research and safety in India.' }],
    topics: [
      t('bt-insulin-therapy', 'Bt Cotton, RNAi, Recombinant Insulin & Gene Therapy', 'Transgenic agriculture, Humulin, ADA deficiency, and molecular diagnostics.', ['First clinical gene therapy (1990) treated a 4-year-old girl with ADA deficiency.']),
    ],
    source: ncert,
  },

  // UNIT 10 — Class 12 (Removed: Environmental Issues)
  {
    id: 'ch-30-organisms-populations', unitId: 'unit-10', classLevel: 12, number: 30, title: 'Organisms and Populations', status: 'official',
    overview: 'Population attributes (natality, mortality, age pyramids), exponential vs logistic growth models, and interspecific population interactions.',
    objectives: ['Distinguish exponential (J-shaped, dN/dt = rN) and Verhulst-Pearl logistic (S-shaped) equations', 'Classify mutualism, competition, predation, parasitism, commensalism, and amensalism'],
    highYield: ['Logistic growth: dN/dt = rN((K − N)/K), where K is carrying capacity.', 'Interactions: Mutualism (+/+), Commensalism (+/0), Amensalism (−/0), Predation/Parasitism (+/−), Competition (−/−).'],
    misconceptions: ['Gause’s Competitive Exclusion Principle applies when resources are limiting—closely related species can coexist via resource partitioning (MacArthur’s warblers).'],
    keyTerms: [{ term: 'Brood parasitism', definition: 'Parasitic bird (cuckoo) lays eggs in host nest (crow) mimicking host eggs.' }, { term: 'Carrying capacity (K)', definition: 'Maximum population size a given habitat’s resources can sustain.' }],
    topics: [
      t('pop-growth-interactions', 'Population Growth Models & Interactions', 'Age pyramids (expanding, stable, declining), growth equations, and symbioses.', ['Fig tree & wasp and Ophrys orchid & Colpa bee exhibit tight co-evolutionary mutualism.']),
    ],
    source: ncert,
  },
  {
    id: 'ch-31-ecosystem', unitId: 'unit-10', classLevel: 12, number: 31, title: 'Ecosystem', status: 'official',
    overview: 'Productivity (GPP, NPP), decomposition steps, energy flow (10% law), food chains (GFC vs DFC), and ecological pyramids.',
    objectives: ['Relate GPP − R = NPP across terrestrial and aquatic ecosystems', 'Explain why the pyramid of energy is ALWAYS upright while biomass/number pyramids can invert'],
    highYield: ['Decomposition steps: Fragmentation → Leaching → Catabolism → Humification → Mineralization.', 'Only ~10% of energy transfers to each higher trophic level; pyramid of energy is always upright.'],
    misconceptions: ['In marine ecosystems, the pyramid of biomass is often INVERTED because small rapidly reproducing phytoplankton support a larger standing biomass of zooplankton.'],
    keyTerms: [{ term: 'NPP', definition: 'Net Primary Productivity (GPP − Respiratory losses) available to heterotrophs.' }, { term: 'Standing crop', definition: 'Mass of living material (biomass) at a trophic level at a particular time.' }],
    topics: [
      t('productivity-pyramids', 'Productivity, Decomposition & Ecological Pyramids', 'Energy flow, 10% law, detritus food chain, and upright/inverted pyramids.', ['Oceans cover ~70% of Earth yet contribute only ~55 billion tons out of 170 billion tons annual NPP.']),
    ],
    source: ncert,
  },
  {
    id: 'ch-32-biodiversity', unitId: 'unit-10', classLevel: 12, number: 32, title: 'Biodiversity and Conservation', status: 'official',
    overview: 'Genetic/species/ecological diversity, latitudinal gradients, species-area relationship, Evil Quartet causes of loss, and in-situ vs ex-situ conservation (incl. Sacred Groves).',
    objectives: ['Interpret Alexander von Humboldt’s species-area equation (log S = log C + Z log A)', 'Distinguish in-situ (hotspots, national parks, sacred groves) vs ex-situ (cryopreservation, seed banks) conservation'],
    highYield: ['Evil Quartet: Habitat loss & fragmentation (most important), Over-exploitation, Alien species invasions, Co-extinctions.', 'India has 3 global biodiversity hotspots: Western Ghats & Sri Lanka, Indo-Burma, and Himalaya.'],
    misconceptions: ['Sacred groves (e.g., Khasi & Jaintia Hills, Aravalli Hills, Western Ghat regions) are IN-SITU conservation sites, NOT ex-situ.'],
    keyTerms: [{ term: 'Endemism', definition: 'Species confined to a specific region and found nowhere else.' }, { term: 'Cryopreservation', definition: 'Ex-situ preservation of gametes/seeds in liquid nitrogen at −196 °C.' }],
    topics: [
      t('diversity-conservation', 'Patterns, Loss & In-Situ / Ex-Situ Conservation', 'Species-area slopes (Z = 0.1–0.2 normal, 0.6–1.2 continents) and conservation strategies.', ['Paul Ehrlich’s Rivet Popper hypothesis explains ecosystem vulnerability when keystone species are lost.']),
    ],
    source: ncert,
  },
  {
    id: 'ch-r6-environmental-issues', unitId: 'unit-10', classLevel: 12, number: 0, title: 'Environmental Issues', status: 'removed',
    overview: 'Excluded from current NMC/NTA NEET-UG syllabus.',
    objectives: ['Know that this chapter is excluded from current NEET-UG testing'],
    highYield: ['Excluded from current NMC/NTA NEET-UG syllabus.'], misconceptions: [], keyTerms: [],
    topics: [], source: ncert,
  },
]

const q = (
  id: string,
  chapterId: string,
  kind: QuestionKind,
  difficulty: NeetQuestion['difficulty'],
  prompt: string,
  options: string[],
  answer: number,
  explanation: string,
  source = ncert,
): NeetQuestion => ({ id, chapterId, kind, difficulty, prompt, options, answer, explanation, source, verified: true })

export const neetQuestions: NeetQuestion[] = [
  // Unit 1
  q('q-u1-1', 'ch-01-living-world', 'mcq', 'easy', 'Which taxonomic category shows the highest number of shared common characters among its members?', ['Family', 'Order', 'Genus', 'Class'], 2, 'As we go lower in the taxonomic hierarchy (toward Species and Genus), shared common characteristics increase. Among the options, Genus is the lowest rank.'),
  q('q-u1-2', 'ch-02-biological-classification', 'statement', 'medium', 'Statement I: Viroids possess a protein coat around low-molecular-weight DNA. Statement II: Mycoplasma completely lack a cell wall and can survive without oxygen.', ['Both Statement I and Statement II are correct', 'Both Statement I and Statement II are incorrect', 'Statement I is correct but Statement II is incorrect', 'Statement I is incorrect but Statement II is correct'], 3, 'Viroids discovered by T.O. Diener are free infectious RNA particles lacking any protein coat (Statement I is incorrect). Mycoplasma lack a cell wall and are facultative anaerobes (Statement II is correct).'),
  q('q-u1-3', 'ch-03-plant-kingdom', 'match', 'medium', 'Match the algal class with its stored food: (A) Chlorophyceae — (i) Floridean starch; (B) Phaeophyceae — (ii) Starch; (C) Rhodophyceae — (iii) Mannitol & Laminarin.', ['A-ii, B-iii, C-i', 'A-i, B-ii, C-iii', 'A-iii, B-ii, C-i', 'A-ii, B-i, C-iii'], 0, 'Green algae (Chlorophyceae) store starch, brown algae (Phaeophyceae) store mannitol and laminarin, and red algae (Rhodophyceae) store floridean starch.'),
  q('q-u1-4', 'ch-04-animal-kingdom', 'assertion-reason', 'medium', 'Assertion (A): Aschelminthes are classified as pseudocoelomates. Reason (R): Their body cavity is not lined by mesoderm; instead mesoderm is present as scattered pouches between ectoderm and endoderm.', ['Both A and R are true and R is the correct explanation of A', 'Both A and R are true but R is NOT the correct explanation of A', 'A is true but R is false', 'Both A and R are false'], 0, 'In pseudocoelomates such as roundworms (Aschelminthes), mesoderm occurs as scattered pouches rather than a continuous peritoneal lining.'),

  // Unit 2
  q('q-u2-1', 'ch-05-morphology-plants', 'mcq', 'medium', 'Free-central placentation, where ovules are borne on a central axis without septa, is seen in:', ['Mustard and Argemone', 'Dianthus and Primrose', 'China rose and Tomato', 'Sunflower and Marigold'], 1, 'Dianthus and Primrose show free-central placentation; mustard/Argemone are parietal, china rose/tomato are axile, and sunflower/marigold are basal.'),
  q('q-u2-2', 'ch-06-anatomy-plants', 'statement', 'medium', 'Statement I: Vascular bundles in monocot stems are conjoint, collateral, and closed. Statement II: Bulliform cells help grass leaves curl inward to minimize water loss.', ['Both Statement I and Statement II are correct', 'Both Statement I and Statement II are incorrect', 'Statement I is correct but Statement II is incorrect', 'Statement I is incorrect but Statement II is correct'], 0, 'Monocot stems lack cambium (closed bundles), and specialized adaxial epidermal bulliform cells in grasses become flaccid during water stress to curl leaves.'),
  q('q-u2-3', 'ch-07-animal-tissues-frog', 'mcq', 'easy', 'In Rana tigrina (frog), which structure receives fecal matter, urine, and gametes?', ['Renal pelvis', 'Cloaca', 'Bidder’s canal', 'Sinus venosus'], 1, 'The cloaca is a small median chamber in frogs that serves as the common exit for the alimentary canal, urinary tract, and reproductive ducts.'),

  // Unit 3
  q('q-u3-1', 'ch-08-cell-unit-life', 'mcq', 'easy', 'Which organelle is NOT part of the eukaryotic endomembrane system?', ['Golgi apparatus', 'Lysosome', 'Vacuole', 'Mitochondrion'], 3, 'The endomembrane system comprises ER, Golgi apparatus, lysosomes, and vacuoles. Mitochondria, chloroplasts, and peroxisomes function independently of this coordinated pathway.'),
  q('q-u3-2', 'ch-09-biomolecules', 'assertion-reason', 'hard', 'Assertion (A): Competitive inhibition by malonate increases the apparent Km of succinate dehydrogenase without changing Vmax. Reason (R): High substrate concentration can outcompete a reversible competitive inhibitor.', ['Both A and R are true and R is the correct explanation of A', 'Both A and R are true but R is NOT the correct explanation of A', 'A is true but R is false', 'Both A and R are false'], 0, 'Because excess succinate can displace malonate from the active site, Vmax remains achievable (unchanged) while more substrate is required to reach half-Vmax (higher Km).'),
  q('q-u3-3', 'ch-10-cell-cycle-division', 'mcq', 'medium', 'If a diploid cell has 2n = 16 chromosomes and 2C DNA at G1 phase, what are its chromosome number and DNA content at G2 phase?', ['16 chromosomes, 4C DNA', '32 chromosomes, 4C DNA', '16 chromosomes, 2C DNA', '8 chromosomes, 4C DNA'], 0, 'During S phase, DNA content doubles (2C → 4C) while sister chromatids remain joined at the centromere, keeping chromosome count unchanged (16).'),
  q('q-u3-4', 'ch-10-cell-cycle-division', 'match', 'medium', 'Match Prophase I substage with its event: (A) Zygotene — (i) Crossing over; (B) Pachytene — (ii) Terminalisation of chiasmata; (C) Diakinesis — (iii) Synapsis.', ['A-iii, B-i, C-ii', 'A-i, B-iii, C-ii', 'A-iii, B-ii, C-i', 'A-ii, B-i, C-iii'], 0, 'Homologous pairing (synapsis) occurs in Zygotene, crossing over occurs in Pachytene, and terminalisation of chiasmata occurs in Diakinesis.'),

  // Unit 4
  q('q-u4-1', 'ch-11-photosynthesis', 'mcq', 'medium', 'In C4 plants, initial CO₂ fixation in mesophyll cells is catalyzed by:', ['RuBisCO', 'PEP carboxylase', 'Cytochrome b6f', 'ATP synthase'], 1, 'In C4 plants, mesophyll cells lack RuBisCO and fix HCO₃⁻ onto 3C PEP using PEP carboxylase (PEPcase) to form oxaloacetate.'),
  q('q-u4-2', 'ch-12-respiration-plants', 'statement', 'medium', 'Statement I: Glycolysis takes place in the cytoplasm and does not require molecular oxygen. Statement II: Oxygen acts as the terminal electron acceptor in the mitochondrial electron transport system.', ['Both Statement I and Statement II are correct', 'Both Statement I and Statement II are incorrect', 'Statement I is correct but Statement II is incorrect', 'Statement I is incorrect but Statement II is correct'], 0, 'Glycolysis is universally cytoplasmic and anaerobic; in aerobic respiration, O₂ accepts electrons at Complex IV to form metabolic water.'),
  q('q-u4-3', 'ch-13-plant-growth', 'mcq', 'easy', 'Which plant growth regulator is known as the "stress hormone" because it triggers stomatal closure under water stress?', ['Auxin', 'Gibberellic acid', 'Cytokinin', 'Abscisic acid (ABA)'], 3, 'Abscisic acid stimulates closure of stomata in the epidermis and increases tolerance of plants to various stresses.'),

  // Unit 5
  q('q-u5-1', 'ch-14-breathing-gases', 'mcq', 'medium', 'Approximately 70% of carbon dioxide is transported by blood in the form of:', ['Carbaminohemoglobin', 'Dissolved CO₂ in plasma', 'Bicarbonate ions (HCO₃⁻)', 'Carboxyhemoglobin'], 2, 'Red blood cells contain high carbonic anhydrase converting CO₂ + H₂O to H₂CO₃, which dissociates into H⁺ and HCO₃⁻ (~70% of CO₂ transport).', openstax + '22-5-transport-of-gases'),
  q('q-u5-2', 'ch-15-body-fluids-circulation', 'mcq', 'easy', 'The second heart sound ("dub") is caused by the closure of:', ['Tricuspid and mitral valves', 'Semilunar (aortic and pulmonary) valves', 'Sinoatrial node', 'Chordae tendineae'], 1, 'Lub (S1) occurs at the start of ventricular systole when AV valves close; Dub (S2) occurs at ventricular diastole when semilunar valves snap shut.', openstax + '19-3-cardiac-cycle'),
  q('q-u5-3', 'ch-15-body-fluids-circulation', 'assertion-reason', 'medium', 'Assertion (A): The left ventricular wall is roughly three times thicker than the right ventricular wall. Reason (R): The left ventricle must generate sufficient pressure to pump blood through the entire systemic circulation.', ['Both A and R are true and R is the correct explanation of A', 'Both A and R are true but R is NOT the correct explanation of A', 'A is true but R is false', 'Both A and R are false'], 0, 'Systemic resistance is much higher than pulmonary resistance, requiring a thicker muscular wall in the left ventricle.', openstax + '19-1-heart-anatomy'),
  q('q-u5-4', 'ch-16-excretory-products', 'statement', 'medium', 'Statement I: The descending limb of the loop of Henle is permeable to water but almost impermeable to electrolytes. Statement II: The ascending limb is impermeable to water but allows active or passive transport of electrolytes.', ['Both Statement I and Statement II are correct', 'Both Statement I and Statement II are incorrect', 'Statement I is correct but Statement II is incorrect', 'Statement I is incorrect but Statement II is correct'], 0, 'These opposing permeability traits establish the medullary countercurrent osmotic gradient needed to concentrate urine.', openstax + '25-4-microscopic-anatomy-of-the-kidney'),
  q('q-u5-5', 'ch-17-locomotion-movement', 'mcq', 'medium', 'During skeletal muscle contraction, which region of the sarcomere retains its original length?', ['I-band', 'H-zone', 'A-band', 'Distance between two Z-lines'], 2, 'During sliding filament contraction, thin actin filaments slide inward, shortening the I-band, H-zone, and sarcomere, while the thick-filament A-band length stays constant.', openstax + '10-2-skeletal-muscle'),
  q('q-u5-6', 'ch-18-neural-control', 'mcq', 'easy', 'Which brain region regulates body temperature, hunger, thirst, and controls pituitary hormone secretion?', ['Cerebellum', 'Medulla oblongata', 'Hypothalamus', 'Corpus callosum'], 2, 'The hypothalamus contains thermoregulatory, satiety, and osmoregulatory centers as well as neurosecretory cells.', openstax + '13-2-the-central-nervous-system'),
  q('q-u5-7', 'ch-19-chemical-coordination', 'match', 'medium', 'Match endocrine structure with its hormone: (A) Zona glomerulosa — (i) Insulin; (B) Beta cells of islets — (ii) Aldosterone; (C) Posterior pituitary — (iii) Oxytocin (stored/released).', ['A-ii, B-i, C-iii', 'A-i, B-ii, C-iii', 'A-iii, B-i, C-ii', 'A-ii, B-iii, C-i'], 0, 'Zona glomerulosa secretes mineralocorticoids (aldosterone), pancreatic beta cells secrete insulin, and posterior pituitary releases oxytocin synthesized in the hypothalamus.', openstax + '17-introduction'),

  // Unit 6
  q('q-u6-1', 'ch-20-flowering-plant-repro', 'mcq', 'medium', 'In a typical angiosperm embryo sac at maturity, how many cells and nuclei are present?', ['7 cells, 7 nuclei', '8 cells, 8 nuclei', '7 cells, 8 nuclei', '8 cells, 7 nuclei'], 2, 'The Polygonum-type embryo sac contains 3 antipodals + 2 synergids + 1 egg + 1 large central cell with 2 polar nuclei = 7 cells, 8 nuclei.'),
  q('q-u6-2', 'ch-21-human-reproduction', 'assertion-reason', 'medium', 'Assertion (A): A rapid surge of LH around the 14th day of the menstrual cycle triggers ovulation. Reason (R): After ovulation, the ruptured Graafian follicle transforms into the corpus luteum, which secretes large amounts of progesterone.', ['Both A and R are true and R is the correct explanation of A', 'Both A and R are true but R is NOT the correct explanation of A', 'A is true but R is false', 'Both A and R are false'], 1, 'Both statements are true, but corpus luteum progesterone secretion is a post-ovulatory luteal event rather than the cause of the LH surge.'),
  q('q-u6-3', 'ch-22-reproductive-health', 'mcq', 'easy', 'Which assisted reproductive technology transfers an embryo with more than 8 blastomeres directly into the uterus?', ['GIFT', 'ZIFT', 'IUT', 'ICSI'], 2, 'IUT (Intra Uterine Transfer) transfers embryos beyond the 8-blastomere stage into the uterus; up to 8 blastomeres are transferred into the fallopian tube via ZIFT.'),

  // Unit 7
  q('q-u7-1', 'ch-23-inheritance-variation', 'mcq', 'medium', 'Klinefelter syndrome in humans is caused by which chromosomal constitution?', ['45, XO', '47, XXY', 'Trisomy 21', '45, XY'], 1, 'Klinefelter syndrome results from an extra X chromosome in males (47, XXY), whereas Turner syndrome is 45, XO and Down syndrome is trisomy 21.'),
  q('q-u7-2', 'ch-24-molecular-inheritance', 'statement', 'hard', 'Statement I: In the lac operon, allolactose/lactose acts as an inducer by binding to the repressor protein. Statement II: DNA replication proceeds continuously in the 3′ → 5′ direction on the leading strand.', ['Both Statement I and Statement II are correct', 'Both Statement I and Statement II are incorrect', 'Statement I is correct but Statement II is incorrect', 'Statement I is incorrect but Statement II is correct'], 2, 'Allolactose inactivates the lac repressor (Statement I is correct). However, DNA polymerase ALWAYS synthesizes DNA in the 5′ → 3′ direction on both leading and lagging strands (Statement II is incorrect).'),
  q('q-u7-3', 'ch-25-evolution', 'mcq', 'medium', 'In a population in Hardy-Weinberg equilibrium, the frequency of a recessive allele (q) is 0.4. What is the percentage of heterozygous carriers (2pq)?', ['16%', '36%', '48%', '24%'], 2, 'p = 1 − 0.4 = 0.6. Heterozygote frequency 2pq = 2 × 0.6 × 0.4 = 0.48 (48%).'),

  // Unit 8
  q('q-u8-1', 'ch-26-human-health-disease', 'mcq', 'easy', 'Colostrum secreted by the mother during initial days of lactation provides natural passive immunity mainly through which antibody?', ['IgG', 'IgM', 'IgA', 'IgE'], 2, 'Colostrum is rich in secretory IgA antibodies that protect the newborn’s mucosal surfaces.'),
  q('q-u8-2', 'ch-27-microbes-welfare', 'match', 'medium', 'Match microbe to bioactive product: (A) Trichoderma polysporum — (i) Statins; (B) Monascus purpureus — (ii) Cyclosporin A; (C) Streptococcus — (iii) Streptokinase.', ['A-ii, B-i, C-iii', 'A-i, B-ii, C-iii', 'A-iii, B-i, C-ii', 'A-ii, B-iii, C-i'], 0, 'Trichoderma polysporum produces the immunosuppressant cyclosporin A, Monascus purpureus yields blood-cholesterol lowering statins, and Streptococcus produces clot-busting streptokinase.'),

  // Unit 9
  q('q-u9-1', 'ch-28-biotech-principles', 'mcq', 'medium', 'Which sequence represents the correct order of steps in a single Polymerase Chain Reaction (PCR) cycle?', ['Annealing → Denaturation → Extension', 'Denaturation → Annealing → Extension', 'Extension → Annealing → Denaturation', 'Denaturation → Extension → Annealing'], 1, 'Each PCR cycle begins with high-temperature Denaturation (~94 °C), followed by primer Annealing (~50–65 °C) and Taq-polymerase Extension (~72 °C).'),
  q('q-u9-2', 'ch-29-biotech-applications', 'statement', 'medium', 'Statement I: Bt protoxin converts into active toxin in the alkaline pH of the insect midgut. Statement II: Human proinsulin contains an extra C-peptide that is absent in mature insulin.', ['Both Statement I and Statement II are correct', 'Both Statement I and Statement II are incorrect', 'Statement I is correct but Statement II is incorrect', 'Statement I is incorrect but Statement II is correct'], 0, 'Both statements reflect core NCERT biotechnology mechanisms: alkaline midgut solubilization of Cry protoxin and removal of C-peptide during insulin maturation.'),

  // Unit 10
  q('q-u10-1', 'ch-30-organisms-populations', 'mcq', 'medium', 'Which population interaction benefits one species while harming the other (+/−), and which harms one while leaving the other unaffected (−/0)?', ['Mutualism and Commensalism', 'Predation/Parasitism and Amensalism', 'Commensalism and Amensalism', 'Competition and Mutualism'], 1, 'Predation and parasitism are (+/−), whereas amensalism (e.g., Penicillium secreting penicillin against bacteria) is (−/0).'),
  q('q-u10-2', 'ch-31-ecosystem', 'assertion-reason', 'medium', 'Assertion (A): The pyramid of energy in any ecosystem is always upright. Reason (R): When energy flows from one trophic level to the next, a large fraction is always lost as heat at each step.', ['Both A and R are true and R is the correct explanation of A', 'Both A and R are true but R is NOT the correct explanation of A', 'A is true but R is false', 'Both A and R are false'], 0, 'Due to the second law of thermodynamics and the ~10% trophic transfer rule, available energy always decreases upward.'),
  q('q-u10-3', 'ch-32-biodiversity', 'mcq', 'easy', 'Sacred groves found in Meghalaya’s Khasi and Jaintia Hills are an example of:', ['Ex-situ conservation', 'In-situ conservation', 'Cryopreservation', 'Biopiracy'], 1, 'Sacred groves protect threatened plants and animals inside their natural forest habitat, making them in-situ conservation.'),
]

export const officialChapters = neetChapters.filter(c => c.status === 'official')
export const removedChapters = neetChapters.filter(c => c.status === 'removed')
export const getChapter = (id: string) => neetChapters.find(c => c.id === id)
export const chaptersByUnit = (unitId: string, includeRemoved = false) =>
  neetChapters.filter(c => c.unitId === unitId && (includeRemoved || c.status === 'official'))
export const questionsForChapter = (chapterId: string) =>
  neetQuestions.filter(item => item.chapterId === chapterId)

/** Official NTA NEET-UG marking scheme: +4 correct, -1 incorrect, 0 unanswered. */
export function scoreNeetAttempt(
  questions: readonly NeetQuestion[],
  answers: Record<string, number>,
): NeetScoreSummary {
  let correct = 0
  let wrong = 0
  let skipped = 0
  for (const item of questions) {
    const picked = answers[item.id]
    if (picked === undefined) skipped++
    else if (picked === item.answer) correct++
    else wrong++
  }
  const score = correct * 4 - wrong
  const maxScore = questions.length * 4
  const attempted = correct + wrong
  const accuracy = attempted > 0 ? Math.round((correct / attempted) * 100) : 0
  return { score, maxScore, correct, wrong, skipped, accuracy }
}

export function searchNeetContent(query: string) {
  const term = query.trim().toLowerCase()
  if (!term) return []
  return officialChapters.filter(c =>
    [
      c.title,
      c.overview,
      ...c.highYield,
      ...c.keyTerms.map(k => k.term + ' ' + k.definition),
      ...c.topics.map(tp => tp.title + ' ' + tp.summary),
    ]
      .join(' ')
      .toLowerCase()
      .includes(term),
  )
}

export function validateNeetIntegrity() {
  const missingTopics: string[] = []
  const missingAtlas: string[] = []
  for (const ch of neetChapters) {
    for (const tp of ch.topics) {
      if (tp.labTopicId && !getTopic(tp.labTopicId)) missingTopics.push(tp.labTopicId)
      if (tp.atlasId && !getAtlasPart(tp.atlasId)) missingAtlas.push(tp.atlasId)
    }
  }
  return { missingTopics, missingAtlas }
}
