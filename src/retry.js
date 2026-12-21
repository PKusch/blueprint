// "Why did the guest get booked twice?" A timeline of one booking request when
// the reply is slow. The booking tool finishes the job, but the agent's own
// code stops waiting and tries again. Follows the exam guide's Production
// Reliability Controls skill: fix repeats of side-effecting actions without
// making anything happen twice.

// fix: 'none' | 'key' (idempotency key) | 'timeout' (longer timeout, fewer
// retries) | 'prompt' (an instruction to Claude to check first)
// slowReply: how long the hotel takes to answer, in seconds.
export function simulate(fix = 'none', slowReply = 12) {
  const timeout = fix === 'timeout' ? 20 : 8
  const events = []
  let bookings = 0
  let t = 0
  events.push({ t, who: 'agent', text: 'Sends "book room 214 for Ana, 3 nights".' })
  bookings += 1
  events.push({ t: 1, who: 'hotel', text: 'Books the room. Booking #1 exists.' })

  if (slowReply <= timeout) {
    events.push({ t: slowReply, who: 'hotel', text: 'Reply arrives: "Booked, #1".' })
    events.push({ t: slowReply, who: 'agent', text: 'Gets the reply in time. Done.' })
    return { events, bookings, timeout, verdict: 'ok' }
  }

  t = timeout
  events.push({ t, who: 'agent', text: `Has waited ${timeout} seconds with no reply. Gives up on this attempt.` })
  if (fix === 'prompt') {
    events.push({ t, who: 'agent', text: 'Retries automatically. This is the agent\'s own code, so Claude never sees it and its instruction to "check first" never runs.' })
  } else {
    events.push({ t, who: 'agent', text: fix === 'key'
      ? 'Retries the same request, with the same idempotency key.'
      : 'Retries the same request.' })
  }
  if (fix === 'key') {
    events.push({ t: t + 1, who: 'hotel', text: 'Sees a key it has already handled. Returns booking #1 instead of making a new one.' })
  } else {
    bookings += 1
    events.push({ t: t + 1, who: 'hotel', text: 'Sees a new request. Books the room again. Booking #2 exists.' })
  }
  events.push({ t: slowReply, who: 'hotel', text: 'The first reply finally arrives, too late to matter.' })
  const verdict = bookings > 1 ? 'double' : 'ok'
  return { events: events.sort((a, b) => a.t - b.t), bookings, timeout, verdict }
}

export const FIXES = [
  { id: 'none', label: 'No fix', lesson: 'The hotel did its job. The agent just stopped waiting, and the retry repeated a finished action.' },
  { id: 'timeout', label: 'Longer timeout, fewer retries', lesson: 'Rarer, not fixed. Make the hotel slower still and the double booking comes back.' },
  { id: 'prompt', label: 'Tell Claude to check first', lesson: 'No effect. The retry happens in the code around the model, which never sees it.' },
  { id: 'key', label: 'Idempotency key', lesson: 'Fixed. The repeat carries the same key, so the hotel returns the first booking instead of making a second.' },
]
