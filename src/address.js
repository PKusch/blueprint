// The part of the web address after #, so that a page can be bookmarked,
// shared, and left with the browser's back button.
import { conceptById } from './data/concepts.js'
import { skillById } from './data/exam.js'

export const HOME = { tab: 'home' }
const STUDY_TITLES = { gates: 'Where must a person say yes?', retry: 'Why did the guest get booked twice?', order: 'What should go first?' }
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
    if (has(STUDY_TITLES, sub)) return { tab: 'study', study: sub }
    if (!sub) return { tab: 'study', study: 'map', openSkill: null }
    if (has(skillById, sub)) return { tab: 'study', study: 'map', openSkill: sub }
  }
  if (page === 'drill' && (!sub || sub === 'mock')) return { tab: 'drill', drill: sub || 'practice' }
  if (page === 'exam' && !sub) return { tab: 'facts' }
  return HOME
}

const TITLES = { learn: 'Learn the ideas', study: 'Study the exam', drill: 'Practice', facts: 'About the exam' }

// What the browser tab says.
export function pageTitle({ tab, learn, concept, study, drill }) {
  let name = TITLES[tab]
  if (tab === 'learn' && learn === 'words') name = 'Word list'
  else if (tab === 'learn' && concept) name = conceptById[concept].title
  else if (tab === 'study' && STUDY_TITLES[study]) name = STUDY_TITLES[study]
  else if (tab === 'drill' && drill === 'mock') name = 'Timed mock exam'
  return name ? `${name} | Blueprint` : 'Blueprint | Claude Architect Professional study guide'
}
