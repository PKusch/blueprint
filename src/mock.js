// A timed practice exam the size of the real one: 70 questions in 120 minutes,
// drawn at random, with each area getting its share of the marks and no
// feedback until the end.

import { EXAM, DOMAINS, skillById } from './data/exam.js'
import { arrange } from './arrange.js'

export const SECONDS_PER_QUESTION = (EXAM.minutes * 60) / EXAM.questions

export function timeLimit(count) {
  return Math.round(count * SECONDS_PER_QUESTION)
}

function shuffle(list, random) {
  const order = [...list]
  for (let i = order.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1))
    ;[order[i], order[j]] = [order[j], order[i]]
  }
  return order
}

// How many questions each area gets. Whole shares first, then the places left
// over go to the areas that lost the most to rounding, if they have questions.
export function shares(questions, size = EXAM.questions) {
  const total = Math.min(size, questions.length)
  const rows = DOMAINS.map((d) => {
    const have = questions.filter((q) => skillById[q.skill].domain === d.id).length
    const exact = (total * d.weight) / 100
    return { id: d.id, have, exact, n: Math.min(Math.floor(exact), have) }
  })
  let left = total - rows.reduce((n, r) => n + r.n, 0)
  while (left > 0) {
    const open = rows.filter((r) => r.n < r.have)
    open.sort((a, b) => (b.exact - b.n) - (a.exact - a.n))
    open[0].n += 1
    left -= 1
  }
  return Object.fromEntries(rows.map((r) => [r.id, r.n]))
}

// `last` holds the ids from the previous paper. Those questions are only used
// again when an area has too few others.
export function buildMock(questions, random = Math.random, size = EXAM.questions, last = new Set()) {
  const want = shares(questions, size)
  const picked = DOMAINS.flatMap((d) =>
    shuffle(questions.filter((q) => skillById[q.skill].domain === d.id), random)
      .sort((a, b) => last.has(a.id) - last.has(b.id))
      .slice(0, want[d.id]))
  return shuffle(picked, random)
}

const KEY = 'blueprint-last-mock-v1'

export function loadLast(storage = globalThis.localStorage) {
  try {
    const raw = JSON.parse(storage?.getItem(KEY) || '[]')
    return new Set(Array.isArray(raw) ? raw : [])
  } catch {
    return new Set()
  }
}

export function saveLast(paper, storage = globalThis.localStorage) {
  try {
    storage?.setItem(KEY, JSON.stringify(paper.map((q) => q.id)))
  } catch {
    // Private browsing or a full disk: carry on without saving.
  }
}

const SCORES = 'blueprint-mock-scores-v1'

// The last five mock exams, newest first: { date, correct, total }.
export function loadScores(storage = globalThis.localStorage) {
  try {
    const raw = JSON.parse(storage?.getItem(SCORES) || '[]')
    const ok = (s) => s && /^\d{4}-\d{2}-\d{2}$/.test(s.date) && Number.isInteger(s.correct) && Number.isInteger(s.total)
      && s.correct >= 0 && s.total > 0 && s.correct <= s.total
    return Array.isArray(raw) ? raw.filter(ok).slice(0, 5) : []
  } catch {
    return []
  }
}

export function addScore({ correct, total }, date, storage = globalThis.localStorage) {
  const scores = [{ date, correct, total }, ...loadScores(storage)].slice(0, 5)
  try {
    storage?.setItem(SCORES, JSON.stringify(scores))
  } catch {
    // Private browsing or a full disk: carry on without saving.
  }
  return scores
}

// picks: { [questionId]: index of the option as shown }
export function scoreMock(questions, picks) {
  const byDomain = DOMAINS.map((d) => ({ domain: d.id, name: d.plain, correct: 0, total: 0 }))
  let correct = 0
  const results = questions.map((q) => {
    const shown = arrange(q)
    const pick = picks[q.id]
    const ok = pick === shown.answer
    const row = byDomain[skillById[q.skill].domain - 1]
    row.total += 1
    if (ok) { row.correct += 1; correct += 1 }
    return { id: q.id, ok, answered: pick !== undefined }
  })
  return {
    correct,
    total: questions.length,
    percent: questions.length ? Math.round((correct / questions.length) * 100) : 0,
    unanswered: results.filter((r) => !r.answered).length,
    byDomain: byDomain.filter((d) => d.total > 0),
    results,
  }
}

export function clock(seconds) {
  const s = Math.max(0, Math.floor(seconds))
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`
}
