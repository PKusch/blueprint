import { useState } from 'react'
import { STEPS, assess, BEST, MINUTES_PER_GATE } from './gates.js'

const EFFECT_WORDS = { none: 'Changes nothing', reversible: 'Can be undone', irreversible: 'Cannot be undone', outbound: 'Sends a message out' }

export default function GateDiagram() {
  const [gates, setGates] = useState(() => new Set(STEPS.map((s) => s.id)))
  const [lockEmail, setLockEmail] = useState(false)
  const [askWhenUnsure, setAskWhenUnsure] = useState(false)
  const result = assess({ gates, lockEmail, askWhenUnsure })

  const toggle = (id) => {
    const next = new Set(gates)
    next.has(id) ? next.delete(id) : next.add(id)
    setGates(next)
  }
  const reset = (setup) => {
    setGates(new Set(setup.gates))
    setLockEmail(setup.lockEmail)
    setAskWhenUnsure(setup.askWhenUnsure)
  }

  return (
    <section aria-labelledby="gates-title" className="diagram">
      <h2 id="gates-title">Where must a person say yes?</h2>
      <p className="lede">
        A hotel booking agent works through six steps. Right now a person approves every one, and guests wait.
        Click a step to add or remove its approval. Aim for the fewest approvals that still leave nothing dangerous open.
      </p>

      <ol className="flow">
        {STEPS.map((s) => {
          const gated = gates.has(s.id)
          const flagged = result.problems.some((p) => p.step === s.id)
          const wasted = result.waits.some((w) => w.step === s.id)
          return (
            <li key={s.id} className={`step ${s.effect}${flagged ? ' flagged' : ''}${wasted ? ' wasted' : ''}`}>
              <button type="button" aria-pressed={gated} onClick={() => toggle(s.id)}>
                <span className="gate" aria-hidden="true">{gated ? '✋' : '→'}</span>
                <span className="step-label">{s.label}</span>
                <span className="effect">{EFFECT_WORDS[s.effect]}</span>
                <span className="state">{gated ? 'A person approves' : 'Runs on its own'}</span>
              </button>
              <p className="note">{s.note}</p>
            </li>
          )
        })}
      </ol>

      <fieldset className="switches">
        <legend>Other controls</legend>
        <label><input type="checkbox" checked={lockEmail} onChange={(e) => setLockEmail(e.target.checked)} /> Code only lets the confirmation go to the email address already on the booking</label>
        <label><input type="checkbox" checked={askWhenUnsure} onChange={(e) => setAskWhenUnsure(e.target.checked)} /> Also ask a person whenever Claude says it is unsure</label>
      </fieldset>

      <div className={`verdict ${result.verdict}`} role="status">
        <p className="big">
          {result.verdict === 'right' && 'Right balance: safe, and no needless waiting.'}
          {result.verdict === 'slow' && 'Safe, but slower than it needs to be.'}
          {result.verdict === 'risky' && 'Something dangerous is left open.'}
        </p>
        <p>Waiting added per booking: about {result.delayMinutes} minutes ({gates.size} approval{gates.size === 1 ? '' : 's'} × {MINUTES_PER_GATE} min, an illustrative figure).</p>
        {result.problems.length > 0 && <ul>{result.problems.map((p) => <li key={p.step + p.text}>⚠️ {p.text}</li>)}</ul>}
        {result.waits.length > 0 && <ul>{result.waits.map((w) => <li key={w.step + w.text}>⏳ {w.text}</li>)}</ul>}
      </div>

      <div className="actions">
        <button type="button" className="secondary" onClick={() => reset({ gates: STEPS.map((s) => s.id), lockEmail: false, askWhenUnsure: false })}>Start again</button>
        <button type="button" className="secondary" onClick={() => reset(BEST)}>Show an answer</button>
      </div>

      <aside className="takeaway">
        <h3>What to remember</h3>
        <ul>
          <li>Put the approval where a mistake cannot be undone and the stakes are high.</li>
          <li>Steps that only read, or can be undone, should not wait for a person.</li>
          <li>A rule enforced in code (only the address on file) can replace a person's check.</li>
          <li>Claude saying it feels sure is not a lock on an irreversible step.</li>
        </ul>
        <p className="source">Exam guide skills: <em>Human-in-the-Loop Checkpoints</em> and <em>Task Delegation Between Claude and Humans</em>.</p>
      </aside>
    </section>
  )
}
