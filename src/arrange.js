// Shows each question's options in a fixed order where the right answer's
// place rotates A, B, C, D down the question list, and the wrong options are
// shuffled by the question's id. The order is the same on every visit.

import { QUESTIONS } from './data/questions.js'

function seed(text) {
  let h = 2166136261
  for (const ch of text) h = Math.imul(h ^ ch.charCodeAt(0), 16777619)
  return h >>> 0
}

// Which answer a key press picks: A to D, or 1 to 4. -1 for any other key.
export function keyToOption(key) {
  const k = String(key).toLowerCase()
  if (k.length !== 1) return -1
  return Math.max('abcd'.indexOf(k), '1234'.indexOf(k))
}

export function arrange(q, questions = QUESTIONS) {
  const place = Math.max(questions.findIndex((x) => x.id === q.id), 0) % q.options.length
  const wrong = q.options.map((_, i) => i).filter((i) => i !== q.answer)
  let s = seed(q.id)
  for (let i = wrong.length - 1; i > 0; i--) {
    s = Math.imul(s ^ (s >>> 15), 2246822507) >>> 0
    const j = s % (i + 1)
    ;[wrong[i], wrong[j]] = [wrong[j], wrong[i]]
  }
  const order = [...wrong]
  order.splice(place, 0, q.answer)
  return { options: order.map((i) => q.options[i]), answer: place }
}
