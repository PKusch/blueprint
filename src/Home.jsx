import { CONCEPTS } from './data/concepts.js'
import { QUESTIONS } from './data/questions.js'
import { PICTURES } from './Pictures.jsx'
import { SKILLS, DOMAINS } from './data/exam.js'

export default function Home({ go, seen, counts }) {
  const Agents = PICTURES.agents
  const steps = [
    { id: 'learn', n: 1, title: 'Learn the ideas', text: `${CONCEPTS.length} ideas behind the questions, each as a picture with why it matters.`, status: `${seen.size} of ${CONCEPTS.length} read` },
    { id: 'study', n: 2, title: 'Study the exam', text: 'The whole exam on one page: seven areas, 39 skills, and diagrams you can work.', status: `${counts.solid} skills solid, ${counts.shaky} to revisit` },
    { id: 'drill', n: 3, title: 'Drill for the day', text: `${QUESTIONS.length} practice questions that explain every answer, and a timed mock exam.`, status: 'Missed questions come back first' },
  ]
  return (
    <section aria-labelledby="home-title" className="home">
      <div className="hero">
        <div>
          <h2 id="home-title">Understand the decisions, <span className="accent">not the code</span></h2>
          <p className="lede">The Claude Certified Architect – Professional exam gives you a business situation and asks for the best decision. Blueprint takes you there in three steps, for people who don't write code.</p>
          <div className="actions">
            <button type="button" onClick={() => go('learn')}>Start with the ideas →</button>
            <button type="button" className="secondary" onClick={() => go('drill')}>Try a question</button>
          </div>
          <div className="stats">
            {[[CONCEPTS.length, 'ideas'], [DOMAINS.length, 'exam areas'], [SKILLS.length, 'skills'], [QUESTIONS.length, 'questions']].map(([n, label]) => (
              <div key={label}><strong>{n}</strong><span>{label}</span></div>
            ))}
          </div>
        </div>
        <figure className="hero-picture" aria-hidden="true"><Agents /></figure>
      </div>
      <ol className="path">
        {steps.map((s) => (
          <li key={s.id}>
            <button type="button" onClick={() => go(s.id)}>
              <span className="step-n">{s.n}</span>
              <strong>{s.title}</strong>
              <span>{s.text}</span>
              <span className="status">{s.status}</span>
            </button>
          </li>
        ))}
      </ol>
    </section>
  )
}
