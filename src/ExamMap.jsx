import { ideaForSkill } from './data/concepts.js'
import { useEffect, useRef, useState } from 'react'
import { DOMAINS, skillsIn, skillById } from './data/exam.js'
import { QUESTIONS } from './data/questions.js'
import { skillStatus } from './progress.js'

const STATUS_WORDS = { new: 'Not tried yet', shaky: 'Needs another look', solid: 'Got it' }

// The whole exam on one screen: each domain is a block whose width is its share
// of the exam, and each skill inside it is a tile coloured by how well it is known.
export default function ExamMap({ progress, onPractise, onDiagram, onIdea, initialOpen = null }) {
  const [open, setOpen] = useState(initialOpen)
  const skill = open ? skillById[open] : null
  const idea = open ? ideaForSkill(open) : null
  const card = useRef(null)
  // The card sits below the map; bring it into view when a skill is picked.
  useEffect(() => { if (open) card.current?.scrollIntoView?.({ block: 'nearest', behavior: 'smooth' }) }, [open])

  return (
    <section aria-labelledby="map-title">
      <p className="kicker">Step 2 of 3</p>
      <h2 id="map-title">The exam on one page</h2>
      <p className="lede">
        Seven areas, 39 skills. Each block is as wide as its share of the scored questions.
        Pick a skill to see what it means in plain words.
      </p>
      <ul className="legend" aria-label="Colour key">
        {Object.entries(STATUS_WORDS).map(([k, v]) => (
          <li key={k}><span className={`dot ${k}`} aria-hidden="true" /> {v}</li>
        ))}
      </ul>

      <div className="map" role="list">
        {DOMAINS.map((d) => (
          <div key={d.id} role="listitem" className="domain" style={{ flexGrow: d.weight, flexBasis: `${d.weight * 9}px` }}>
            <div className="domain-head">
              <span className="weight">{d.weight}%</span>
              <h3>{d.plain}</h3>
              <span className="official">Domain {d.id}: {d.name}</span>
            </div>
            <div className="tiles">
              {skillsIn(d.id).map((s) => {
                const st = skillStatus(progress, QUESTIONS, s.id)
                return (
                  <button
                    key={s.id}
                    type="button"
                    className={`tile ${st}`}
                    aria-pressed={open === s.id}
                    aria-label={`${s.question} ${STATUS_WORDS[st]}.`}
                    onClick={() => setOpen(open === s.id ? null : s.id)}
                  >
                    {s.question}
                  </button>
                )
              })}
            </div>
          </div>
        ))}
      </div>

      {skill && (
        <article className="skill-card" aria-live="polite" ref={card}>
          <p className="kicker">Domain {skill.domain} · {STATUS_WORDS[skillStatus(progress, QUESTIONS, skill.id)]}</p>
          <h3>{skill.question}</h3>
          <p>{skill.plain}</p>
          <p className="official">The exam guide calls this skill: <em>{skill.name}</em></p>
          <div className="actions">
            {QUESTIONS.some((q) => q.skill === skill.id) && (
              <button type="button" onClick={() => onPractise(skill.id)}>Practise this skill</button>
            )}
            {idea && <button type="button" className="secondary" onClick={() => onIdea(idea.id)}>Read the idea: {idea.title}</button>}
            {QUESTIONS.filter((q) => q.skill === skill.id && q.diagram).slice(0, 1).map((q) => (
              <button key={q.id} type="button" className="secondary" onClick={() => onDiagram(q.diagram)}>See it as a diagram</button>
            ))}
          </div>
          {!QUESTIONS.some((q) => q.skill === skill.id) && (
            <p className="muted">No practice question for this skill yet.</p>
          )}
        </article>
      )}
    </section>
  )
}
