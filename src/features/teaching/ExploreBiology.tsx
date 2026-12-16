import { useMemo, useState } from 'react'
import { ArrowRight, BookOpen, Box, FlaskConical, PlayCircle, Presentation, Search } from 'lucide-react'
import { getAtlasPart } from '../../core/catalog'
import { searchAtlasStudies, type AtlasStudyTarget } from '../../core/atlas-search'
import { topics, type LabTopic } from '../../modules/lab/catalog'
import { useStudy } from '../../modules/lab/study'
import { searchNeetContent } from '../../modules/neet/syllabus'
import './teaching.css'

type CategoryId =
  | 'all'
  | 'human'
  | 'plant'
  | 'cell'
  | 'molecular'
  | 'zoology'
  | 'processes'

interface LibraryItem {
  id: string
  category: Exclude<CategoryId, 'all'>
  title: string
  description: string
  badge: 'Real 3D Atlas' | 'Interactive 3D Model' | 'Process Animation' | 'NCERT Visual Guide'
  action:
    | { kind: 'atlas'; atlasId: string }
    | { kind: 'lab'; topicId: LabTopic['id'] }
    | { kind: 'lesson'; lessonId: string }
    | { kind: 'chapter'; chapterId: string }
}

const categories: { id: CategoryId; label: string }[] = [
  { id: 'all', label: 'All Biology' },
  { id: 'human', label: 'Human Anatomy & Physiology' },
  { id: 'plant', label: 'Plant Biology' },
  { id: 'cell', label: 'Cell Biology & Histology' },
  { id: 'molecular', label: 'Genetics & Molecular Biology' },
  { id: 'zoology', label: 'Zoology & Microbiology' },
  { id: 'processes', label: 'Biological Processes' },
]

const libraryItems: LibraryItem[] = [
  // Human Anatomy & Physiology (Real 3D Atlas & Interactive 3D Models)
  { id: 'lib-heart', category: 'human', title: 'Human Heart (17 Segmented Parts)', description: 'Chambers, valves, papillary muscles, coronary arteries, and cardiac veins with Realistic, Educational & Sectional modes.', badge: 'Real 3D Atlas', action: { kind: 'atlas', atlasId: 'heart' } },
  { id: 'lib-brain', category: 'human', title: 'Human Brain & Brainstem', description: 'Cerebrum, cerebellum, brainstem, thalamus, hypothalamus, pituitary, and pineal gland.', badge: 'Real 3D Atlas', action: { kind: 'atlas', atlasId: 'brain' } },
  { id: 'lib-lungs', category: 'human', title: 'Lungs, Airways & Alveoli', description: 'Lobed lungs, trachea, bronchial tree, diaphragm, and alveolar gas-exchange membrane.', badge: 'Real 3D Atlas', action: { kind: 'atlas', atlasId: 'lung-left' } },
  { id: 'lib-kidney', category: 'human', title: 'Kidney & Nephron System', description: 'Renal cortex, pyramids, calyces, pelvis, and microscopic nephron urine formation.', badge: 'Interactive 3D Model', action: { kind: 'lab', topicId: 'kidney-detail' } },
  { id: 'lib-skeleton', category: 'human', title: 'Skull & Skeletal System', description: '22 segmented skull bones, vertebrae, rib cage, and long-bone cross-section.', badge: 'Real 3D Atlas', action: { kind: 'atlas', atlasId: 'skull' } },
  { id: 'lib-endocrine', category: 'human', title: 'Endocrine Glands (Pituitary, Thyroid, Adrenal)', description: 'Hormone-producing glands and cortical/medullary tissue organization.', badge: 'Real 3D Atlas', action: { kind: 'atlas', atlasId: 'thyroid' } },
  { id: 'lib-repro', category: 'human', title: 'Human Reproductive Systems & Gametogenesis', description: 'Ovarian follicles, seminiferous tubules, uterine anatomy, and blastocyst implantation.', badge: 'Interactive 3D Model', action: { kind: 'lab', topicId: 'ovary-follicle-detail' } },

  // Plant Biology
  { id: 'lib-morph', category: 'plant', title: 'Morphology of Flowering Plants', description: 'Root, stem, leaf modifications, floral symmetry, placentation, and 5 NMC families.', badge: 'NCERT Visual Guide', action: { kind: 'chapter', chapterId: 'ch-05-morphology-plants' } },
  { id: 'lib-plant-anat', category: 'plant', title: 'Anatomy of Roots, Stems & Leaves', description: 'Vascular bundles, stomata, Casparian strips, and monocot vs dicot organization.', badge: 'NCERT Visual Guide', action: { kind: 'chapter', chapterId: 'ch-06-anatomy-plants' } },
  { id: 'lib-flower-repro', category: 'plant', title: 'Flower, Anther, Ovule & Double Fertilization', description: '7-celled 8-nucleate embryo sac, pollen tube guidance, syngamy, and triple fusion.', badge: 'NCERT Visual Guide', action: { kind: 'chapter', chapterId: 'ch-20-flowering-plant-repro' } },
  { id: 'lib-photosyn', category: 'plant', title: 'Photosynthesis (C3, C4 & Light Reactions)', description: 'Chloroplast Z-scheme, chemiosmosis, Calvin cycle, and Kranz anatomy.', badge: 'NCERT Visual Guide', action: { kind: 'chapter', chapterId: 'ch-11-photosynthesis' } },

  // Cell Biology & Histology
  { id: 'lib-sarcomere', category: 'cell', title: 'Sarcomere & Muscle Ultrastructure', description: 'Actin, myosin, Z-lines, M-line, A-band, I-band, and H-zone sliding filament geometry.', badge: 'Interactive 3D Model', action: { kind: 'lab', topicId: 'sarcomere-detail' } },
  { id: 'lib-neuron', category: 'cell', title: 'Neuron & Chemical Synapse', description: 'Soma, dendrites, myelinated axon, synaptic vesicles, cleft, and postsynaptic receptors.', badge: 'Interactive 3D Model', action: { kind: 'lab', topicId: 'synapse-detail' } },
  { id: 'lib-tissues', category: 'cell', title: 'Epithelial, Muscle, Bone & Neural Tissues', description: 'Histological organization of human lining, contractile, and osteon tissues.', badge: 'Interactive 3D Model', action: { kind: 'lab', topicId: 'epithelium' } },
  { id: 'lib-cell-unit', category: 'cell', title: 'Prokaryotic & Eukaryotic Cells & Organelles', description: 'Fluid mosaic membrane, endomembrane system, mitochondria, plastids, and cell division.', badge: 'NCERT Visual Guide', action: { kind: 'chapter', chapterId: 'ch-08-cell-unit-life' } },

  // Genetics & Molecular Biology
  { id: 'lib-dna', category: 'molecular', title: 'DNA, Replication, Transcription & Lac Operon', description: 'Double helix packaging, semi-conservative synthesis, genetic code, and gene regulation.', badge: 'NCERT Visual Guide', action: { kind: 'chapter', chapterId: 'ch-24-molecular-inheritance' } },
  { id: 'lib-hemo', category: 'molecular', title: 'Sickle-Cell Hemoglobin & Inheritance', description: 'Point mutation in beta-globin and Mendelian/non-Mendelian inheritance patterns.', badge: 'Interactive 3D Model', action: { kind: 'lab', topicId: 'sickle' } },
  { id: 'lib-biotech', category: 'molecular', title: 'Recombinant DNA, pBR322 & PCR', description: 'Restriction endonucleases, agarose gel electrophoresis, cloning vectors, and amplification.', badge: 'NCERT Visual Guide', action: { kind: 'chapter', chapterId: 'ch-28-biotech-principles' } },

  // Zoology & Microbiology
  { id: 'lib-frog', category: 'zoology', title: 'Animal Tissues & Frog Anatomy (Rana tigrina)', description: '3-chambered frog heart, cutaneous/pulmonary respiration, and organ systems.', badge: 'NCERT Visual Guide', action: { kind: 'chapter', chapterId: 'ch-07-animal-tissues-frog' } },
  { id: 'lib-immunity', category: 'zoology', title: 'Lymph Node, Spleen & Immunity', description: 'Primary and secondary lymphoid organs, antibodies, and pathogen defense.', badge: 'Interactive 3D Model', action: { kind: 'lab', topicId: 'node-detail' } },
  { id: 'lib-microbes', category: 'zoology', title: 'Biological Classification, Viruses & Microbes', description: 'Monera, Protista, Fungi, viroids, lichens, and industrial/sewage microbes.', badge: 'NCERT Visual Guide', action: { kind: 'chapter', chapterId: 'ch-02-biological-classification' } },

  // Biological Processes (Animations & Guided Visual Lessons)
  { id: 'lib-cardiac-anim', category: 'processes', title: 'Cardiac Cycle & Double Circulation', description: 'Step-by-step chamber contraction, valve opening/closing, and blood flow.', badge: 'Process Animation', action: { kind: 'lesson', lessonId: 'lesson-circulation' } },
  { id: 'lib-breath-anim', category: 'processes', title: 'Breathing Mechanics & Gas Exchange', description: 'Diaphragm descent, thoracic volume change, and alveolar O₂/CO₂ diffusion.', badge: 'Process Animation', action: { kind: 'lesson', lessonId: 'lesson-breathing' } },
  { id: 'lib-nephron-anim', category: 'processes', title: 'Nephron Filtration & Urine Formation', description: 'Glomerular filtration, PCT/Henle reabsorption, and DCT secretion.', badge: 'Process Animation', action: { kind: 'lesson', lessonId: 'lesson-nephron' } },
  { id: 'lib-nerve-anim', category: 'processes', title: 'Action Potential & Synaptic Transmission', description: 'Impulse propagation along myelinated axons and neurotransmitter release.', badge: 'Process Animation', action: { kind: 'lesson', lessonId: 'lesson-neural' } },
]

interface Props {
  onOpenHumanBody: () => void
  onOpenAtlasPart: (atlasId: string) => void
  onOpenAtlasTarget: (target: AtlasStudyTarget) => void
  onOpenLabTopic: (topicId: LabTopic['id']) => void
  onOpenVisualLesson: (lessonId?: string) => void
  onOpenTeachingMode: () => void
  onOpenChapter: (chapterId: string) => void
}

export default function ExploreBiology({
  onOpenHumanBody,
  onOpenAtlasPart,
  onOpenAtlasTarget,
  onOpenLabTopic,
  onOpenVisualLesson,
  onOpenTeachingMode,
  onOpenChapter,
}: Props) {
  const [category, setCategory] = useState<CategoryId>('all')
  const [query, setQuery] = useState('')
  const recentModels = useStudy(s => s.recentModels)

  const trimmed = query.trim()
  const atlasHits = useMemo(() => (trimmed ? searchAtlasStudies(trimmed).slice(0, 8) : []), [trimmed])
  const labHits = useMemo(
    () =>
      trimmed
        ? topics
            .filter(tp => (tp.title + ' ' + tp.summary + ' ' + tp.parts.map(p => p.name).join(' ')).toLowerCase().includes(trimmed.toLowerCase()))
            .slice(0, 8)
        : [],
    [trimmed],
  )
  const chapterHits = useMemo(() => (trimmed ? searchNeetContent(trimmed).slice(0, 6) : []), [trimmed])

  const visibleItems = useMemo(
    () => libraryItems.filter(item => category === 'all' || item.category === category),
    [category],
  )

  const launchItem = (item: LibraryItem) => {
    switch (item.action.kind) {
      case 'atlas':
        onOpenAtlasPart(item.action.atlasId)
        break
      case 'lab':
        onOpenLabTopic(item.action.topicId)
        break
      case 'lesson':
        onOpenVisualLesson(item.action.lessonId)
        break
      case 'chapter':
        onOpenChapter(item.action.chapterId)
        break
    }
  }

  return (
    <div className="teach-page">
      <section className="teach-hero">
        <div className="teach-hero-top">
          <div>
            <span className="eyebrow">VISUAL BIOLOGY LABORATORY · TEACHING & EXPLORATION</span>
            <h1>Explore Biology in 3D</h1>
            <p>
              Inspect real human anatomy, explore cellular and organ cross-sections, demonstrate biological processes step by step, or launch fullscreen classroom presentation mode.
            </p>
          </div>
          <div className="neet-actions-row">
            <button type="button" className="primary-button" onClick={onOpenHumanBody}>
              <Box size={16} /> 3D Human Body
            </button>
            <button type="button" className="outline-button" onClick={() => onOpenVisualLesson()}>
              <PlayCircle size={16} /> Visual Lessons
            </button>
            <button type="button" className="outline-button" onClick={onOpenTeachingMode}>
              <Presentation size={16} /> Teaching Mode
            </button>
          </div>
        </div>

        <label className="teach-search-bar">
          <Search size={17} />
          <input
            value={query}
            onChange={e => setQuery(e.target.value)}
            placeholder="Search any organ, bone, valve, biological process, cell structure, or chapter..."
            aria-label="Global scientific search"
          />
        </label>

        {recentModels.length > 0 && !trimmed && (
          <div className="teach-recent-row">
            <span className="eyebrow">RECENTLY EXPLORED:</span>
            {recentModels.map(m => (
              <button
                key={m.kind + m.id}
                type="button"
                className="outline-button compact-btn"
                onClick={() => (m.kind === 'atlas' ? onOpenAtlasPart(m.id) : onOpenLabTopic(m.id as LabTopic['id']))}
              >
                {m.title}
              </button>
            ))}
          </div>
        )}
      </section>

      {trimmed ? (
        <section className="teach-search-results" aria-live="polite">
          <h2>Search results for "{trimmed}"</h2>
          {atlasHits.length > 0 && (
            <div className="teach-search-group">
              <span className="eyebrow">3D HUMAN ANATOMY ({atlasHits.length})</span>
              <div className="teach-search-items">
                {atlasHits.map(hit => (
                  <button
                    key={hit.part.id + '/' + (hit.selection ?? '')}
                    type="button"
                    className="outline-button compact-btn"
                    onClick={() => onOpenAtlasTarget(hit)}
                  >
                    <Box size={14} /> {hit.name}
                    {hit.selection ? <small> ({hit.part.name})</small> : null}
                  </button>
                ))}
              </div>
            </div>
          )}
          {labHits.length > 0 && (
            <div className="teach-search-group">
              <span className="eyebrow">INTERACTIVE 3D MODELS & PROCESSES ({labHits.length})</span>
              <div className="teach-search-items">
                {labHits.map(tp => (
                  <button
                    key={tp.id}
                    type="button"
                    className="outline-button compact-btn"
                    onClick={() => onOpenLabTopic(tp.id)}
                  >
                    <FlaskConical size={14} /> {tp.title}
                  </button>
                ))}
              </div>
            </div>
          )}
          {chapterHits.length > 0 && (
            <div className="teach-search-group">
              <span className="eyebrow">BIOLOGY CHAPTER GUIDES ({chapterHits.length})</span>
              <div className="teach-search-items">
                {chapterHits.map(ch => (
                  <button
                    key={ch.id}
                    type="button"
                    className="outline-button compact-btn"
                    onClick={() => onOpenChapter(ch.id)}
                  >
                    <BookOpen size={14} /> Ch. {ch.number}: {ch.title}
                  </button>
                ))}
              </div>
            </div>
          )}
          {!atlasHits.length && !labHits.length && !chapterHits.length && (
            <p className="lab-muted">No matching structures, 3D models, or chapters found.</p>
          )}
        </section>
      ) : (
        <>
          <nav className="teach-cat-pills" aria-label="Biology exploration categories">
            {categories.map(c => (
              <button
                key={c.id}
                type="button"
                className={category === c.id ? 'active' : ''}
                onClick={() => setCategory(c.id)}
              >
                {c.label}
              </button>
            ))}
          </nav>

          <section className="teach-grid" aria-label="Visual biology library">
            {visibleItems.map(item => {
              const badgeCls =
                item.badge === 'Process Animation'
                  ? 'teach-kind-badge anim'
                  : item.badge === 'NCERT Visual Guide'
                    ? 'teach-kind-badge guide'
                    : 'teach-kind-badge'
              const valid =
                item.action.kind !== 'atlas' || Boolean(getAtlasPart(item.action.atlasId))
              if (!valid) return null
              return (
                <article key={item.id} className="teach-card">
                  <div>
                    <div className="teach-card-meta">
                      <span className={badgeCls}>{item.badge}</span>
                    </div>
                    <h3 style={{ marginTop: 10 }}>{item.title}</h3>
                    <p style={{ marginTop: 6 }}>{item.description}</p>
                  </div>
                  <button type="button" className="outline-button compact-btn" style={{ justifySelf: 'start' }} onClick={() => launchItem(item)}>
                    Open {item.badge === 'NCERT Visual Guide' ? 'visual guide' : '3D model'} <ArrowRight size={14} />
                  </button>
                </article>
              )
            })}
          </section>
        </>
      )}
    </div>
  )
}
