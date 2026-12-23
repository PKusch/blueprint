import { useState } from 'react'
import { PARTS, costOf, move } from './order.js'

export default function OrderDiagram() {
  const [order, setOrder] = useState(PARTS.map((p) => p.id))
  const { rows, percent, best } = costOf(order)
  const reused = rows.filter((p) => p.reused).length

  return (
    <section aria-labelledby="order-title" className="diagram">
      <h2 id="order-title">What should go first?</h2>
      <p className="lede">
        An assistant sends the same four parts with every request. Two never change and two change every time.
        Claude can reuse the start of a request cheaply, but only up to the first part that changed.
        Move the parts until a repeat request is as cheap as it can be.
      </p>

      <ol className="request">
        {rows.map((p, i) => (
          <li key={p.id} className={p.reused ? 'reused' : 'paid'}>
            <span className="part-name"><strong>{p.label}</strong> {p.changes ? 'changes every time' : 'never changes'}</span>
            <span className="part-size">{p.size.toLocaleString('en')} tokens</span>
            <span className="part-price">{p.reused ? 'Reused, a tenth of the price' : 'Full price'}</span>
            <span className="part-moves">
              <button type="button" className="secondary" disabled={i === 0} aria-label={`Move ${p.label} up`} onClick={() => setOrder(move(order, i, -1))}>↑</button>
              <button type="button" className="secondary" disabled={i === rows.length - 1} aria-label={`Move ${p.label} down`} onClick={() => setOrder(move(order, i, 1))}>↓</button>
            </span>
          </li>
        ))}
      </ol>

      <div className={`verdict ${best ? 'right' : 'risky'}`} role="status">
        <p className="big">A repeat request costs {percent}% of full price.</p>
        <p>
          {best
            ? 'Everything that stays the same comes first, so all of it is reused. The two fixed parts can go in either order.'
            : reused === 0
              ? 'The very first part changes every time, so nothing after it can be reused.'
              : 'Some of the start is reused. A fixed part is still stuck behind one that changes.'}
        </p>
      </div>

      <aside className="takeaway">
        <h3>What to remember</h3>
        <ul>
          <li>Put what never changes first, and what changes last.</li>
          <li>One small change near the start, such as the time, makes everything after it full price.</li>
          <li>The first request costs a little more, because storing the text for reuse has its own price. The saving comes from the repeats.</li>
        </ul>
        <p className="source">Exam guide skill: <em>Cache Breakpoints and Reusable Packaging</em>. Reused text costs a tenth of the normal price on most models, and a twentieth on the newest Opus and Sonnet: <a href="https://platform.claude.com/docs/en/build-with-claude/prompt-caching" target="_blank" rel="noreferrer">Claude docs</a>, read 23 December 2026.</p>
      </aside>
    </section>
  )
}
