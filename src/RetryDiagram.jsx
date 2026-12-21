import { useState } from 'react'
import { simulate, FIXES } from './retry.js'

export default function RetryDiagram() {
  const [fix, setFix] = useState('none')
  const [slow, setSlow] = useState(12)
  const run = simulate(fix, slow)
  const chosen = FIXES.find((f) => f.id === fix)
  const span = Math.max(slow, run.timeout) + 2

  return (
    <section aria-labelledby="retry-title" className="diagram">
      <h2 id="retry-title">Why did the guest get booked twice?</h2>
      <p className="lede">
        A travel agent books rooms through a hotel's booking tool. On a busy day the hotel is slow to reply.
        The room gets booked, but the agent's code stops waiting and tries again. Pick a fix and watch what happens.
      </p>

      <div className="fixes" role="group" aria-label="Choose a fix">
        {FIXES.map((f) => (
          <button key={f.id} type="button" aria-pressed={fix === f.id} onClick={() => setFix(f.id)}>{f.label}</button>
        ))}
      </div>

      <label className="slider">
        How long the hotel takes to reply: <strong>{slow} seconds</strong>
        <input type="range" min="4" max="30" value={slow} onChange={(e) => setSlow(Number(e.target.value))} />
      </label>

      <div className="lanes" aria-hidden="true">
        {['agent', 'hotel'].map((who) => (
          <div key={who} className="lane">
            <span className="lane-name">{who === 'agent' ? 'Agent' : 'Hotel'}</span>
            <div className="track">
              {who === 'agent' && <span className="timeout" style={{ left: `${(run.timeout / span) * 100}%` }}>gives up at {run.timeout}s</span>}
              {run.events.filter((e) => e.who === who).map((e, i) => (
                <span key={i} className={`blip${/Booking #2/.test(e.text) ? ' bad' : ''}`} style={{ left: `${(e.t / span) * 100}%` }} />
              ))}
            </div>
          </div>
        ))}
      </div>

      <ol className="events">
        {run.events.map((e, i) => (
          <li key={i} className={/Booking #2/.test(e.text) ? 'bad' : ''}>
            <span className="when">{e.t}s</span> <strong>{e.who === 'agent' ? 'Agent' : 'Hotel'}:</strong> {e.text}
          </li>
        ))}
      </ol>

      <div className={`verdict ${run.verdict === 'ok' ? 'right' : 'risky'}`} role="status">
        <p className="big">{run.bookings === 1 ? 'One booking. Correct.' : `${run.bookings} bookings for one guest.`}</p>
        <p>{chosen.lesson}</p>
      </div>

      <aside className="takeaway">
        <h3>What to remember</h3>
        <ul>
          <li>A timeout does not mean the action failed. It may have finished.</li>
          <li>Retrying anything that changes the world (pays, books, sends) needs an idempotency key: a label that lets the other side spot a repeat.</li>
          <li>Retries happen in the code around Claude. Instructions to Claude cannot stop them.</li>
        </ul>
        <p className="source">Exam guide skill: <em>Production Reliability Controls</em>.</p>
      </aside>
    </section>
  )
}
