import { useEffect, useState } from 'react'
import ExamMap from './ExamMap.jsx'
import GateDiagram from './GateDiagram.jsx'
import RetryDiagram from './RetryDiagram.jsx'
import Quiz from './Quiz.jsx'
import ExamFacts from './ExamFacts.jsx'
import { load, save, record, summary } from './progress.js'
import { QUESTIONS } from './data/questions.js'

const TABS = [
  { id: 'map', label: 'Exam map' },
  { id: 'gates', label: 'Diagram: approvals' },
  { id: 'retry', label: 'Diagram: double bookings' },
  { id: 'quiz', label: 'Practice' },
  { id: 'facts', label: 'About the exam' },
]

export default function App() {
  const [tab, setTab] = useState('map')
  const [progress, setProgress] = useState(() => load())
  const [onlySkill, setOnlySkill] = useState(null)
  useEffect(() => save(progress), [progress])

  const counts = summary(progress, QUESTIONS)
  const go = (id) => { setTab(id); window.scrollTo?.(0, 0) }

  return (
    <>
      <header>
        <div className="brand">
          <h1>Blueprint</h1>
          <p>A visual study guide for the Claude Certified Architect – Professional exam, for people who don't write code.</p>
        </div>
        <p className="counts" aria-label="Your progress">
          <span className="dot solid" aria-hidden="true" /> {counts.solid} got it
          <span className="dot shaky" aria-hidden="true" /> {counts.shaky} to revisit
          <span className="dot new" aria-hidden="true" /> {counts.new} not tried
        </p>
        <nav aria-label="Sections">
          {TABS.map((t) => (
            <button key={t.id} type="button" aria-current={tab === t.id ? 'page' : undefined} onClick={() => go(t.id)}>{t.label}</button>
          ))}
        </nav>
      </header>
      <main>
        {tab === 'map' && <ExamMap progress={progress} onPractise={(id) => { setOnlySkill(id); go('quiz') }} onDiagram={go} />}
        {tab === 'gates' && <GateDiagram />}
        {tab === 'retry' && <RetryDiagram />}
        {tab === 'quiz' && (
          <Quiz key={onlySkill || 'all'} progress={progress} onlySkill={onlySkill}
            onClearSkill={() => setOnlySkill(null)}
            onAnswer={(id, ok) => setProgress((p) => record(p, id, ok))}
            onDiagram={go} />
        )}
        {tab === 'facts' && <ExamFacts />}
      </main>
      <footer>
        Unofficial study aid, not made or endorsed by Anthropic. Exam facts from the official exam guide, version 1.1 (7 December 2026). Your progress stays in this browser.
      </footer>
    </>
  )
}
