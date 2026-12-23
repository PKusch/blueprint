import { test } from 'node:test'
import assert from 'node:assert/strict'
import { toHash, fromHash, pageTitle, HOME } from '../src/address.js'
import { CONCEPTS } from '../src/data/concepts.js'
import { SKILLS } from '../src/data/exam.js'

test('every page address leads back to the same page', () => {
  const all = ['#learn', '#learn/words', ...CONCEPTS.map((c) => `#learn/${c.id}`),
    '#study', '#study/gates', '#study/retry', '#study/order', ...SKILLS.map((s) => `#study/${s.id}`),
    '#drill', '#drill/mock', '#exam', '']
  for (const h of all) assert.equal(toHash(fromHash(h)), h)
})

test('an address that does not exist leads to the start page', () => {
  for (const h of ['#nope', '#learn/nope', '#study/constructor', '#drill/x', '#exam/x', '#learn/model/x', undefined]) {
    assert.deepEqual(fromHash(h), HOME, h)
  }
})

test('the browser tab names the page', () => {
  assert.equal(pageTitle(fromHash('#learn/caching')), 'Tokens, cost and caching | Blueprint')
  assert.equal(pageTitle(fromHash('#drill/mock')), 'Timed mock exam | Blueprint')
  assert.match(pageTitle(HOME), /^Blueprint \|/)
})
