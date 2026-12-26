import { test } from 'node:test'
import assert from 'node:assert/strict'
import { DOMAINS, SKILLS, EXAM, skillById } from '../src/data/exam.js'
import { QUESTIONS } from '../src/data/questions.js'
import { arrange } from '../src/arrange.js'

test('the seven domain weights add up to 100, as in the guide', () => {
  assert.equal(DOMAINS.length, 7)
  assert.equal(DOMAINS.reduce((n, d) => n + d.weight, 0), 100)
})

test('the guide lists 39 skills, spread 6-6-8-7-6-3-3 across the domains', () => {
  assert.equal(SKILLS.length, 39)
  const per = DOMAINS.map((d) => SKILLS.filter((s) => s.domain === d.id).length)
  assert.deepEqual(per, [6, 6, 8, 7, 6, 3, 3])
})

test('skill ids are unique and every skill has its plain words and a question', () => {
  assert.equal(new Set(SKILLS.map((s) => s.id)).size, SKILLS.length)
  for (const s of SKILLS) {
    assert.ok(s.plain.length > 40, s.id)
    assert.match(s.question, /\?$/, s.id)
  }
})

test('exam facts match the guide', () => {
  assert.equal(EXAM.questions, EXAM.scored + EXAM.unscored)
  assert.deepEqual([EXAM.questions, EXAM.minutes, EXAM.passScore, EXAM.feeUsd], [70, 120, 720, 175])
})

test('every question names a real skill, has four options and a valid answer', () => {
  const ids = new Set()
  for (const q of QUESTIONS) {
    assert.ok(!ids.has(q.id), `duplicate ${q.id}`)
    ids.add(q.id)
    assert.ok(skillById[q.skill], `${q.id}: unknown skill ${q.skill}`)
    assert.equal(q.options.length, 4, q.id)
    assert.ok(Number.isInteger(q.answer) && q.answer >= 0 && q.answer < 4, q.id)
    assert.ok(q.why.length > 60, q.id)
    if (q.diagram) assert.ok(['gates', 'retry', 'order'].includes(q.diagram), q.id)
    if (q.source) assert.match(q.source, /^https:\/\/(platform|code)\.claude\.com\/docs\//, q.id)
  }
})

test('every domain has at least three practice questions', () => {
  for (const d of DOMAINS) {
    const n = QUESTIONS.filter((q) => skillById[q.skill].domain === d.id).length
    assert.ok(n >= 3, `domain ${d.id} has ${n}`)
  }
})

test('every skill in the guide has at least two practice questions', () => {
  const count = (id) => QUESTIONS.filter((q) => q.skill === id).length
  assert.deepEqual(SKILLS.filter((s) => count(s.id) < 2).map((s) => s.id), [])
})

test('the three areas with the most marks have three questions for every skill', () => {
  const count = (id) => QUESTIONS.filter((q) => q.skill === id).length
  assert.deepEqual(SKILLS.filter((s) => [1, 3, 4].includes(s.domain) && count(s.id) < 3).map((s) => s.id), [])
})

test('the right answer is not given away by its length', () => {
  // A common flaw in quiz banks: the right answer is the longest (or the shortest).
  let longest = 0
  let shortest = 0
  for (const q of QUESTIONS) {
    const lens = q.options.map((o) => o.length)
    if (lens[q.answer] === Math.max(...lens)) longest += 1
    if (lens[q.answer] === Math.min(...lens)) shortest += 1
  }
  assert.ok(longest <= QUESTIONS.length * 0.35, `longest ${longest}/${QUESTIONS.length}`)
  assert.ok(shortest <= QUESTIONS.length * 0.35, `shortest ${shortest}/${QUESTIONS.length}`)
})

test('the right answer is shown in every position, about equally', () => {
  const places = [0, 0, 0, 0]
  for (const q of QUESTIONS) {
    const shown = arrange(q)
    assert.equal(shown.options[shown.answer], q.options[q.answer], q.id)
    assert.deepEqual([...shown.options].sort(), [...q.options].sort(), q.id)
    places[shown.answer] += 1
  }
  assert.ok(Math.max(...places) - Math.min(...places) <= 1, places.join(','))
})
