import { useMemo, useState } from 'react'
import { Bookmark, Layers, RotateCcw } from 'lucide-react'
import { getAtlasPart, type AtlasPart } from '../../core/catalog'
import { getTopic, type LabTopic } from '../../modules/lab/catalog'
import { neetQuestions, officialChapters } from '../../modules/neet/syllabus'
import { useStudy } from '../../modules/lab/study'
import './neet.css'

interface Props {
  onOpenAtlasPart: (part: AtlasPart) => void
  onOpenLabTopic: (id: LabTopic['id']) => void
}

export default function NeetRevision({ onOpenAtlasPart, onOpenLabTopic }: Props) {
  const { wrongQuestions, recordQuestionResult, saved, toggleSaved, notes } = useStudy()
  const [tab, setTab] = useState<'wrong' | 'flashcards' | 'saved'>('wrong')
  const [cardIndex, setCardIndex] = useState(0)
  const [flipped, setFlipped] = useState(false)
  const [pickedMap, setPickedMap] = useState<Record<string, number>>({})

  const missed = useMemo(() => neetQuestions.filter(q => wrongQuestions.includes(q.id)), [wrongQuestions])
  const cards = useMemo(
    () => officialChapters.flatMap(ch => ch.keyTerms.map(k => ({ ...k, chapterTitle: `Ch. ${ch.number}: ${ch.title}` }))),
    [],
  )
  const activeCard = cards[cardIndex % Math.max(1, cards.length)]
  const noteEntries = Object.entries(notes).filter(([, v]) => v.trim())

  return (
    <div className="neet-page">
      <section className="neet-hero">
        <div>
          <span className="eyebrow">SMART REVISION HUB</span>
          <h1>Revision & Recall</h1>
          <p>Clear your missed questions, drill high-yield NCERT terminology flashcards, and revisit saved anatomy notes.</p>
        </div>
      </section>

      <div className="inspector-tabs" role="tablist" aria-label="Revision sections" style={{ background: '#fff', borderRadius: 10, border: '1px solid var(--line)' }}>
        <button type="button" role="tab" aria-selected={tab === 'wrong'} className={tab === 'wrong' ? 'active' : ''} onClick={() => setTab('wrong')}>
          <RotateCcw size={15} /> Wrong Answers ({missed.length})
        </button>
        <button type="button" role="tab" aria-selected={tab === 'flashcards'} className={tab === 'flashcards' ? 'active' : ''} onClick={() => setTab('flashcards')}>
          <Layers size={15} /> Flashcards ({cards.length})
        </button>
        <button type="button" role="tab" aria-selected={tab === 'saved'} className={tab === 'saved' ? 'active' : ''} onClick={() => setTab('saved')}>
          <Bookmark size={15} /> Bookmarks & Notes ({saved.length + noteEntries.length})
        </button>
      </div>

      {tab === 'wrong' && (
        missed.length ? missed.map(q => {
          const picked = pickedMap[q.id]
          return (
            <article key={q.id} className="neet-question-card">
              <p><strong>{q.prompt}</strong></p>
              {q.options.map((opt, oi) => (
                <button
                  key={opt}
                  type="button"
                  disabled={picked !== undefined}
                  className={'neet-option-btn ' + (picked !== undefined ? (oi === q.answer ? 'correct' : oi === picked ? 'wrong' : '') : '')}
                  onClick={() => {
                    setPickedMap(p => ({ ...p, [q.id]: oi }))
                    if (oi === q.answer) recordQuestionResult(q.id, true)
                  }}
                >
                  <span>{String.fromCharCode(65 + oi)}.</span> {opt}
                </button>
              ))}
              {picked !== undefined && <p className="lab-muted">{q.explanation}</p>}
            </article>
          )
        }) : (
          <section className="neet-card"><p className="lab-muted">No incorrect questions queued. Missed items from Quick Check and Practice automatically appear here.</p></section>
        )
      )}

      {tab === 'flashcards' && activeCard && (
        <section className="neet-card">
          <span className="eyebrow">{activeCard.chapterTitle} · {(cardIndex % cards.length) + 1} / {cards.length}</span>
          <button type="button" className="flashcard" onClick={() => setFlipped(f => !f)}>
            <strong>{flipped ? activeCard.definition : activeCard.term}</strong>
            <span>{flipped ? 'Click to show term' : 'Click to reveal NCERT definition'}</span>
          </button>
          <div className="neet-actions-row">
            <button type="button" className="outline-button" onClick={() => { setCardIndex(i => (i - 1 + cards.length) % cards.length); setFlipped(false) }}>Previous</button>
            <button type="button" className="primary-button" onClick={() => { setCardIndex(i => (i + 1) % cards.length); setFlipped(false) }}>Next card</button>
          </div>
        </section>
      )}

      {tab === 'saved' && (
        <section className="neet-two-col">
          <article className="neet-card">
            <h3>Bookmarks</h3>
            {saved.length ? saved.map(item => (
              <div key={item.kind + item.id} className="saved-row">
                <button type="button" onClick={() => {
                  if (item.kind === 'lab') { const t = getTopic(item.id); if (t) onOpenLabTopic(t.id) }
                  else { const p = getAtlasPart(item.id); if (p) onOpenAtlasPart(p) }
                }}>
                  {item.title} <small>{item.kind === 'atlas' ? '3D Anatomy' : '3D Lab'}</small>
                </button>
                <button type="button" aria-label={'Remove ' + item.title} className="icon-button" onClick={() => toggleSaved(item)}>
                  <Bookmark size={16} fill="currentColor" />
                </button>
              </div>
            )) : <p className="lab-muted">Bookmark any 3D structure or interactive lab topic to save it here.</p>}
          </article>
          <article className="neet-card">
            <h3>Personal notes</h3>
            {noteEntries.length ? noteEntries.map(([key, note]) => (
              <div key={key} className="note-preview">
                <strong>{key.split(':')[1]}</strong>
                <p>{note}</p>
              </div>
            )) : <p className="lab-muted">Notes written on anatomy models or lab topics appear here.</p>}
          </article>
        </section>
      )}
    </div>
  )
}
