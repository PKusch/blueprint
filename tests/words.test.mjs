import { test } from 'node:test'
import assert from 'node:assert/strict'
import { WORDS } from '../src/data/words.js'
import { conceptById } from '../src/data/concepts.js'

test('the word list is in A to Z order with no repeats', () => {
  const names = WORDS.map((w) => w.word)
  assert.deepEqual(names, [...names].sort((a, b) => a.localeCompare(b, 'en', { sensitivity: 'base' })))
  assert.equal(new Set(names).size, names.length)
})

test('every word has a short meaning and a real idea page', () => {
  for (const w of WORDS) {
    assert.ok(w.means.length >= 20 && w.means.length <= 110, `${w.word}: ${w.means.length}`)
    assert.match(w.means, /\.$/, w.word)
    assert.ok(conceptById[w.idea], w.word)
  }
})
