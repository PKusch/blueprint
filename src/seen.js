// Which ideas in step 1 have been opened, kept in the browser.
import { CONCEPTS } from './data/concepts.js'

const KEY = 'blueprint-seen-v1'
const known = new Set(CONCEPTS.map((c) => c.id))

export function loadSeen(storage = globalThis.localStorage) {
  try {
    const raw = JSON.parse(storage?.getItem(KEY) || '[]')
    return new Set(Array.isArray(raw) ? raw.filter((id) => known.has(id)) : [])
  } catch {
    return new Set()
  }
}

export function saveSeen(seen, storage = globalThis.localStorage) {
  try {
    storage?.setItem(KEY, JSON.stringify([...seen]))
  } catch {
    // Private browsing or a full disk: carry on without saving.
  }
}
