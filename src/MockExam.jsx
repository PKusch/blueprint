import { useEffect, useState } from 'react'
import { QUESTIONS } from './data/questions.js'
import { EXAM, skillById } from './data/exam.js'
import { ideaForSkill } from './data/concepts.js'
import { arrange, keyToOption } from './arrange.js'
import { buildMock, loadLast, saveLast, loadScores, addScore, scoreMock, timeLimit, clock } from './mock.js'

const size = Math.min(EXAM.questions, QUESTIONS.length)

export default function MockExam({ onFinish, onPractise, onIdea }) {
  const [paper, setPaper] = useState(null)
  const [picks, setPicks] = useState({})
  const [marked, setMarked] = useState(new Set()) // questions to come back to
  const [at, setAt] = useState(0)
  const [left, setLeft] = useState(0)
  const [asking, setAsking] = useState(false) // true while we ask about blank or marked questions
  const [result, setResult] = useState(null)
  const [onlyMissed, setOnlyMissed] = useState(false)
  const [scores, setScores] = useState(() => loadScores())

  useEffect(() => {
    if (!paper || result) return undefined
    const id = setInterval(() => setLeft((s) => s - 1), 1000)
    return () => clearInterval(id)
  }, [paper, result])

  const finish = () => {
    const r = scoreMock(paper, picks)
    setResult(r)
    setScores(addScore(r, new Date().toLocaleDateString('sv'))) // sv writes 2026-12-26, in local time
    // Only answered questions count towards progress; a blank is not a wrong answer.
    onFinish(r.results.filter((x) => x.answered).map((x) => [x.id, x.ok]))
  }
  useEffect(() => { if (paper && !result && left <= 0) finish() }) // time is up

  // A to D (or 1 to 4) picks an answer, and the arrow keys move between questions.
  useEffect(() => {
    if (!paper || result) return undefined
    const press = (e) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return
      const i = keyToOption(e.key)
      if (i >= 0) setPicks((p) => ({ ...p, [paper[at].id]: i }))
      else if (e.key === 'ArrowRight') setAt(Math.min(at + 1, paper.length - 1))
      else if (e.key === 'ArrowLeft') setAt(Math.max(at - 1, 0))
    }
    window.addEventListener('keydown', press)
    return () => window.removeEventListener('keydown', press)
  }, [paper, result, at])

  const start = () => {
    const p = buildMock(QUESTIONS, Math.random, size, loadLast())
    saveLast(p)
    setPaper(p); setLeft(timeLimit(p.length)); setPicks({}); setMarked(new Set()); setAsking(false); setOnlyMissed(false); setAt(0)
  }

  if (!paper) {
    return (
      <section className="mock-start">
        <h3>Timed practice exam</h3>
        <p>{size} questions in {Math.round(timeLimit(size) / 60)} minutes, the same as the real exam. They are drawn from all {QUESTIONS.length}, starting with ones that were not in your last mock exam, and each area gets its share of the marks.
          No answers are shown until you hand in, as on the day. On a keyboard, press A to D to answer and the arrow keys to move.</p>
        <button type="button" onClick={start}>Start the clock</button>
        {scores.length > 0 && (
          <>
            <h4>Your last {scores.length === 1 ? 'try' : `${scores.length} tries`}</h4>
            <ul className="past">
              {scores.map((s, i) => <li key={i}>{new Date(`${s.date}T12:00`).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}: {s.correct} of {s.total} ({Math.round((s.correct / s.total) * 100)}%)</li>)}
            </ul>
          </>
        )}
      </section>
    )
  }

  if (result) {
    return (
      <section className="mock-result" aria-live="polite">
        <h3>You scored {result.correct} of {result.total} ({result.percent}%)</h3>
        <p className="muted">The real exam reports a scaled score where 720 passes. That is not the same as 72% correct, so use this to find weak areas, not to predict a pass.</p>
        <div className="bars">
          {result.byDomain.map((d) => (
            <div key={d.domain} className="bar-row">
              <span className="bar-label">{d.domain}. {d.name}</span>
              <span className="bar"><span style={{ width: `${(d.correct / d.total) * 100}%` }} className={d.correct === d.total ? 'full' : d.correct === 0 ? 'none' : ''} /></span>
              <span className="bar-num">{d.correct}/{d.total}</span>
            </div>
          ))}
        </div>
        {result.results.some((r) => r.answered && !r.ok) && (
          <div className="actions"><button type="button" onClick={onPractise}>Practise the ones you got wrong</button></div>
        )}
        <h4>Review</h4>
        {result.correct > 0 && result.correct < result.total && (
          <label className="filter"><input type="checkbox" checked={onlyMissed} onChange={(e) => setOnlyMissed(e.target.checked)} /> Show only wrong and blank answers</label>
        )}
        <ol className="review">
          {paper.map((q, i) => {
            const r = result.results.find((x) => x.id === q.id)
            if (onlyMissed && r.ok) return null
            const shown = arrange(q)
            return (
              <li key={q.id} value={i + 1} className={r.ok ? 'ok' : 'miss'}>
                <p><strong>{r.ok ? '✓' : r.answered ? '✗' : '—'}</strong> {q.stem}</p>
                {!r.ok && <p className="muted">Right answer: {shown.options[shown.answer]}</p>}
                {!r.ok && <p className="muted">{q.why} <button type="button" className="link" onClick={() => onIdea(ideaForSkill(q.skill).id)}>Read the idea: {ideaForSkill(q.skill).title}</button></p>}
              </li>
            )
          })}
        </ol>
        <button type="button" onClick={() => { setPaper(null); setResult(null) }}>Try again</button>
      </section>
    )
  }

  const toggleMark = (id) => setMarked((m) => {
    const next = new Set(m)
    if (!next.delete(id)) next.add(id)
    return next
  })
  const blank = paper.filter((x) => picks[x.id] === undefined)
  const handIn = () => { if (blank.length || marked.size) setAsking(true); else finish() }
  const q = paper[at]
  const shown = arrange(q)
  return (
    <section className="mock">
      <div className="mock-bar">
        <span>Question {at + 1} of {paper.length}</span>
        <span className={left < 120 ? 'clock low' : 'clock'} aria-label={`Time left ${clock(left)}`}>⏱ {clock(left)}</span>
        <span>{Object.keys(picks).length} answered</span>
      </div>
      <article className="question">
        <p className="kicker">Domain {skillById[q.skill].domain}</p>
        <p className="stem">{q.stem}</p>
        <ol className="options" type="A">
          {shown.options.map((o, i) => (
            <li key={i}><button type="button" aria-pressed={picks[q.id] === i} className={picks[q.id] === i ? 'chosen' : ''} onClick={() => setPicks({ ...picks, [q.id]: i })}>{o}</button></li>
          ))}
        </ol>
      </article>
      <div className="actions">
        <button type="button" className="secondary" disabled={at === 0} onClick={() => setAt(at - 1)}>Back</button>
        {at < paper.length - 1
          ? <button type="button" onClick={() => setAt(at + 1)}>Next</button>
          : <button type="button" onClick={handIn}>Hand in</button>}
        <button type="button" className="secondary" aria-pressed={marked.has(q.id)} onClick={() => toggleMark(q.id)}>{marked.has(q.id) ? 'Remove the mark' : 'Mark to come back'}</button>
        {at < paper.length - 1 && <button type="button" className="secondary" onClick={handIn}>Hand in now</button>}
      </div>
      {asking && (
        <p role="alert">Not answered: {blank.length}. Marked to come back: {marked.size}.{' '}
          <button type="button" className="link" onClick={finish}>Hand in anyway</button>{' '}
          <button type="button" className="link" onClick={() => { const first = paper.findIndex((x) => picks[x.id] === undefined || marked.has(x.id)); if (first >= 0) setAt(first); setAsking(false) }}>Go to the first one</button>
        </p>
      )}
      <nav className="jump" aria-label="Jump to a question">
        {paper.map((x, i) => (
          <button key={x.id} type="button" aria-current={i === at ? 'true' : undefined} className={`${picks[x.id] !== undefined ? 'done' : ''} ${marked.has(x.id) ? 'marked' : ''}`} aria-label={`Question ${i + 1}${picks[x.id] !== undefined ? ', answered' : ''}${marked.has(x.id) ? ', marked' : ''}`} onClick={() => setAt(i)}>{i + 1}</button>
        ))}
      </nav>
    </section>
  )
}
