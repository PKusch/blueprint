import { test } from 'node:test'
import assert from 'node:assert/strict'
import { PARTS, costOf, move } from '../src/order.js'

test('caching: a changing part at the start means nothing is reused', () => {
  const r = costOf(['time', 'manual', 'rules', 'question'])
  assert.equal(r.percent, 100)
  assert.ok(r.rows.every((p) => !p.reused))
})

test('caching: fixed parts first is the cheapest order, whichever of them leads', () => {
  for (const order of [['manual', 'rules', 'time', 'question'], ['rules', 'manual', 'question', 'time']]) {
    const r = costOf(order)
    assert.equal(r.percent, 11)
    assert.ok(r.best)
  }
})

test('caching: only the parts before the first change are reused', () => {
  const r = costOf(['rules', 'time', 'manual', 'question'])
  assert.deepEqual(r.rows.filter((p) => p.reused).map((p) => p.id), ['rules'])
  assert.equal(r.percent, 96)
  assert.ok(!r.best)
})

test('caching: the diagram does not open on the answer', () => {
  assert.ok(!costOf(PARTS.map((p) => p.id)).best)
})

test('caching: moving a part swaps it with its neighbour and stops at the ends', () => {
  assert.deepEqual(move(['a', 'b', 'c'], 1, -1), ['b', 'a', 'c'])
  assert.deepEqual(move(['a', 'b', 'c'], 0, -1), ['a', 'b', 'c'])
  assert.deepEqual(move(['a', 'b', 'c'], 2, 1), ['a', 'b', 'c'])
})
