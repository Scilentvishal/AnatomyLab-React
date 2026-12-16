import { useEffect, useMemo, useState } from 'react'
import { AlertTriangle, BookOpen, Box, Check, FlaskConical, GraduationCap, Search } from 'lucide-react'
import { chaptersByUnit, getChapter, neetUnits, officialChapters, questionsForChapter, type NeetClass } from '../../modules/neet/syllabus'
import type { LabTopic } from '../../modules/lab/catalog'
import { useStudy } from '../../modules/lab/study'
import './neet.css'

interface Props {
  initialChapterId?: string | undefined
  onSelectChapter?: (chapterId: string) => void
  onOpenAtlas: (atlasId: string) => void
  onOpenLab: (topicId: LabTopic['id']) => void
  onOpenPractice: (chapterId: string) => void
}

export default function NeetLearn({ initialChapterId, onSelectChapter, onOpenAtlas, onOpenLab, onOpenPractice }: Props) {
  const { lastChapterId, setLastChapter, completedChapters, toggleChapterComplete, recordQuestionResult } = useStudy()
  const [selectedId, setSelectedId] = useState(initialChapterId ?? lastChapterId ?? officialChapters[0]!.id)
  const chapter = getChapter(selectedId) ?? officialChapters[0]!
  const [classFilter, setClassFilter] = useState<NeetClass | 'all'>('all')
  const [query, setQuery] = useState('')
  const [showRemoved, setShowRemoved] = useState(false)
  const [tab, setTab] = useState<'concepts' | 'highyield' | 'check'>('concepts')
  const [answers, setAnswers] = useState<Record<string, number>>({})

  useEffect(() => {
    if (initialChapterId && getChapter(initialChapterId)) {
      setSelectedId(initialChapterId)
      setLastChapter(initialChapterId)
      setTab('concepts')
      setAnswers({})
    }
  }, [initialChapterId, setLastChapter])

  const selectChapter = (id: string) => {
    setSelectedId(id)
    setLastChapter(id)
    setTab('concepts')
    setAnswers({})
    onSelectChapter?.(id)
  }

  const units = useMemo(() => neetUnits.filter(u => classFilter === 'all' || u.classLevel === classFilter), [classFilter])
  const chapterQuestions = useMemo(() => questionsForChapter(chapter.id), [chapter.id])
  const isCompleted = completedChapters.includes(chapter.id)
  const term = query.trim().toLowerCase()

  return (
    <div className="neet-learn-shell">
      <aside className="neet-learn-side">
        <div className="neet-class-switch" role="group" aria-label="Filter by Class">
          <button type="button" className={classFilter === 'all' ? 'active' : ''} onClick={() => setClassFilter('all')}>All</button>
          <button type="button" className={classFilter === 11 ? 'active' : ''} onClick={() => setClassFilter(11)}>Class 11</button>
          <button type="button" className={classFilter === 12 ? 'active' : ''} onClick={() => setClassFilter(12)}>Class 12</button>
        </div>

        <label className="search" style={{ margin: 0 }}>
          <Search size={15} />
          <input value={query} onChange={e => setQuery(e.target.value)} placeholder="Filter chapters or topics..." aria-label="Filter chapters or topics" />
        </label>

        <label style={{ display: 'flex', alignItems: 'center', gap: 7, fontSize: 12, color: 'var(--muted)', padding: '0 4px' }}>
          <input type="checkbox" checked={showRemoved} onChange={e => setShowRemoved(e.target.checked)} />
          Show removed NCERT chapters
        </label>

        <nav aria-label="NEET Units and Chapters">
          {units.map(unit => {
            const list = chaptersByUnit(unit.id, showRemoved).filter(c =>
              !term || [c.title, c.overview, ...c.topics.map(t => t.title)].join(' ').toLowerCase().includes(term),
            )
            if (!list.length) return null
            return (
              <div key={unit.id} className="neet-unit-block">
                <div className="neet-unit-label">Unit {unit.number} · Class {unit.classLevel} — {unit.title}</div>
                {list.map(c => (
                  <button
                    key={c.id}
                    type="button"
                    className={'neet-ch-btn ' + (c.id === chapter.id ? 'active ' : '') + (c.status === 'removed' ? 'removed' : '')}
                    onClick={() => selectChapter(c.id)}
                  >
                    <span>{c.number ? `${c.number}. ` : ''}{c.title}</span>
                    {completedChapters.includes(c.id) && <Check size={14} />}
                  </button>
                ))}
              </div>
            )
          })}
        </nav>
      </aside>

      <section className="neet-learn-main">
        <div className="neet-hero">
          <div>
            <div className="neet-pill-row">
              <span className="eyebrow">CLASS {chapter.classLevel} · {neetUnits.find(u => u.id === chapter.unitId)?.title.toUpperCase()}</span>
              {chapter.status === 'removed'
                ? <span className="neet-badge warn"><AlertTriangle size={12} /> Removed from current NEET-UG</span>
                : <span className="neet-badge">Official NMC/NTA Syllabus</span>}
            </div>
            <h1>{chapter.number ? `Chapter ${chapter.number}: ` : ''}{chapter.title}</h1>
            <p>{chapter.overview}</p>
          </div>
          {chapter.status === 'official' && (
            <div className="neet-actions-row">
              <button type="button" className={isCompleted ? 'outline-button marked' : 'primary-button'} onClick={() => toggleChapterComplete(chapter.id)}>
                <Check size={16} /> {isCompleted ? 'Completed' : 'Mark completed'}
              </button>
              <button type="button" className="outline-button" onClick={() => onOpenPractice(chapter.id)}>
                <GraduationCap size={16} /> Practice chapter
              </button>
            </div>
          )}
        </div>

        <div className="inspector-tabs" role="tablist" aria-label="Chapter learning tabs" style={{ background: '#fff', borderRadius: '10px 10px 0 0', border: '1px solid var(--line)' }}>
          <button type="button" role="tab" aria-selected={tab === 'concepts'} className={tab === 'concepts' ? 'active' : ''} onClick={() => setTab('concepts')}>
            <BookOpen size={15} /> Concepts & 3D Links ({chapter.topics.length})
          </button>
          <button type="button" role="tab" aria-selected={tab === 'highyield'} className={tab === 'highyield' ? 'active' : ''} onClick={() => setTab('highyield')}>
            NCERT High-Yield & Terms
          </button>
          <button type="button" role="tab" aria-selected={tab === 'check'} className={tab === 'check' ? 'active' : ''} onClick={() => setTab('check')}>
            <GraduationCap size={15} /> Quick Check ({chapterQuestions.length})
          </button>
        </div>

        {tab === 'concepts' && (
          <>
            <article className="neet-card">
              <h3>Learning objectives</h3>
              <ul className="neet-list">{chapter.objectives.map(obj => <li key={obj}>{obj}</li>)}</ul>
            </article>
            {chapter.topics.length ? chapter.topics.map(tp => (
              <article key={tp.id} className="neet-topic-card">
                <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap', alignItems: 'center' }}>
                  <h3>{tp.title}</h3>
                  <div className="neet-actions-row">
                    {tp.atlasId && (
                      <button type="button" className="outline-button compact-btn" onClick={() => onOpenAtlas(tp.atlasId!)}>
                        <Box size={14} /> 3D Anatomy
                      </button>
                    )}
                    {tp.labTopicId && (
                      <button type="button" className="primary-button compact-btn" onClick={() => onOpenLab(tp.labTopicId!)}>
                        <FlaskConical size={14} /> 3D Interactive Study
                      </button>
                    )}
                  </div>
                </div>
                <p className="lab-muted">{tp.summary}</p>
                <ul>{tp.keyPoints.map(pt => <li key={pt}>{pt}</li>)}</ul>
              </article>
            )) : (
              <article className="neet-card"><p className="lab-muted">No active NEET topics in this removed chapter.</p></article>
            )}
          </>
        )}

        {tab === 'highyield' && (
          <>
            <article className="neet-card">
              <h3>High-yield NCERT points</h3>
              <ul className="neet-list">{chapter.highYield.map(h => <li key={h}>{h}</li>)}</ul>
            </article>
            {chapter.misconceptions.length > 0 && (
              <article className="neet-card">
                <h3>Common student misconceptions</h3>
                {chapter.misconceptions.map(m => <div key={m} className="neet-misconception">{m}</div>)}
              </article>
            )}
            {chapter.keyTerms.length > 0 && (
              <article className="neet-card">
                <h3>Key terminology</h3>
                <div className="neet-term-grid">
                  {chapter.keyTerms.map(k => (
                    <div key={k.term} className="neet-term-item">
                      <strong>{k.term}</strong>
                      <p>{k.definition}</p>
                    </div>
                  ))}
                </div>
              </article>
            )}
          </>
        )}

        {tab === 'check' && (
          chapterQuestions.length ? chapterQuestions.map((item, idx) => {
            const picked = answers[item.id]
            return (
              <article key={item.id} className="neet-question-card">
                <div className="neet-pill-row">
                  <span className="neet-badge">Q{idx + 1} · {item.kind.toUpperCase()}</span>
                  <span className="lab-muted">{item.difficulty}</span>
                </div>
                <p><strong>{item.prompt}</strong></p>
                {item.options.map((opt, oi) => (
                  <button
                    key={opt}
                    type="button"
                    disabled={picked !== undefined}
                    className={'neet-option-btn ' + (picked !== undefined ? (oi === item.answer ? 'correct' : oi === picked ? 'wrong' : '') : '')}
                    onClick={() => {
                      setAnswers(a => ({ ...a, [item.id]: oi }))
                      recordQuestionResult(item.id, oi === item.answer)
                    }}
                  >
                    <span>{String.fromCharCode(65 + oi)}.</span> {opt}
                  </button>
                ))}
                {picked !== undefined && (
                  <div className="lab-result">
                    <strong>{picked === item.answer ? 'Correct (+4 marks)' : 'Incorrect (−1 mark)'}</strong>
                    <p>{item.explanation}</p>
                  </div>
                )}
              </article>
            )
          }) : (
            <article className="neet-card"><p className="lab-muted">No quick-check questions for this chapter yet.</p></article>
          )
        )}
      </section>
    </div>
  )
}
