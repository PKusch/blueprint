import { EXAM, GUIDE } from './data/exam.js'

export default function ExamFacts() {
  const rows = [
    ['Exam code', EXAM.code],
    ['Questions', `${EXAM.questions}, of which ${EXAM.scored} count. ${EXAM.unscored} are trial questions that are not marked and not identified, so treat every one as real.`],
    ['Time', `${EXAM.minutes} minutes: under two minutes a question.`],
    ['Format', EXAM.format],
    ['Pass mark', `${EXAM.passScore} on a scale from ${EXAM.scaleMin} to ${EXAM.scaleMax.toLocaleString('en')}.`],
    ['Fee', `$${EXAM.feeUsd} (US dollars) per attempt.`],
    ['Before you sit it', EXAM.prerequisite],
    ['Lasts', `${EXAM.validMonths} months. Renewing on time is a free online check.`],
    ['If you fail', `Wait ${EXAM.retakeWaitDays.join(', then ')} days after each failed attempt. At most ${EXAM.maxAttemptsPerYear} attempts in any twelve months.`],
  ]
  return (
    <section aria-labelledby="facts-title">
      <h2 id="facts-title">The exam at a glance</h2>
      <p className="lede">
        The guide says the exam is written for experienced technical people. Most questions give you a business situation
        and ask for the best decision, so knowing <em>why</em> one option beats another matters more than knowing code.
      </p>
      <dl className="facts">
        {rows.map(([k, v]) => (
          <div key={k}><dt>{k}</dt><dd>{v}</dd></div>
        ))}
      </dl>
      <p className="source">
        Source: <a href={GUIDE.url} target="_blank" rel="noreferrer">{GUIDE.title}</a>, version {GUIDE.version}, effective {GUIDE.effective}.
        Anthropic can change the exam without notice, so check the current guide before you book.
      </p>
      <p className="muted">This is an unofficial study aid. It is not made by or endorsed by Anthropic, and it contains no real exam questions.</p>
    </section>
  )
}
