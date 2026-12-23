import { test } from 'node:test'
import assert from 'node:assert/strict'
import { keyToOption } from '../src/arrange.js'
import { STEPS, assess, BEST } from '../src/gates.js'
import { simulate } from '../src/retry.js'
import { missed, emptyProgress, record, skillStatus, clean, nextQuestions, load, save } from '../src/progress.js'

const all = new Set(STEPS.map((s) => s.id))

test('approvals: gating every step is safe but slow', () => {
  const r = assess({ gates: all })
  assert.equal(r.verdict, 'slow')
  assert.equal(r.problems.length, 0)
  assert.ok(r.waits.some((w) => w.step === 'read'))
})

test('approvals: no gates leaves the charge and the email open', () => {
  const r = assess({ gates: new Set() })
  assert.equal(r.verdict, 'risky')
  assert.deepEqual(r.problems.map((p) => p.step).sort(), ['charge', 'email'])
})

test('approvals: the suggested answer is the right balance', () => {
  assert.equal(assess(BEST).verdict, 'right')
})

test('approvals: Claude saying it is unsure does not replace the gate on the charge', () => {
  const r = assess({ gates: new Set(), lockEmail: true, askWhenUnsure: true })
  assert.equal(r.verdict, 'risky')
  assert.match(r.problems[0].text, /confidence/)
})

test('approvals: a person approving the email also closes it, but costs a wait once code already locks it', () => {
  assert.equal(assess({ gates: new Set(['charge', 'email']) }).verdict, 'right')
  assert.equal(assess({ gates: new Set(['charge', 'email']), lockEmail: true }).verdict, 'slow')
})

test('double booking: a slow reply with no fix books twice', () => {
  const r = simulate('none', 12)
  assert.equal(r.bookings, 2)
  assert.equal(r.verdict, 'double')
})

test('double booking: an idempotency key fixes it however slow the hotel is', () => {
  for (const slow of [4, 9, 12, 30]) assert.equal(simulate('key', slow).bookings, 1, `slow ${slow}`)
})

test('double booking: a longer timeout only makes it rarer', () => {
  assert.equal(simulate('timeout', 12).bookings, 1)
  assert.equal(simulate('timeout', 25).bookings, 2)
})

test('double booking: an instruction to Claude changes nothing', () => {
  for (const slow of [12, 25]) assert.equal(simulate('prompt', slow).bookings, simulate('none', slow).bookings)
})

test('double booking: a fast reply never retries', () => {
  assert.equal(simulate('none', 5).bookings, 1)
})

const qs = [
  { id: 'a', skill: 'hitl' },
  { id: 'b', skill: 'hitl' },
  { id: 'c', skill: 'judge' },
]

test('progress: a skill goes new, then shaky after a miss, then solid once fixed', () => {
  let p = emptyProgress()
  assert.equal(skillStatus(p, qs, 'hitl'), 'new')
  p = record(p, 'a', false)
  assert.equal(skillStatus(p, qs, 'hitl'), 'shaky')
  p = record(p, 'a', true)
  assert.equal(skillStatus(p, qs, 'hitl'), 'solid')
  assert.deepEqual(p.answers.a, { right: 1, wrong: 1, last: 'right' })
})

test('progress: missed questions come back first, then unseen ones', () => {
  let p = record(emptyProgress(), 'a', true)
  p = record(p, 'c', false)
  assert.deepEqual(nextQuestions(p, qs).map((q) => q.id), ['c', 'b', 'a'])
})

test('progress: a question leaves the missed list once it is answered right', () => {
  const qs = [{ id: 'a' }, { id: 'b' }]
  let p = record(record(emptyProgress(), 'a', false), 'b', true)
  assert.deepEqual(missed(p, qs).map((q) => q.id), ['a'])
  p = record(p, 'a', true)
  assert.deepEqual(missed(p, qs), [])
})

test('progress: a damaged saved file is cleaned, not trusted', () => {
  const p = clean({ answers: { a: { right: -3, wrong: 'x', last: 'maybe' }, b: null, ['__proto__']: { right: 1 } } })
  assert.deepEqual(p.answers.a, { right: 0, wrong: 0, last: null })
  assert.equal(p.answers.b, undefined)
  assert.deepEqual(clean('nonsense'), emptyProgress())
})

test('progress: saves and loads through storage, and survives broken storage', () => {
  const box = new Map()
  const storage = { getItem: (k) => box.get(k) ?? null, setItem: (k, v) => box.set(k, v) }
  save(record(emptyProgress(), 'a', true), storage)
  assert.equal(load(storage).answers.a.last, 'right')
  const broken = { getItem: () => '{not json', setItem: () => { throw new Error('full') } }
  assert.deepEqual(load(broken), emptyProgress())
  assert.doesNotThrow(() => save(emptyProgress(), broken))
})

test('practice keys: letters and numbers pick an answer, other keys do nothing', () => {
  assert.deepEqual(['a', 'D', '1', '4'].map(keyToOption), [0, 3, 0, 3])
  for (const k of ['e', '5', 'Enter', 'Tab', '', ' ', undefined]) assert.equal(keyToOption(k), -1, String(k))
})
