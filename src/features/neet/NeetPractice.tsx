import { useEffect, useMemo, useState } from 'react'
import { CheckCircle2, Clock, GraduationCap, RotateCcw } from 'lucide-react'
import {
  chaptersByUnit,
  neetQuestions,
  neetUnits,
  officialChapters,
  scoreNeetAttempt,
  type QuestionKind,
} from '../../modules/neet/syllabus'
import { useStudy } from '../../modules/lab/study'
import './neet.css'

interface Props {
  initialChapterId?: string | undefined
  onSelectChapter?: (chapterId: string | undefined) => void
}

export default function NeetPractice({ initialChapterId, onSelectChapter }: Props) {
  const { recordQuestionResult, addTestAttempt } = useStudy()
  const [unitId, setUnitId] = useState<string>('all')
  const [chapterId, setChapterId] = useState<string>(initialChapterId ?? 'all')
  const [kind, setKind] = useState<QuestionKind | 'all'>('all')
  const [mode, setMode] = useState<'learn' | 'exam'>('learn')
  const [index, setIndex] = useState(0)
  const [answers, setAnswers] = useState<Record<string, number>>({})
  const [submitted, setSubmitted] = useState(false)
  const [seconds, setSeconds] = useState(0)

  const unitChapters = useMemo(
    () => (unitId === 'all' ? officialChapters : chaptersByUnit(unitId)),
    [unitId],
  )

  const pool = useMemo(
    () =>
      neetQuestions.filter(q => {
        if (chapterId !== 'all' && q.chapterId !== chapterId) return false
        if (unitId !== 'all' && !unitChapters.some(c => c.id === q.chapterId)) return false
        if (kind !== 'all' && q.kind !== kind) return false
        return true
      }),
    [chapterId, unitId, unitChapters, kind],
  )

  useEffect(() => {
    setChapterId(initialChapterId ?? 'all')
    setIndex(0)
    setAnswers({})
    setSubmitted(false)
    setSeconds(0)
  }, [initialChapterId])

  useEffect(() => {
    if (mode !== 'exam' || submitted || !pool.length) return
    const timer = window.setInterval(() => setSeconds(s => s + 1), 1000)
    return () => window.clearInterval(timer)
  }, [mode, submitted, pool.length])

  const resetSession = () => {
    setIndex(0)
    setAnswers({})
    setSubmitted(false)
    setSeconds(0)
  }

  const current = pool[Math.min(index, Math.max(0, pool.length - 1))]
  const summary = useMemo(() => scoreNeetAttempt(pool, answers), [pool, answers])

  const submitExam = () => {
    setSubmitted(true)
    for (const q of pool) {
      const picked = answers[q.id]
      if (picked !== undefined) recordQuestionResult(q.id, picked === q.answer)
    }
    const label = chapterId !== 'all'
      ? (officialChapters.find(c => c.id === chapterId)?.title ?? 'Chapter test')
      : unitId !== 'all'
        ? (neetUnits.find(u => u.id === unitId)?.title ?? 'Unit test')
        : 'NEET Mixed Biology Test'
    addTestAttempt({
      id: String(Date.now()),
      title: label,
      date: new Date().toLocaleDateString(),
      score: summary.score,
      maxScore: summary.maxScore,
      correct: summary.correct,
      wrong: summary.wrong,
      skipped: summary.skipped,
      ...(chapterId !== 'all' ? { chapterId } : {}),
    })
  }

  const pickOption = (qid: string, oi: number) => {
    setAnswers(prev => ({ ...prev, [qid]: oi }))
    if (mode === 'learn' && current) {
      recordQuestionResult(qid, oi === current.answer)
    }
  }

  const formatTime = (s: number) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`

  return (
    <div className="neet-page">
      <section className="neet-hero">
        <div>
          <span className="eyebrow">NTA NEET-UG MARKING (+4 CORRECT · −1 INCORRECT · 0 SKIPPED)</span>
          <h1>NEET Biology Practice</h1>
          <p>Switch between Learning Mode (instant explanations) and timed Exam Mode (answers locked until submission).</p>
        </div>
        <div className="neet-class-switch" role="group" aria-label="Practice mode">
          <button type="button" className={mode === 'learn' ? 'active' : ''} onClick={() => { setMode('learn'); resetSession() }}>Learning mode</button>
          <button type="button" className={mode === 'exam' ? 'active' : ''} onClick={() => { setMode('exam'); resetSession() }}>Exam mode</button>
        </div>
      </section>

      <section className="neet-filter-bar" aria-label="Question filters">
        <label>
          Unit
          <select value={unitId} onChange={e => { setUnitId(e.target.value); setChapterId('all'); onSelectChapter?.(undefined); resetSession() }}>
            <option value="all">All 10 Units</option>
            {neetUnits.map(u => <option key={u.id} value={u.id}>Unit {u.number}: {u.title}</option>)}
          </select>
        </label>
        <label>
          Chapter
          <select value={chapterId} onChange={e => { const next = e.target.value; setChapterId(next); onSelectChapter?.(next === 'all' ? undefined : next); resetSession() }}>
            <option value="all">All Chapters</option>
            {unitChapters.map(c => <option key={c.id} value={c.id}>Ch. {c.number}: {c.title}</option>)}
          </select>
        </label>
        <label>
          Format
          <select value={kind} onChange={e => { setKind(e.target.value as QuestionKind | 'all'); resetSession() }}>
            <option value="all">All formats ({neetQuestions.length})</option>
            <option value="mcq">Single MCQ</option>
            <option value="assertion-reason">Assertion–Reason</option>
            <option value="statement">Statement I / II</option>
            <option value="match">Match the following</option>
          </select>
        </label>
        <button type="button" className="outline-button compact-btn" onClick={resetSession}>
          <RotateCcw size={14} /> Reset
        </button>
        {mode === 'exam' && (
          <span className="neet-badge" style={{ marginLeft: 'auto' }}>
            <Clock size={14} /> {formatTime(seconds)}
          </span>
        )}
      </section>

      {!pool.length ? (
        <section className="neet-card"><p className="lab-muted">No questions match this filter combination. Try selecting "All formats" or another chapter.</p></section>
      ) : submitted ? (
        <section className="neet-card">
          <h2><CheckCircle2 size={20} /> Exam Result</h2>
          <div className="neet-stat-grid">
            <div><span className="lab-muted">Score</span><div className="neet-stat-num">{summary.score} / {summary.maxScore}</div></div>
            <div><span className="lab-muted">Correct (+4)</span><div className="neet-stat-num">{summary.correct}</div></div>
            <div><span className="lab-muted">Wrong (−1)</span><div className="neet-stat-num">{summary.wrong}</div></div>
            <div><span className="lab-muted">Accuracy</span><div className="neet-stat-num">{summary.accuracy}%</div></div>
          </div>
          <h3>Answer key & explanations</h3>
          {pool.map((q, i) => {
            const picked = answers[q.id]
            return (
              <div key={q.id} className="neet-topic-card">
                <div className="neet-pill-row">
                  <span className="neet-badge">Q{i + 1} · {q.kind.toUpperCase()}</span>
                  <span className="lab-muted">{picked === undefined ? 'Skipped (0)' : picked === q.answer ? 'Correct (+4)' : 'Wrong (−1)'}</span>
                </div>
                <p><strong>{q.prompt}</strong></p>
                <p className="lab-muted">Correct answer: <strong>{q.options[q.answer]}</strong></p>
                <p>{q.explanation}</p>
              </div>
            )
          })}
          <button type="button" className="primary-button" onClick={resetSession}><RotateCcw size={15} /> Retake test</button>
        </section>
      ) : current && (
        <section className="neet-question-card">
          <div className="neet-row" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
            <div className="neet-pill-row">
              <span className="neet-badge"><GraduationCap size={13} /> Question {index + 1} of {pool.length}</span>
              <span className="neet-badge">{current.kind.toUpperCase()}</span>
              <span className="lab-muted">{current.difficulty}</span>
            </div>
            <div className="neet-palette" aria-label="Question navigator">
              {pool.map((q, i) => (
                <button key={q.id} type="button" className={(i === index ? 'current ' : '') + (answers[q.id] !== undefined ? 'answered' : '')} onClick={() => setIndex(i)}>
                  {i + 1}
                </button>
              ))}
            </div>
          </div>

          <p style={{ fontSize: 16, lineHeight: 1.55 }}><strong>{current.prompt}</strong></p>

          <div style={{ display: 'grid', gap: 8 }}>
            {current.options.map((opt, oi) => {
              const picked = answers[current.id]
              const reveal = mode === 'learn' && picked !== undefined
              const cls = reveal
                ? (oi === current.answer ? 'correct' : oi === picked ? 'wrong' : '')
                : (picked === oi ? 'selected' : '')
              return (
                <button
                  key={opt}
                  type="button"
                  disabled={reveal}
                  className={'neet-option-btn ' + cls}
                  onClick={() => pickOption(current.id, oi)}
                >
                  <span>{String.fromCharCode(65 + oi)}.</span> {opt}
                </button>
              )
            })}
          </div>

          {mode === 'learn' && answers[current.id] !== undefined && (
            <div className="lab-result" role="status">
              <strong>{answers[current.id] === current.answer ? 'Correct (+4 marks)' : 'Incorrect (−1 mark)'}</strong>
              <p>{current.explanation}</p>
            </div>
          )}

          <div className="neet-actions-row" style={{ justifyContent: 'space-between' }}>
            <button type="button" className="outline-button" disabled={index === 0} onClick={() => setIndex(i => i - 1)}>Previous</button>
            <div className="neet-actions-row">
              {index < pool.length - 1 && (
                <button type="button" className="outline-button" onClick={() => setIndex(i => i + 1)}>Next</button>
              )}
              {mode === 'exam' && (
                <button type="button" className="primary-button" onClick={submitExam}>Submit Exam ({Object.keys(answers).length}/{pool.length})</button>
              )}
            </div>
          </div>
        </section>
      )}
    </div>
  )
}
