import { WORDS } from './data/words.js'
import { conceptById } from './data/concepts.js'

export default function WordList({ onIdea }) {
  return (
    <section aria-labelledby="words-title">
      <p className="kicker">Step 1 of 3</p>
      <h2 id="words-title">Word list</h2>
      <p className="lede">{WORDS.length} words you will meet while studying, in plain English. Each one links to the idea that explains it.</p>
      <dl className="words">
        {WORDS.map((w) => (
          <div key={w.word}>
            <dt>{w.word}</dt>
            <dd>{w.means}{' '}
              <button type="button" className="link" onClick={() => onIdea(w.idea)}>{conceptById[w.idea].title}</button>
            </dd>
          </div>
        ))}
      </dl>
    </section>
  )
}
