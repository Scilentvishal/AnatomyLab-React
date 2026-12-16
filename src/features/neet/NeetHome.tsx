import { ArrowRight, BookOpen, Box, CheckCircle2, Flame, GraduationCap, RotateCcw, Target } from 'lucide-react'
import { getChapter, officialChapters, neetUnits, questionsForChapter } from '../../modules/neet/syllabus'
import { useStudy } from '../../modules/lab/study'
import './neet.css'

interface Props {
  onOpenChapter: (chapterId: string) => void
  onOpenExplore: () => void
  onOpenPractice: (chapterId?: string) => void
  onOpenRevision: () => void
}

export default function NeetHome({ onOpenChapter, onOpenExplore, onOpenPractice, onOpenRevision }: Props) {
  const { lastChapterId, completedChapters, wrongQuestions, dailyGoal, setDailyGoal, testHistory } = useStudy()
  const current = getChapter(lastChapterId) ?? officialChapters.find(c => c.id === 'ch-15-body-fluids-circulation') ?? officialChapters[0]!
  const nextRecommended = officialChapters.find(c => !completedChapters.includes(c.id) && c.id !== current.id) ?? current
  const completionPct = Math.round((completedChapters.length / officialChapters.length) * 100)
  const weakChapterIds = [...new Set(
    wrongQuestions
      .map(qid => officialChapters.find(c => questionsForChapter(c.id).some(q => q.id === qid))?.id)
      .filter((id): id is string => Boolean(id)),
  )]

  return (
    <div className="neet-page">
      <section className="neet-hero">
        <div>
          <span className="eyebrow">NEET-UG BIOLOGY PLATFORM · CLASS 11 & 12</span>
          <h1>Welcome back to AnatomyLab NEET</h1>
          <p>Study the official 10-unit NMC/NTA syllabus with interactive 3D anatomy, step-by-step concepts, and +4/−1 exam practice.</p>
        </div>
        <div className="neet-actions-row">
          <button type="button" className="primary-button" onClick={() => onOpenChapter(current.id)}>
            <BookOpen size={16} /> Continue: Ch. {current.number}
          </button>
          <button type="button" className="outline-button" onClick={onOpenExplore}>
            <Box size={16} /> Explore 3D Body
          </button>
          <button type="button" className="outline-button" onClick={() => onOpenPractice()}>
            <GraduationCap size={16} /> Practice MCQs
          </button>
        </div>
      </section>

      <section className="neet-stat-grid" aria-label="Study summary">
        <article className="neet-card">
          <h3><CheckCircle2 size={17} /> Syllabus progress</h3>
          <div className="neet-stat-num">{completedChapters.length} / {officialChapters.length}</div>
          <div className="neet-progress-bar"><i style={{ width: `${completionPct}%` }} /></div>
          <small className="lab-muted">{completionPct}% of official NMC chapters completed across {neetUnits.length} units</small>
        </article>

        <article className="neet-card">
          <h3><Target size={17} /> Daily study goal</h3>
          <div className="neet-stat-num">{dailyGoal} {dailyGoal === 1 ? 'topic' : 'topics'}/day</div>
          <label className="lab-muted">
            Adjust target{' '}
            <select aria-label="Daily study goal" value={dailyGoal} onChange={e => setDailyGoal(Number(e.target.value))}>
              {[1, 2, 3, 4, 5, 6].map(n => <option key={n} value={n}>{n} topics / day</option>)}
            </select>
          </label>
        </article>

        <article className="neet-card">
          <h3><RotateCcw size={17} /> Needs revision</h3>
          <div className="neet-stat-num">{wrongQuestions.length}</div>
          <p className="lab-muted">
            {wrongQuestions.length ? 'Missed questions saved to your revision notebook.' : 'No missed questions right now — keep practicing!'}
          </p>
          {wrongQuestions.length > 0 && (
            <button type="button" className="lab-text-btn" onClick={onOpenRevision}>
              Revise weak questions <ArrowRight size={14} />
            </button>
          )}
        </article>
      </section>

      <section className="neet-two-col">
        <article className="neet-card">
          <span className="eyebrow">CONTINUE LEARNING</span>
          <h2>Ch. {current.number}: {current.title}</h2>
          <p className="lab-muted">Class {current.classLevel} · {current.overview}</p>
          <div className="neet-actions-row">
            <button type="button" className="primary-button compact-btn" onClick={() => onOpenChapter(current.id)}>
              Resume chapter <ArrowRight size={14} />
            </button>
            <button type="button" className="outline-button compact-btn" onClick={() => onOpenPractice(current.id)}>
              Chapter quiz
            </button>
          </div>
        </article>

        <article className="neet-card">
          <span className="eyebrow">RECOMMENDED NEXT</span>
          <h2><Flame size={18} /> Ch. {nextRecommended.number}: {nextRecommended.title}</h2>
          <p className="lab-muted">Class {nextRecommended.classLevel} · {nextRecommended.overview}</p>
          <div className="neet-actions-row">
            <button type="button" className="outline-button compact-btn" onClick={() => onOpenChapter(nextRecommended.id)}>
              Start chapter <ArrowRight size={14} />
            </button>
          </div>
        </article>
      </section>

      {(weakChapterIds.length > 0 || testHistory.length > 0) && (
        <section className="neet-card">
          <h3>Quick revision & recent activity</h3>
          <div className="neet-actions-row">
            {weakChapterIds.slice(0, 4).map(cid => {
              const ch = getChapter(cid)
              return ch ? (
                <button key={cid} type="button" className="outline-button compact-btn" onClick={() => onOpenChapter(ch.id)}>
                  Revise: Ch. {ch.number} {ch.title}
                </button>
              ) : null
            })}
            {testHistory[0] && (
              <span className="neet-badge">Last exam: {testHistory[0].score}/{testHistory[0].maxScore} marks</span>
            )}
          </div>
        </section>
      )}
    </div>
  )
}
