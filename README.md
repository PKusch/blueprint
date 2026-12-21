<div align="center">

# Blueprint

**See how AI systems built on Claude fit together.**

An unofficial, visual study guide for the Claude Certified Architect – Professional exam, written for people who don't write code.

[**Open it**](https://pkusch.github.io/blueprint/) · [What's inside](#whats-inside) · [Where the facts come from](#where-the-facts-come-from) · [Run it](#run-it-yourself)

</div>

## Why it exists

The Professional exam asks you to make the right call in a business situation: where a person must approve, why a customer got charged twice, which risk to deal with first. Most study material for it is long text and question banks written for engineers. Blueprint starts from the business question and shows the answer as something you can click.

## What's inside

- **The exam on one page.** All seven areas of the exam, each as wide as its share of the marks, with the 39 skills inside as plain questions ("Where must a person say yes?"). Each skill turns green or amber as you practise.
- **Diagrams you work, not read.**
  - *Where must a person say yes?* A six-step booking agent. Add and remove approvals until nothing dangerous is open and nobody waits for no reason.
  - *Why did the guest get booked twice?* A timeline of a slow booking. Try four fixes and see which one stops the double booking, and which only make it rarer.
- **21 practice questions**, three for each area, each explaining why the right answer wins and what is wrong with the others. Questions you miss come back first.
- **The exam at a glance**: length, pass mark, fee, retakes.

Your progress stays in your browser. Nothing is sent anywhere.

## Where the facts come from

- Exam facts, the seven areas, their weights and the 39 skills come from Anthropic's [Claude Certified Architect – Professional Exam Guide](https://cc.sj-cdn.net/instructor/6nizmqk8tpzpfjvt6qmmav7rh/public/1794946420/Claude_Certified_Architect_-_Professional_Exam_Guide_Updated_Dec_7.pdf), version 1.1, effective 7 December 2026. Skill names are the guide's; the plain-words explanations are this project's.
- Technical points are checked against the [Claude documentation](https://platform.claude.com/docs); questions that lean on a specific page link to it.
- The practice questions are written for this project. None is copied from the exam or from the guide's sample questions.

Anthropic can change the exam without notice. Check the current guide before you book.

## How far to trust it

- It is not made or endorsed by Anthropic.
- It covers all 39 skills on the map, but only 21 of them have a practice question so far, and two have a diagram.
- The guide expects experience building with Claude. Blueprint helps you understand the decisions; it does not replace doing the work.

## Run it yourself

Needs Node 22 or newer.

```bash
npm install
npm run dev
```

`npm test` checks the exam data against the guide (seven weights adding to 100, 39 skills), every question's answer, that right answers are not given away by length or position, and the logic behind both diagrams.

## Licence

MIT
