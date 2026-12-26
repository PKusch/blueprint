import { test } from 'node:test'
import assert from 'node:assert/strict'
import { CONCEPTS, PARTS, ideaForSkill } from '../src/data/concepts.js'
import { DOMAINS, SKILLS, skillById } from '../src/data/exam.js'
import { QUESTIONS } from '../src/data/questions.js'
import { timeLimit, scoreMock, buildMock, loadLast, saveLast, loadScores, addScore, clock, SECONDS_PER_QUESTION } from '../src/mock.js'
import { SOURCE_NAMES } from '../src/data/sources.js'
import { fromHash } from '../src/address.js'
import { arrange } from '../src/arrange.js'
import { loadSeen, saveSeen } from '../src/seen.js'

test('every idea is complete and points at real exam skills', () => {
  assert.ok(CONCEPTS.length >= 12)
  assert.equal(new Set(CONCEPTS.map((c) => c.id)).size, CONCEPTS.length)
  for (const c of CONCEPTS) {
    for (const k of ['title', 'oneLine', 'like', 'why', 'watch']) assert.ok(c[k]?.length > 10, `${c.id}.${k}`)
    assert.ok(c.plain.length >= 2, c.id)
    assert.ok(c.skills.length >= 2, c.id)
    for (const s of c.skills) assert.ok(skillById[s], `${c.id}: unknown skill ${s}`)
    assert.ok(c.sources.length >= 1, c.id)
    for (const u of c.sources) assert.match(u, /^https:\/\//, c.id)
  }
})

test('a skill leads to an idea that lists it, or to none', () => {
  assert.equal(ideaForSkill('cache').id, 'caching')
  assert.equal(ideaForSkill('no-such-skill'), undefined)
})

test('every skill in the exam guide has an idea behind it', () => {
  assert.deepEqual(SKILLS.filter((s) => !ideaForSkill(s.id)).map((s) => s.id), [])
})

test('the two parts hold every idea once, in order', () => {
  assert.deepEqual(PARTS.flatMap((p) => p.ideas), CONCEPTS)
  for (const p of PARTS) assert.ok(p.ideas.length >= 6, p.title)
})

test('a diagram named by an idea has an address', () => {
  const named = CONCEPTS.filter((c) => c.diagram)
  assert.equal(named.length, 3)
  for (const c of named) assert.equal(fromHash(`#study/${c.diagram}`).study, c.diagram)
})

test('every source an idea cites has a name to show', () => {
  for (const c of CONCEPTS) for (const u of c.sources) assert.ok(SOURCE_NAMES[u], u)
})

test('every picture named by an idea exists', async () => {
  // Pictures.jsx is JSX, so check the names in its source instead of importing it.
  const { readFileSync } = await import('node:fs')
  const src = readFileSync(new URL('../src/Pictures.jsx', import.meta.url), 'utf8')
  const block = src.slice(src.indexOf('export const PICTURES'))
  for (const c of CONCEPTS) assert.match(block, new RegExp(`\\b${c.picture}:`), c.picture)
})

test('mock exam keeps the real pace of 120 minutes for 70 questions', () => {
  assert.ok(Math.abs(SECONDS_PER_QUESTION - 102.857) < 0.01)
  assert.equal(timeLimit(70), 7200)
  assert.equal(clock(timeLimit(21)), '36:00')
  assert.equal(clock(-5), '0:00')
})

const dice = () => { let n = 0; return () => ((n = (n * 9301 + 49297) % 233280) / 233280) }

test('mock exam is as long as the real one and never repeats a question', () => {
  const paper = buildMock(QUESTIONS, dice())
  assert.equal(paper.length, 70)
  assert.equal(new Set(paper.map((q) => q.id)).size, 70)
})

test('mock exam gives each area its share of the marks, within one question', () => {
  const paper = buildMock(QUESTIONS, dice())
  for (const d of DOMAINS) {
    const n = paper.filter((q) => skillById[q.skill].domain === d.id).length
    assert.ok(Math.abs(n - (70 * d.weight) / 100) < 1, `area ${d.id} has ${n}`)
  }
})

test('mock exam uses every question when there are fewer than it needs', () => {
  const few = QUESTIONS.slice(0, 9)
  assert.deepEqual(buildMock(few, dice()).map((q) => q.id).sort(), few.map((q) => q.id).sort())
})

test('a second mock exam repeats as few questions as the bank allows', () => {
  const random = dice()
  const first = buildMock(QUESTIONS, random)
  const box = new Map()
  const storage = { getItem: (k) => box.get(k) ?? null, setItem: (k, v) => box.set(k, v) }
  saveLast(first, storage)
  const second = buildMock(QUESTIONS, random, 70, loadLast(storage))
  assert.equal(second.length, 70)
  const used = new Set(first.map((q) => q.id))
  assert.equal(second.filter((q) => !used.has(q.id)).length, QUESTIONS.length - 70)
  box.set('blueprint-last-mock-v1', '{broken')
  assert.equal(loadLast(storage).size, 0)
})

test('past mock scores keep the newest five and ignore damaged ones', () => {
  const box = new Map()
  const storage = { getItem: (k) => box.get(k) ?? null, setItem: (k, v) => box.set(k, v) }
  for (let i = 1; i <= 7; i++) addScore({ correct: i, total: 70 }, `2026-12-0${i}`, storage)
  assert.deepEqual(loadScores(storage).map((s) => s.correct), [7, 6, 5, 4, 3])
  box.set('blueprint-mock-scores-v1', JSON.stringify([null, { date: 'x', correct: 1, total: 70 }, { date: '2026-12-01', correct: 80, total: 70 }]))
  assert.deepEqual(loadScores(storage), [])
  box.set('blueprint-mock-scores-v1', '{broken')
  assert.deepEqual(loadScores(storage), [])
})

test('mock exam scoring counts right, wrong and blank, per domain', () => {
  const picks = {}
  QUESTIONS.forEach((q, i) => {
    const shown = arrange(q)
    if (i % 3 === 0) picks[q.id] = shown.answer
    else if (i % 3 === 1) picks[q.id] = (shown.answer + 1) % 4
  })
  const r = scoreMock(QUESTIONS, picks)
  assert.equal(r.total, QUESTIONS.length)
  assert.equal(r.correct, Math.ceil(QUESTIONS.length / 3))
  assert.equal(r.unanswered, Math.floor(QUESTIONS.length / 3))
  assert.equal(r.byDomain.reduce((n, d) => n + d.total, 0), QUESTIONS.length)
  assert.equal(r.byDomain.reduce((n, d) => n + d.correct, 0), r.correct)
})

test('read ideas are remembered, and junk in storage is ignored', () => {
  const box = new Map()
  const storage = { getItem: (k) => box.get(k) ?? null, setItem: (k, v) => box.set(k, v) }
  saveSeen(new Set(['model', 'tools']), storage)
  assert.deepEqual([...loadSeen(storage)].sort(), ['model', 'tools'])
  box.set('blueprint-seen-v1', JSON.stringify(['model', 'nonsense', 3]))
  assert.deepEqual([...loadSeen(storage)], ['model'])
  box.set('blueprint-seen-v1', '{broken')
  assert.equal(loadSeen(storage).size, 0)
})
