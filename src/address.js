// The part of the web address after #, so that a page can be bookmarked,
// shared, and left with the browser's back button.
import { conceptById } from './data/concepts.js'
import { skillById } from './data/exam.js'

export const HOME = { tab: 'home' }
const has = (obj, key) => Object.hasOwn(obj, key)

export function toHash({ tab, learn, concept, study, openSkill, drill }) {
  if (tab === 'learn') return learn === 'words' ? '#learn/words' : concept ? `#learn/${concept}` : '#learn'
  if (tab === 'study') return study !== 'map' ? `#study/${study}` : openSkill ? `#study/${openSkill}` : '#study'
  if (tab === 'drill') return drill === 'mock' ? '#drill/mock' : '#drill'
  return tab === 'facts' ? '#exam' : ''
}

// Anything that is not a known page leads to the start page.
export function fromHash(hash) {
  const [page, sub, extra] = String(hash || '').replace(/^#/, '').split('/')
  if (extra !== undefined) return HOME
  if (page === 'learn') {
    if (sub === 'words') return { tab: 'learn', learn: 'words' }
    if (!sub) return { tab: 'learn', learn: 'ideas', concept: null }
    if (has(conceptById, sub)) return { tab: 'learn', learn: 'ideas', concept: sub }
  }
  if (page === 'study') {
    if (sub === 'gates' || sub === 'retry') return { tab: 'study', study: sub }
    if (!sub) return { tab: 'study', study: 'map', openSkill: null }
    if (has(skillById, sub)) return { tab: 'study', study: 'map', openSkill: sub }
  }
  if (page === 'drill' && (!sub || sub === 'mock')) return { tab: 'drill', drill: sub || 'practice' }
  if (page === 'exam' && !sub) return { tab: 'facts' }
  return HOME
}
