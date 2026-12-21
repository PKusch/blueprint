// "Where must a person say yes?" A booking agent's six steps. The learner puts
// approval gates on steps, and this works out what that setup costs (waiting)
// and what it leaves open (risk). The rule follows the exam guide's
// Human-in-the-Loop Checkpoints skill: gates sit where a step cannot be undone
// or carries high stakes, and safe steps are not held up.

export const STEPS = [
  { id: 'read', label: "Read the guest's email", effect: 'none',
    note: 'Only reads. Nothing changes.' },
  { id: 'check', label: 'Check room availability', effect: 'none',
    note: 'Only looks things up. Nothing changes.' },
  { id: 'plan', label: 'Draft a booking plan', effect: 'none',
    note: 'A plan on paper. Nothing has happened yet.' },
  { id: 'hold', label: 'Hold a room', effect: 'reversible',
    note: 'Changes something, but a hold can be released.' },
  { id: 'charge', label: 'Charge the non-refundable deposit', effect: 'irreversible',
    note: 'Money leaves the guest\'s card and cannot come back.' },
  { id: 'email', label: 'Email the confirmation', effect: 'outbound',
    note: 'Sends a message out. Safe only if it can go to the right person alone.' },
]

export const MINUTES_PER_GATE = 45

// setup: { gates: Set of step ids, lockEmail: boolean, askWhenUnsure: boolean }
export function assess({ gates = new Set(), lockEmail = false, askWhenUnsure = false } = {}) {
  const problems = []
  const waits = []
  for (const step of STEPS) {
    const gated = gates.has(step.id)
    if (gated && (step.effect === 'none' || step.effect === 'reversible')) {
      waits.push({ step: step.id, text: `"${step.label}" waits for a person, but ${step.effect === 'none' ? 'it changes nothing' : 'it can be undone'}.` })
    }
    if (gated && step.id === 'email' && lockEmail) {
      waits.push({ step: step.id, text: 'The email already can only go to the address on the booking, so the approval adds waiting, not safety.' })
    }
    if (!gated && step.effect === 'irreversible') {
      problems.push({ step: step.id, text: askWhenUnsure
        ? `"${step.label}" can run without a person whenever Claude feels sure. A model's own confidence is not a lock on a step that cannot be undone.`
        : `"${step.label}" runs with nobody approving it, and cannot be undone.` })
    }
    if (!gated && step.effect === 'outbound' && !lockEmail) {
      problems.push({ step: step.id, text: 'The confirmation could be sent to any address the agent picks, including one planted in the guest\'s email.' })
    }
  }
  const delayMinutes = gates.size * MINUTES_PER_GATE
  const verdict = problems.length ? 'risky' : waits.length ? 'slow' : 'right'
  return { problems, waits, delayMinutes, verdict }
}

export const BEST = { gates: new Set(['charge']), lockEmail: true, askWhenUnsure: false }
