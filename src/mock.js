// A timed practice exam: every question, in a random order, with the real
// exam's pace (120 minutes for 70 questions) and no feedback until the end.

import { EXAM, DOMAINS, skillById } from './data/exam.js'
import { arrange } from './arrange.js'

export const SECONDS_PER_QUESTION = (EXAM.minutes * 60) / EXAM.questions

export function timeLimit(count) {
  return Math.round(count * SECONDS_PER_QUESTION)
}

export function buildMock(questions, random = Math.random) {
  const order = [...questions]
  for (let i = order.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1))
    ;[order[i], order[j]] = [order[j], order[i]]
  }
  return order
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
