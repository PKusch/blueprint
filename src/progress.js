// What the learner has got right and wrong, per skill, kept in the browser.
// Pure functions first, so tests can run without a browser.

import { SKILLS } from './data/exam.js'

const KEY = 'blueprint-progress-v1'

export function emptyProgress() {
  return { answers: {} } // answers[questionId] = { right, wrong, last }
}

export function clean(raw) {
  const out = emptyProgress()
  if (!raw || typeof raw !== 'object' || !raw.answers || typeof raw.answers !== 'object') return out
  for (const [id, rec] of Object.entries(raw.answers)) {
    if (!rec || typeof rec !== 'object' || id === '__proto__') continue
    const right = Number.isInteger(rec.right) && rec.right >= 0 ? rec.right : 0
    const wrong = Number.isInteger(rec.wrong) && rec.wrong >= 0 ? rec.wrong : 0
    const last = rec.last === 'right' || rec.last === 'wrong' ? rec.last : null
    out.answers[id] = { right, wrong, last }
  }
  return out
}

export function record(progress, questionId, correct) {
  const prev = progress.answers[questionId] || { right: 0, wrong: 0, last: null }
  return {
    ...progress,
    answers: {
      ...progress.answers,
      [questionId]: {
        right: prev.right + (correct ? 1 : 0),
        wrong: prev.wrong + (correct ? 0 : 1),
        last: correct ? 'right' : 'wrong',
      },
    },
  }
}

// A skill is 'new' until one of its questions is answered, 'shaky' while its
// latest answer on any question was wrong, and 'solid' once every answered
// question was last answered right.
export function skillStatus(progress, questions, skillId) {
  const recs = questions.filter((q) => q.skill === skillId).map((q) => progress.answers[q.id]).filter(Boolean)
  if (!recs.length) return 'new'
  return recs.some((r) => r.last === 'wrong') ? 'shaky' : 'solid'
}

export function summary(progress, questions) {
  const counts = { new: 0, shaky: 0, solid: 0 }
  for (const s of SKILLS) counts[skillStatus(progress, questions, s.id)] += 1
  return counts
}

// Questions to ask next: ones last answered wrong, then never seen, then the rest.
export function nextQuestions(progress, questions) {
  const rank = (q) => {
    const r = progress.answers[q.id]
    if (!r) return 1
    return r.last === 'wrong' ? 0 : 2
  }
  return [...questions].sort((a, b) => rank(a) - rank(b))
}

// The questions whose latest answer was wrong.
export const missed = (progress, questions) => questions.filter((q) => progress.answers[q.id]?.last === 'wrong')

export function load(storage = globalThis.localStorage) {
  try {
    return clean(JSON.parse(storage?.getItem(KEY) || 'null'))
  } catch {
    return emptyProgress()
  }
}

export function save(progress, storage = globalThis.localStorage) {
  try {
    storage?.setItem(KEY, JSON.stringify(progress))
  } catch {
    // Private browsing or a full disk: carry on without saving.
  }
}
