import { BarChart3, CheckCircle2, GraduationCap, Target } from 'lucide-react'
import { chaptersByUnit, getChapter, neetQuestions, neetUnits, officialChapters } from '../../modules/neet/syllabus'
import { useStudy } from '../../modules/lab/study'
import './neet.css'

interface Props {
  onOpenChapter: (chapterId: string) => void
  onOpenPractice: (chapterId?: string) => void
}

export default function NeetProgress({ onOpenChapter, onOpenPractice }: Props) {
  const { completedChapters, wrongQuestions, masteredQuestions, testHistory } = useStudy()
  const totalAttempted = masteredQuestions.length + wrongQuestions.length
  const accuracy = totalAttempted > 0 ? Math.round((masteredQuestions.length / totalAttempted) * 100) : 0

  const weakChapters = officialChapters.filter(ch =>
    neetQuestions.some(q => q.chapterId === ch.id && wrongQuestions.includes(q.id)),
  )

  return (
    <div className="neet-page">
      <section className="neet-hero">
        <div>
          <span className="eyebrow">LEARNING ANALYTICS</span>
          <h1>NEET Progress & Weak Areas</h1>
          <p>Track chapter completion across all 10 NMC units, question accuracy, and recent mock exam performance.</p>
        </div>
      </section>

      <section className="neet-stat-grid">
        <article className="neet-card">
          <h3><CheckCircle2 size={17} /> Chapters completed</h3>
          <div className="neet-stat-num">{completedChapters.length} / {officialChapters.length}</div>
        </article>
        <article className="neet-card">
          <h3><GraduationCap size={17} /> Questions mastered</h3>
          <div className="neet-stat-num">{masteredQuestions.length}</div>
        </article>
        <article className="neet-card">
          <h3><Target size={17} /> Overall accuracy</h3>
          <div className="neet-stat-num">{accuracy}%</div>
        </article>
        <article className="neet-card">
          <h3><BarChart3 size={17} /> Exams logged</h3>
          <div className="neet-stat-num">{testHistory.length}</div>
        </article>
      </section>

      <section className="neet-card">
        <h3>Unit-wise syllabus completion</h3>
        {neetUnits.map(unit => {
          const list = chaptersByUnit(unit.id)
          const done = list.filter(c => completedChapters.includes(c.id)).length
          const pct = list.length ? Math.round((done / list.length) * 100) : 0
          return (
            <div key={unit.id} style={{ display: 'grid', gap: 5 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13 }}>
                <span><strong>Unit {unit.number}: {unit.title}</strong> <small className="lab-muted">(Class {unit.classLevel})</small></span>
                <span>{done}/{list.length} chapters ({pct}%)</span>
              </div>
              <div className="neet-progress-bar"><i style={{ width: `${pct}%` }} /></div>
            </div>
          )
        })}
      </section>

      <section className="neet-two-col">
        <article className="neet-card">
          <h3>Weak areas to revise</h3>
          {weakChapters.length ? weakChapters.map(ch => (
            <div key={ch.id} className="saved-row">
              <span>Ch. {ch.number}: {ch.title}</span>
              <div className="neet-actions-row">
                <button type="button" className="outline-button compact-btn" onClick={() => onOpenChapter(ch.id)}>Study</button>
                <button type="button" className="primary-button compact-btn" onClick={() => onOpenPractice(ch.id)}>Practice</button>
              </div>
            </div>
          )) : <p className="lab-muted">No weak chapters flagged yet. Complete chapter checks or exams to surface weak topics.</p>}
        </article>

        <article className="neet-card">
          <h3>Recent exam history</h3>
          {testHistory.length ? (
            <table className="neet-table">
              <thead><tr><th>Test</th><th>Date</th><th>Score</th><th>Accuracy</th></tr></thead>
              <tbody>
                {testHistory.slice(0, 8).map(t => {
                  const ch = t.chapterId ? getChapter(t.chapterId) : undefined
                  const acc = t.correct + t.wrong > 0 ? Math.round((t.correct / (t.correct + t.wrong)) * 100) : 0
                  return (
                    <tr key={t.id}>
                      <td>{ch ? `Ch. ${ch.number}: ${ch.title}` : t.title}</td>
                      <td>{t.date}</td>
                      <td><strong>{t.score}/{t.maxScore}</strong></td>
                      <td>{acc}%</td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          ) : <p className="lab-muted">Submit an Exam Mode test in Practice to record your score history here.</p>}
        </article>
      </section>
    </div>
  )
}
