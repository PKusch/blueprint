import { useEffect, useMemo, useRef, useState } from 'react'
import { QUESTIONS } from './data/questions.js'
import { skillById, DOMAINS } from './data/exam.js'
import { ideaForSkill } from './data/concepts.js'
import { nextQuestions, missed } from './progress.js'
import { arrange, keyToOption } from './arrange.js'

const MISSED = -1 // a choice in the area list, next to the seven areas

export default function Quiz({ progress, onAnswer, onlySkill, onClearSkill, onDiagram, onIdea, startMissed = false, onClear }) {
  const [domain, setDomain] = useState(startMissed ? MISSED : 0)
  const missedNow = missed(progress, QUESTIONS).length
  const pool = useMemo(() => {
    let qs = QUESTIONS
    if (onlySkill) qs = qs.filter((q) => q.skill === onlySkill)
    else if (domain === MISSED) qs = missed(progress, qs)
    else if (domain) qs = qs.filter((q) => skillById[q.skill].domain === domain)
    return nextQuestions(progress, qs)
    // The order is fixed when the filter changes, not after every answer.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [onlySkill, domain])
  const [index, setIndex] = useState(0)
  const [picked, setPicked] = useState(null)
  const q = pool[index % Math.max(pool.length, 1)]

  const card = useRef(null)
  const nextButton = useRef(null)
  const byKey = useRef(false)
  // A to D (or 1 to 4) picks an answer. Enter then goes on, because the Next button has the focus.
  useEffect(() => {
    const press = (e) => {
      if (e.metaKey || e.ctrlKey || e.altKey || /^(SELECT|INPUT|TEXTAREA)$/.test(e.target.tagName)) return
      const i = keyToOption(e.key)
      if (i < 0 || picked !== null) return
      byKey.current = true
      card.current?.querySelectorAll('.options button')[i]?.click()
    }
    window.addEventListener('keydown', press)
    return () => window.removeEventListener('keydown', press)
  }, [picked])
  useEffect(() => {
    if (picked !== null && byKey.current) nextButton.current?.focus()
    byKey.current = false
  }, [picked])

  if (!q) return <p>No questions here yet.</p>
  const skill = skillById[q.skill]
  const idea = ideaForSkill(q.skill)
  const shown = arrange(q)
  const done = picked !== null

  const choose = (i) => {
    if (done) return
    setPicked(i)
    onAnswer(q.id, i === shown.answer)
  }
  const next = () => {
    setPicked(null)
    setIndex(index + 1)
  }

  return (
    <section aria-labelledby="quiz-title" className="quiz">
      <h2 id="quiz-title">Practice by area</h2>
      {onlySkill ? (
        <p className="lede">Only: <strong>{skillById[onlySkill].question}</strong> <button type="button" className="link" onClick={onClearSkill}>Show all questions</button></p>
      ) : (
        <label className="filter">Area:{' '}
          <select value={domain} onChange={(e) => { setDomain(Number(e.target.value)); setIndex(0); setPicked(null) }}>
            <option value={0}>All seven areas</option>
            <option value={MISSED} disabled={!missedNow && domain !== MISSED}>Only the ones I got wrong ({missedNow})</option>
            {DOMAINS.map((d) => <option key={d.id} value={d.id}>{d.id}. {d.plain}</option>)}
          </select>
        </label>
      )}
      <p className="muted">Question {(index % pool.length) + 1} of {pool.length}. Ones you got wrong come back first. On a keyboard, press A to D to answer and Enter to go on.</p>

      <article className="question" ref={card}>
        <p className="kicker">Domain {skill.domain} · {skill.question}</p>
        <p className="stem">{q.stem}</p>
        <ol className="options" type="A">
          {shown.options.map((o, i) => {
            const state = !done ? '' : i === shown.answer ? 'correct' : i === picked ? 'wrong' : 'dim'
            return (
              <li key={i}>
                <button type="button" className={state} onClick={() => choose(i)} disabled={done && i !== picked && i !== shown.answer} aria-pressed={picked === i}>
                  {o}
                </button>
              </li>
            )
          })}
        </ol>
        {done && (
          <div className={`verdict ${picked === shown.answer ? 'right' : 'risky'}`} role="status">
            <p className="big">{picked === shown.answer ? 'Correct.' : 'Not quite.'}</p>
            <p>{q.why}</p>
            <p className="source">Skill: <em>{skill.name}</em>{q.source && <> · <a href={q.source} target="_blank" rel="noreferrer">Claude docs</a></>}</p>
            <div className="actions">
              <button type="button" ref={nextButton} onClick={next}>Next question</button>
              {idea && <button type="button" className="secondary" onClick={() => onIdea(idea.id)}>Read the idea: {idea.title}</button>}
              {q.diagram && <button type="button" className="secondary" onClick={() => onDiagram(q.diagram)}>See it as a diagram</button>}
            </div>
          </div>
        )}
      </article>
      <ClearAnswers count={Object.keys(progress.answers).length} onClear={onClear} />
    </section>
  )
}

// Two clicks, so that nobody loses their progress by accident.
function ClearAnswers({ count, onClear }) {
  const [asking, setAsking] = useState(false)
  if (!count) return null
  if (!asking) return <p><button type="button" className="link" onClick={() => setAsking(true)}>Clear my answers and start again</button></p>
  return (
    <p role="alert">This removes your answers to {count} {count === 1 ? 'question' : 'questions'}. It cannot be undone.{' '}
      <button type="button" className="link" onClick={onClear}>Yes, clear them</button>{' '}
      <button type="button" className="link" onClick={() => setAsking(false)}>Keep them</button>
    </p>
  )
}
