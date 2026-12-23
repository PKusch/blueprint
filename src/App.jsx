import { useEffect, useState } from 'react'
import Home from './Home.jsx'
import Learn from './Learn.jsx'
import WordList from './WordList.jsx'
import ExamMap from './ExamMap.jsx'
import GateDiagram from './GateDiagram.jsx'
import RetryDiagram from './RetryDiagram.jsx'
import OrderDiagram from './OrderDiagram.jsx'
import Quiz from './Quiz.jsx'
import MockExam from './MockExam.jsx'
import ExamFacts from './ExamFacts.jsx'
import { emptyProgress, load, save, record, summary } from './progress.js'
import { toHash, fromHash, pageTitle } from './address.js'
import { loadSeen, saveSeen } from './seen.js'
import { QUESTIONS } from './data/questions.js'

const TABS = [
  { id: 'home', label: 'Start' },
  { id: 'learn', label: '1 · Learn' },
  { id: 'study', label: '2 · Study' },
  { id: 'drill', label: '3 · Drill' },
  { id: 'facts', label: 'About the exam' },
]
const LEARN = [['ideas', 'The ideas'], ['words', 'Word list']]
const STUDY = [['map', 'Exam map'], ['gates', 'Diagram: where a person must approve'], ['retry', 'Diagram: double bookings'], ['order', 'Diagram: what goes first']]
const DRILL = [['practice', 'Practice by area'], ['mock', 'Timed mock exam']]

export default function App() {
  const [first] = useState(() => fromHash(window.location.hash))
  const [tab, setTab] = useState(first.tab)
  const [concept, setConcept] = useState(first.concept ?? null)
  const [learn, setLearn] = useState(first.learn ?? 'ideas')
  const [study, setStudy] = useState(first.study ?? 'map')
  const [round, setRound] = useState(0) // goes up when answers are cleared, for a fresh start
  const [startMissed, setStartMissed] = useState(false) // set by the mock exam's practise button
  const [drill, setDrill] = useState(first.drill ?? 'practice')
  const [openSkill, setOpenSkill] = useState(first.openSkill ?? null)
  const [onlySkill, setOnlySkill] = useState(null)
  const [progress, setProgress] = useState(() => load())
  const [seen, setSeen] = useState(() => loadSeen())
  useEffect(() => save(progress), [progress])
  useEffect(() => saveSeen(seen), [seen])
  // An idea counts as read however it was reached: a click, a link or the back button.
  useEffect(() => {
    if (tab === 'learn' && learn === 'ideas' && concept) setSeen((s) => (s.has(concept) ? s : new Set(s).add(concept)))
  }, [tab, learn, concept])

  // Keep the address in step with the page, and the page in step with the back button.
  const hash = toHash({ tab, learn, concept, study, openSkill, drill })
  useEffect(() => {
    const now = window.location.hash
    if (now === hash) return
    // Replace a mistyped address, so that the back button does not return to it.
    const mistyped = toHash(fromHash(now)) !== now
    window.history[mistyped ? 'replaceState' : 'pushState'](null, '', hash || window.location.pathname + window.location.search)
  }, [hash])
  const title = pageTitle({ tab, learn, concept, study, drill })
  useEffect(() => { document.title = title }, [title])
  useEffect(() => {
    const follow = () => {
      const to = fromHash(window.location.hash)
      setTab(to.tab)
      if (to.learn) setLearn(to.learn)
      if (to.concept !== undefined) setConcept(to.concept)
      if (to.study) setStudy(to.study)
      if (to.openSkill !== undefined) setOpenSkill(to.openSkill)
      if (to.drill) setDrill(to.drill)
    }
    window.addEventListener('popstate', follow)
    return () => window.removeEventListener('popstate', follow)
  }, [])

  const counts = summary(progress, QUESTIONS)
  const go = (id) => { setTab(id); window.scrollTo?.(0, 0) }
  const openConcept = setConcept
  const toIdea = (id) => { setLearn('ideas'); openConcept(id); go('learn') }
  const toSkill = (id) => { setOpenSkill(id); setStudy('map'); go('study') }
  const toDiagram = (id) => { setStudy(id); go('study') }

  return (
    <>
      <header>
        <div className="brand">
          <h1><button type="button" className="home-link" onClick={() => go('home')}>Blue<span className="accent">print</span></button></h1>
          <p className="tagline">Claude Certified Architect – Professional · Visual study guide</p>
        </div>
        <nav aria-label="Sections">
          {TABS.map((t) => (
            <button key={t.id} type="button" aria-current={tab === t.id ? 'page' : undefined} onClick={() => go(t.id)}>{t.label}</button>
          ))}
        </nav>
      </header>
      <main>
        {tab === 'home' && <Home go={go} seen={seen} counts={counts} />}
        {tab === 'learn' && (
          <>
            <div className="subnav" role="group" aria-label="What to learn">
              {LEARN.map(([id, label]) => <button key={id} type="button" aria-pressed={learn === id} onClick={() => setLearn(id)}>{label}</button>)}
            </div>
            {learn === 'ideas' && <Learn open={concept} onOpen={openConcept} seen={seen} onSkill={toSkill} onDiagram={toDiagram} />}
            {learn === 'words' && <WordList onIdea={toIdea} />}
          </>
        )}
        {tab === 'study' && (
          <>
            <div className="subnav" role="group" aria-label="What to study">
              {STUDY.map(([id, label]) => <button key={id} type="button" aria-pressed={study === id} onClick={() => setStudy(id)}>{label}</button>)}
            </div>
            {study === 'map' && <ExamMap key={openSkill || 'none'} initialOpen={openSkill} progress={progress} onPractise={(id) => { setOnlySkill(id); setDrill('practice'); go('drill') }} onDiagram={toDiagram} onIdea={toIdea} />}
            {study === 'gates' && <GateDiagram />}
            {study === 'retry' && <RetryDiagram />}
            {study === 'order' && <OrderDiagram />}
          </>
        )}
        {tab === 'drill' && (
          <>
            <p className="kicker">Step 3 of 3</p>
            <div className="subnav" role="group" aria-label="How to drill">
              {DRILL.map(([id, label]) => <button key={id} type="button" aria-pressed={drill === id} onClick={() => { setStartMissed(false); setDrill(id) }}>{label}</button>)}
            </div>
            {drill === 'practice' && (
              <Quiz key={`${onlySkill || 'all'}-${round}`} progress={progress} onlySkill={onlySkill} startMissed={startMissed}
                onClearSkill={() => setOnlySkill(null)}
                onAnswer={(id, ok) => setProgress((p) => record(p, id, ok))}
                onClear={() => { setProgress(emptyProgress()); setStartMissed(false); setRound(round + 1) }}
                onDiagram={toDiagram} onIdea={toIdea} />
            )}
            {drill === 'mock' && <MockExam onIdea={toIdea} onPractise={() => { setOnlySkill(null); setStartMissed(true); setDrill('practice'); go('drill') }} onFinish={(rows) => setProgress((p) => rows.reduce((acc, [id, ok]) => record(acc, id, ok), p))} />}
          </>
        )}
        {tab === 'facts' && <ExamFacts />}
      </main>
      <footer>
        Unofficial study aid, not made or endorsed by Anthropic. Exam facts from the official exam guide, version 1.1 (7 December 2026); each idea page gives its sources and the date they were checked. Your progress stays in this browser.
      </footer>
    </>
  )
}
