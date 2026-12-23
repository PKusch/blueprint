// What a repeated request costs, depending on the order of its parts.
// Text can be reused from the cache only up to the first part that changed.
// Sizes are in tokens. On most models, reused text costs a tenth of the normal
// input price; on the newest Opus and Sonnet models it is a twentieth
// (prompt caching docs, read 23 December 2026).
export const REUSED_PRICE = 0.1

export const PARTS = [
  { id: 'time', label: 'The time now', size: 20, changes: true },
  { id: 'manual', label: 'Policy manual', size: 20000, changes: false },
  { id: 'question', label: "Today's question", size: 100, changes: true },
  { id: 'rules', label: 'Fixed instructions', size: 1000, changes: false },
]

export function move(order, from, by) {
  const to = from + by
  if (to < 0 || to >= order.length) return order
  const out = [...order]
  ;[out[from], out[to]] = [out[to], out[from]]
  return out
}

export function costOf(order) {
  const parts = order.map((id) => PARTS.find((p) => p.id === id))
  const firstChange = parts.findIndex((p) => p.changes)
  const rows = parts.map((p, i) => ({ ...p, reused: i < firstChange }))
  const total = rows.reduce((n, p) => n + p.size, 0)
  const paid = rows.reduce((n, p) => n + p.size * (p.reused ? REUSED_PRICE : 1), 0)
  const percent = Math.round((paid / total) * 100)
  const best = rows.every((p) => p.reused !== p.changes)
  return { rows, percent, best }
}
