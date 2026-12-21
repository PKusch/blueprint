<div align="center">

# Blueprint

**See how AI systems built on Claude fit together.**

An unofficial, visual study guide for the Claude Certified Architect – Professional exam, written for people who don't write code.

[**Open it**](https://pkusch.github.io/blueprint/) · [What's inside](#whats-inside) · [Where the facts come from](#where-the-facts-come-from) · [Run it](#run-it-yourself)

<br>

<a href="https://pkusch.github.io/blueprint/"><img src="docs/screens/home.png" alt="Blueprint's start page: the three steps, Learn, Study and Drill" width="900"></a>

</div>

## Why it exists

The Professional exam asks you to make the right call in a business situation: where a person must approve, why a customer got charged twice, which risk to deal with first. Most study material for it is long text and question banks written for engineers. Blueprint starts from the business question and shows the answer as something you can click.

## What's inside

| | Step | What you do there |
|:-:|---|---|
| **1** | **Learn the ideas** | 12 ideas behind every exam question, each drawn as a picture |
| **2** | **Study the exam** | The whole exam on one page, plus two diagrams you can change |
| **3** | **Drill for the day** | 21 practice questions and a timed mock exam |

Your progress stays in your browser. Nothing is sent anywhere.

### 1 · Learn the ideas

The model, its instructions, the context window, cost and caching, tools, agents, MCP, finding information, Skills, evaluations, guardrails, and where Claude runs. Each idea has its own picture, the idea in plain words, an everyday comparison, why an architect needs it, the trap the exam sets, and links to the exam skills that use it.

<table>
<tr>
<td width="50%"><img src="docs/screens/learn.png" alt="Twelve idea cards, each with a small picture"></td>
<td width="50%"><img src="docs/screens/idea.png" alt="The caching idea: three calls where the repeated start becomes cheap"></td>
</tr>
<tr>
<td align="center"><sub>Twelve ideas, taken in order</sub></td>
<td align="center"><sub>One idea: the picture, then why it matters</sub></td>
</tr>
</table>

### 2 · Study the exam

All seven areas of the exam on one page, each as wide as its share of the marks, with the 39 skills inside as plain questions ("Where must a person say yes?"). Two diagrams you work rather than read:

- **Where must a person say yes?** A six-step booking agent. Add and remove approvals until nothing dangerous is open and nobody waits for no reason.
- **Why did the guest get booked twice?** A timeline of a slow booking. Try four fixes and see which one stops the double booking, and which only make it rarer.

<table>
<tr>
<td width="50%"><img src="docs/screens/map.png" alt="The exam map: seven areas sized by their weight, with skills as questions"></td>
<td width="50%"><img src="docs/screens/gates.png" alt="The approvals diagram: six steps of a booking agent"></td>
</tr>
<tr>
<td align="center"><sub>The exam on one page</sub></td>
<td align="center"><sub>Where must a person say yes?</sub></td>
</tr>
<tr>
<td colspan="2"><img src="docs/screens/retry.png" alt="The double booking timeline with the idempotency key fix chosen"></td>
</tr>
<tr>
<td colspan="2" align="center"><sub>Why did the guest get booked twice? Pick a fix and watch the timeline change</sub></td>
</tr>
</table>

### 3 · Drill for the day

21 practice questions, three for each area. Each one explains why the right answer wins and what is wrong with the others, and questions you miss come back first. The timed mock exam runs them all at the real exam's pace (120 minutes for 70 questions) with no answers until you hand in, then shows your score by area.

<table>
<tr>
<td width="50%"><img src="docs/screens/practice.png" alt="A practice question answered, with the right answer in green and the explanation"></td>
<td width="50%"><img src="docs/screens/mock.png" alt="The timed mock exam with the clock running"></td>
</tr>
<tr>
<td align="center"><sub>Every answer explained</sub></td>
<td align="center"><sub>Timed mock exam at the real pace</sub></td>
</tr>
</table>

## Where the facts come from

- Exam facts, the seven areas, their weights and the 39 skills come from Anthropic's [Claude Certified Architect – Professional Exam Guide](https://cc.sj-cdn.net/instructor/6nizmqk8tpzpfjvt6qmmav7rh/public/1794946420/Claude_Certified_Architect_-_Professional_Exam_Guide_Updated_Dec_7.pdf), version 1.1, effective 7 December 2026. Skill names are the guide's; the plain-words explanations are this project's.
- The twelve ideas are checked against the [Claude documentation](https://platform.claude.com/docs) (read 21 December 2026); each idea page links the pages it rests on. Questions that lean on a specific page link to it too.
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

`npm test` checks the exam data against the guide (seven weights adding to 100, 39 skills), every question's answer, that right answers are not given away by length or position, that every idea points at real exam skills and has a picture, the mock exam's timing and scoring, and the logic behind both diagrams.

## Licence

MIT
