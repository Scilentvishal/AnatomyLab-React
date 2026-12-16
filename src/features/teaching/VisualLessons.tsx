import { useEffect, useMemo, useState } from 'react'
import { Box, ChevronLeft, ChevronRight, GraduationCap, Pause, Play, Presentation, RotateCcw } from 'lucide-react'
import { getTopic, type LabTopic } from '../../modules/lab/catalog'
import { LabViewport } from '../lab/LabViewport'
import './teaching.css'

interface GuidedStep {
  title: string
  explanation: string
  labStep: number
  highlight?: string
}

interface VisualLessonDef {
  id: string
  title: string
  subtitle: string
  topicId: LabTopic['id']
  atlasId?: string
  chapterId: string
  steps: GuidedStep[]
}

export const visualLessons: VisualLessonDef[] = [
  {
    id: 'lesson-circulation',
    title: 'Blood Circulation & Cardiac Cycle',
    subtitle: 'Follow blood entry, chamber contraction, valve mechanics, and double circulation.',
    topicId: 'cardiac',
    atlasId: 'heart',
    chapterId: 'ch-15-body-fluids-circulation',
    steps: [
      { title: '1. Four-Chamber Overview', explanation: 'The human heart has two upper receiving atria and two thick-walled lower pumping ventricles separated by septa.', labStep: 0 },
      { title: '2. Deoxygenated Return to Right Atrium', explanation: 'Superior and inferior venae cavae deliver systemic deoxygenated blood into the right atrium and across the tricuspid valve.', labStep: 0, highlight: 'Right atrium' },
      { title: '3. Atrial Systole', explanation: 'Both atria contract together, pushing the remaining ~30% of ventricular filling volume into the relaxed ventricles.', labStep: 1, highlight: 'Left atrium' },
      { title: '4. Isovolumetric Contraction (Lub)', explanation: 'Ventricles begin contracting; rising pressure snaps the tricuspid and mitral (AV) valves shut, producing the first heart sound ("Lub").', labStep: 2, highlight: 'Right ventricle' },
      { title: '5. Ventricular Ejection', explanation: 'Ventricular pressure opens the pulmonary and aortic semilunar valves, ejecting blood to the lungs and systemic aorta.', labStep: 3, highlight: 'Left ventricle' },
      { title: '6. Systemic Output via Aorta', explanation: 'The thick left ventricle drives oxygenated blood through the aortic arch to supply all body tissues.', labStep: 3, highlight: 'Aorta' },
      { title: '7. Isovolumetric Relaxation (Dub)', explanation: 'Ventricles relax; arterial backpressure snaps semilunar valves shut ("Dub") before AV valves reopen for the next cycle.', labStep: 4 },
    ],
  },
  {
    id: 'lesson-breathing',
    title: 'Breathing & Alveolar Gas Exchange',
    subtitle: 'Observe thoracic volume changes, diaphragm descent, and pulmonary ventilation.',
    topicId: 'breathing',
    atlasId: 'lung-left',
    chapterId: 'ch-14-breathing-gases',
    steps: [
      { title: '1. Resting Expiration', explanation: 'Before inspiration, the diaphragm is relaxed in a dome shape and intrapulmonary pressure equals atmospheric pressure.', labStep: 0, highlight: 'diaphragm' },
      { title: '2. Diaphragm Contraction & Inspiration', explanation: 'The diaphragm contracts and flattens downward while external intercostals lift the ribs, lowering pressure inside the lungs.', labStep: 1, highlight: 'lungs' },
      { title: '3. Conducting Airways', explanation: 'Air flows down the trachea and branching bronchi into alveolar sacs as lung volume reaches peak inspiration.', labStep: 2, highlight: 'airway' },
      { title: '4. Passive Elastic Recoil', explanation: 'During quiet expiration, the diaphragm relaxes upward and elastic recoil of the lungs expels CO₂-rich air.', labStep: 3, highlight: 'diaphragm' },
    ],
  },
  {
    id: 'lesson-nephron',
    title: 'Nephron & Urine Formation',
    subtitle: 'Trace blood plasma filtration, tubular reabsorption, secretion, and water balance.',
    topicId: 'nephron',
    atlasId: 'kidney-left',
    chapterId: 'ch-16-excretory-products',
    steps: [
      { title: '1. Glomerular Filtration', explanation: 'High hydrostatic pressure in the glomerular capillaries filters water and small solutes into Bowman’s capsule while retaining blood cells and proteins.', labStep: 0, highlight: 'glomerulus' },
      { title: '2. Bowman’s Capsule Collection', explanation: 'Podocyte filtration slits guide the initial protein-free filtrate into the proximal convoluted tubule (PCT).', labStep: 0, highlight: 'capsule' },
      { title: '3. PCT & Loop of Henle Reabsorption', explanation: '70–80% of electrolytes and water, plus all glucose and amino acids, are reclaimed in the PCT; the Loop of Henle builds a medullary gradient.', labStep: 1, highlight: 'pct' },
      { title: '4. Tubular Secretion in DCT', explanation: 'Distal convoluted tubule cells selectively secrete H⁺, K⁺, and NH₃ to maintain blood pH and ionic balance.', labStep: 2, highlight: 'dct' },
      { title: '5. Collecting Duct Concentration', explanation: 'Under ADH control, water is reabsorbed across the collecting duct before final urine drains into a renal calyx.', labStep: 3, highlight: 'duct' },
    ],
  },
  {
    id: 'lesson-neural',
    title: 'Nerve Impulse & Synaptic Transmission',
    subtitle: 'Follow excitation from dendrites down a myelinated axon to synaptic vesicles.',
    topicId: 'neuron',
    atlasId: 'brain',
    chapterId: 'ch-18-neural-control',
    steps: [
      { title: '1. Dendritic Integration', explanation: 'Incoming graded potentials converge on the dendrites and soma (cell body) toward the axon hillock.', labStep: 0, highlight: 'soma' },
      { title: '2. Action Potential Initiation', explanation: 'When threshold (−55 mV) is reached, voltage-gated Na⁺ channels open, rapidly depolarizing the axonal membrane.', labStep: 1, highlight: 'axon' },
      { title: '3. Saltatory Conduction', explanation: 'Myelin sheaths insulate internodes so the action potential jumps rapidly from one Node of Ranvier to the next.', labStep: 2, highlight: 'myelin' },
      { title: '4. Synaptic Transmission', explanation: 'Arrival of the impulse at the axon terminal triggers Ca²⁺-mediated vesicle fusion and neurotransmitter release across the synaptic cleft.', labStep: 3, highlight: 'synapse' },
    ],
  },
  {
    id: 'lesson-sarcomere',
    title: 'Sarcomere & Muscle Contraction',
    subtitle: 'Inspect thin actin and thick myosin filaments inside the contractile unit.',
    topicId: 'sarcomere-detail',
    atlasId: 'biceps-brachii-left',
    chapterId: 'ch-17-locomotion-movement',
    steps: [
      { title: '1. Z-Lines Define the Sarcomere', explanation: 'A sarcomere spans from one Z-line to the next and serves as the functional unit of striated muscle contraction.', labStep: 0, highlight: 'Z-lines' },
      { title: '2. Thin Actin Filaments', explanation: 'Actin filaments anchor to the Z-lines and extend inward across the I-band into the overlap zone.', labStep: 1, highlight: 'Actin (thin) filaments' },
      { title: '3. Thick Myosin Filaments & Cross-Bridges', explanation: 'Central myosin heads bind actin sites in the presence of Ca²⁺ and ATP, pulling thin filaments inward.', labStep: 2, highlight: 'Myosin (thick) filaments' },
      { title: '4. Band Changes During Contraction', explanation: 'As actin slides inward, the I-band and H-zone shorten while the A-band length remains unchanged.', labStep: 4, highlight: 'A-band' },
    ],
  },
  {
    id: 'lesson-repro',
    title: 'Ovarian Follicle & Ovulation',
    subtitle: 'Follow follicular maturation, ovulation, and corpus luteum formation.',
    topicId: 'ovary-follicle-detail',
    atlasId: 'uterus',
    chapterId: 'ch-21-human-reproduction',
    steps: [
      { title: '1. Primary Follicles in Cortex', explanation: 'Developing primary oocytes sit inside single-layered granulosa follicles within the ovarian cortex.', labStep: 1, highlight: 'Primary follicles' },
      { title: '2. Antrum Formation', explanation: 'Secondary and tertiary follicles develop a fluid-filled cavity called the antrum under FSH stimulation.', labStep: 2, highlight: 'Secondary & tertiary follicle' },
      { title: '3. Graafian Follicle & Ovulation', explanation: 'A mid-cycle LH surge ruptures the mature Graafian follicle, releasing the secondary oocyte (ovum).', labStep: 4, highlight: 'Ovum (ovulation)' },
      { title: '4. Corpus Luteum & Progesterone', explanation: 'The ruptured follicle transforms into the yellow corpus luteum, secreting progesterone to maintain the endometrium.', labStep: 5, highlight: 'Corpus luteum' },
    ],
  },
]

interface Props {
  initialLessonId?: string | undefined
  onSelectLesson?: (lessonId: string) => void
  onOpenAtlas: (atlasId: string) => void
  onOpenTeaching: (modelId: string) => void
  onPracticeChapter: (chapterId: string) => void
}

export default function VisualLessons({ initialLessonId, onSelectLesson, onOpenAtlas, onOpenTeaching, onPracticeChapter }: Props) {
  const [lessonId, setLessonId] = useState(initialLessonId ?? visualLessons[0]!.id)
  const lesson = visualLessons.find(l => l.id === lessonId) ?? visualLessons[0]!
  const topic = useMemo(() => getTopic(lesson.topicId)!, [lesson.topicId])
  const [stepIdx, setStepIdx] = useState(0)
  const [playing, setPlaying] = useState(false)

  const currentStep = lesson.steps[stepIdx] ?? lesson.steps[0]!

  useEffect(() => {
    if (!initialLessonId) {
      setLessonId(visualLessons[0]!.id)
    } else if (visualLessons.some(l => l.id === initialLessonId)) {
      setLessonId(initialLessonId)
    }
  }, [initialLessonId])

  useEffect(() => {
    setStepIdx(0)
    setPlaying(false)
  }, [lesson.id])

  useEffect(() => {
    if (!playing) return
    const id = window.setInterval(() => {
      setStepIdx(prev => (prev + 1) % lesson.steps.length)
    }, 3400)
    return () => window.clearInterval(id)
  }, [playing, lesson.steps.length])

  return (
    <div className="lesson-shell">
      <aside className="lesson-side">
        <span className="eyebrow">GUIDED VISUAL LESSONS</span>
        {visualLessons.map(item => (
          <button
            key={item.id}
            type="button"
            className={'lesson-nav-btn ' + (item.id === lesson.id ? 'active' : '')}
            onClick={() => {
              setLessonId(item.id)
              onSelectLesson?.(item.id)
            }}
          >
            <span>{item.title}</span>
          </button>
        ))}
      </aside>

      <section className="lesson-stage">
        <div className="teach-hero" style={{ padding: '16px 20px' }}>
          <div className="teach-hero-top">
            <div>
              <span className="eyebrow">GUIDED STEP-BY-STEP DEMONSTRATION</span>
              <h1 style={{ fontSize: 24 }}>{lesson.title}</h1>
              <p style={{ marginTop: 4 }}>{lesson.subtitle}</p>
            </div>
            <div className="neet-actions-row">
              <button type="button" className="outline-button compact-btn" onClick={() => onOpenTeaching(lesson.topicId)}>
                <Presentation size={15} /> Teaching Mode
              </button>
              {lesson.atlasId && (
                <button type="button" className="outline-button compact-btn" onClick={() => onOpenAtlas(lesson.atlasId!)}>
                  <Box size={15} /> Real 3D Organ
                </button>
              )}
            </div>
          </div>
        </div>

        <div className="lesson-split">
          <div className="lab-card lab-model-card">
            <LabViewport
              topic={topic}
              step={currentStep.labStep}
              playing={playing}
              speed={1}
              onAdvance={() => {}}
              selected={currentStep.highlight ?? ''}
              onSelect={() => {}}
              practical={false}
              isolated={false}
              zoomed={false}
              onRestore={() => {}}
            />
            <div className="lab-model-footer">Drag to rotate · Scroll to zoom · Step {stepIdx + 1} of {lesson.steps.length}</div>
          </div>

          <div className="lesson-step-card">
            <div className="lab-row">
              <span className="eyebrow">STEP {stepIdx + 1} OF {lesson.steps.length}</span>
              <div className="lesson-step-controls">
                <button type="button" className="outline-button compact-btn" aria-label="Previous step" onClick={() => { setPlaying(false); setStepIdx(i => (i - 1 + lesson.steps.length) % lesson.steps.length) }}>
                  <ChevronLeft size={15} />
                </button>
                <button type="button" className="primary-button compact-btn" onClick={() => setPlaying(p => !p)}>
                  {playing ? <><Pause size={14} /> Pause</> : <><Play size={14} /> Play</>}
                </button>
                <button type="button" className="outline-button compact-btn" aria-label="Next step" onClick={() => { setPlaying(false); setStepIdx(i => (i + 1) % lesson.steps.length) }}>
                  <ChevronRight size={15} />
                </button>
                <button type="button" className="outline-button compact-btn" aria-label="Restart lesson" onClick={() => { setPlaying(false); setStepIdx(0) }}>
                  <RotateCcw size={14} />
                </button>
              </div>
            </div>

            <h2 style={{ fontSize: 19 }}>{currentStep.title}</h2>
            <p style={{ lineHeight: 1.6, color: '#395562' }}>{currentStep.explanation}</p>

            <div className="lesson-step-list" aria-label="Lesson steps">
              {lesson.steps.map((s, i) => (
                <button
                  key={s.title}
                  type="button"
                  className={'lesson-step-item ' + (i === stepIdx ? 'active' : '')}
                  onClick={() => { setPlaying(false); setStepIdx(i) }}
                >
                  {s.title}
                </button>
              ))}
            </div>

            <div style={{ borderTop: '1px solid var(--line)', paddingTop: 12, display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
              <span className="lab-muted">Finished exploring?</span>
              <button type="button" className="outline-button compact-btn" onClick={() => onPracticeChapter(lesson.chapterId)}>
                <GraduationCap size={14} /> Test understanding (MCQs)
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
