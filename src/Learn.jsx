import { useEffect, useRef } from 'react'
import { CONCEPTS, PARTS, conceptById } from './data/concepts.js'
import { SOURCE_NAMES } from './data/sources.js'
import { skillById } from './data/exam.js'
import { PICTURES } from './Pictures.jsx'

export default function Learn({ open, onOpen, onSkill, onDiagram, seen }) {
  const top = useRef(null)
  const shown = useRef(open)
  // Go to the top when another idea opens, but leave the menu in view on arrival.
  useEffect(() => {
    if (shown.current === open) return
    shown.current = open
    top.current?.scrollIntoView?.({ block: 'start' })
  }, [open])

  if (!open) {
    return (
      <section aria-labelledby="learn-title" ref={top}>
        <p className="kicker">Step 1 of 3</p>
        <h2 id="learn-title">Learn the ideas</h2>
        <p className="lede">{CONCEPTS.length} ideas sit under the questions in the exam. Each one has a picture, the idea in plain words, and why an architect needs it. Take them in order: each builds on the one before.</p>
        {PARTS.map((part) => (
          <div key={part.title}>
            <h3 className="part">{part.title}</h3>
            <ol className="concepts" start={CONCEPTS.indexOf(part.ideas[0]) + 1}>
              {part.ideas.map((c) => {
                const Pic = PICTURES[c.picture]
                return (
                  <li key={c.id}>
                    <button type="button" onClick={() => onOpen(c.id)} className={seen.has(c.id) ? 'seen' : ''}>
                      <span className="thumb" aria-hidden="true"><Pic /></span>
                      <span className="num">{CONCEPTS.indexOf(c) + 1}</span>
                      <strong>{c.title}</strong>
                      <span>{c.oneLine}</span>
                      {seen.has(c.id) && <span className="tick">Read ✓</span>}
                    </button>
                  </li>
                )
              })}
            </ol>
          </div>
        ))}
      </section>
    )
  }

  const c = conceptById[open]
  const i = CONCEPTS.indexOf(c)
  const Pic = PICTURES[c.picture]
  const prev = CONCEPTS[i - 1]
  const next = CONCEPTS[i + 1]
  return (
    <article className="concept" aria-labelledby="concept-title" ref={top}>
      <button type="button" className="link" onClick={() => onOpen(null)}>← All {CONCEPTS.length} ideas</button>
      <p className="kicker">Idea {i + 1} of {CONCEPTS.length}</p>
      <h2 id="concept-title">{c.title}</h2>
      <p className="one-line">{c.oneLine}</p>
      <figure className="big-picture"><Pic /></figure>
      <div className="concept-grid">
        <section>
          <h3>In plain words</h3>
          {c.plain.map((p) => <p key={p}>{p}</p>)}
        </section>
        <aside>
          <div className="callout like"><h3>Think of it like</h3><p>{c.like}</p></div>
          <div className="callout why"><h3>Why an architect needs this</h3><p>{c.why}</p></div>
          <div className="callout watch"><h3>Exam trap</h3><p>{c.watch}</p></div>
        </aside>
      </div>
      {c.diagram && <div className="actions"><button type="button" onClick={() => onDiagram(c.diagram)}>Try it in a diagram</button></div>}
      <section className="where">
        <h3>Where it comes up in the exam</h3>
        <div className="chips">
          {c.skills.map((id) => (
            <button key={id} type="button" onClick={() => onSkill(id)}>
              <span className="chip-domain">Domain {skillById[id].domain}</span> {skillById[id].question}
            </button>
          ))}
        </div>
      </section>
      <p className="source">Checked against: {c.sources.map((u, k) => <span key={u}>{k > 0 && ', '}<a href={u} target="_blank" rel="noreferrer">{SOURCE_NAMES[u]}</a></span>)} ({c.checked ?? '21 December 2026'}).</p>
      <div className="actions pager">
        {prev ? <button type="button" className="secondary" onClick={() => onOpen(prev.id)}>← {prev.title}</button> : <span />}
        {next ? <button type="button" onClick={() => onOpen(next.id)}>Next: {next.title} →</button> : <button type="button" onClick={() => onSkill(null)}>Go to step 2: study the exam →</button>}
      </div>
    </article>
  )
}
