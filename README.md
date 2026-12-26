<div align="center">

# Blueprint

**Understand the decisions, not the code.**

An unofficial, visual study guide for the Claude Certified Architect – Professional exam, written for people who don't write code. Eighteen ideas drawn as pictures, the whole exam on one page, and practice with a timed mock exam.

[**Open it**](https://pkusch.github.io/blueprint/) · [What's inside](#whats-inside) · [Where the facts come from](#where-the-facts-come-from) · [Run it](#run-it-yourself)

<br>

<a href="https://pkusch.github.io/blueprint/"><img src="docs/screens/home-6.png" alt="Blueprint's start page: the three steps, Learn, Study and Drill" width="900"></a>

</div>

## Why it exists

The Professional exam asks you to make the right call in a business situation: where a person must approve, why a guest got booked twice, which risk to deal with first. Most study material for it is long text and question banks written for engineers. Blueprint starts from the business question and shows the answer as a picture you can click.

## What's inside

| | Step | What you do there |
|:-:|---|---|
| **1** | **Learn the ideas** | 18 ideas behind the exam questions, each drawn as a picture, and a word list |
| **2** | **Study the exam** | The whole exam on one page, plus three diagrams you can change |
| **3** | **Drill for the day** | 99 practice questions and a timed mock exam |
| | **About the exam** | Length, pass mark, price, retakes and what to expect on the day, from the official guide |

Your progress stays in your browser. Nothing is sent anywhere. Every page has its own address, so you can bookmark where you stopped.

### 1 · Learn the ideas

Twelve explain how it works: the model, its instructions, the context window, cost and caching, tools, agents, MCP, finding information, Skills, evaluations, guardrails, and where Claude runs. Six are about making the decision: checking the whole design, choosing by value, finding the cause of a wrong answer, unfair results, promises and handing over, and Claude Code for a whole team. Every one of the 39 exam skills has an idea behind it. Each idea has its own picture, the idea in plain words, an everyday comparison, why an architect needs it, the trap the exam sets, and links to the exam skills that use it.

A word list explains 37 terms in plain English, from agent to zero data retention.

<p align="center"><img src="docs/screens/learn-4.png" alt="Idea cards, each with a small picture" width="820"><br><sub>Eighteen ideas, in two parts</sub></p>

<p align="center"><img src="docs/screens/idea-3.png" alt="The caching idea: three calls where the repeated start becomes cheap" width="820"><br><sub>One idea: the picture, then why it matters</sub></p>

### 2 · Study the exam

All seven areas of the exam on one page, each as wide as its share of the marks, with the 39 skills inside as plain questions ("Where must a person say yes?"). Three diagrams you work rather than read:

- **Where must a person say yes?** A six-step booking agent. Add and remove approvals until nothing dangerous is open and nobody waits for no reason.
- **Why did the guest get booked twice?** A timeline of a slow booking. Try four fixes and see which one stops the double booking, and which only make it rarer.
- **What should go first?** The four parts of a request that is sent again and again. Move them until a repeat costs 11% of full price instead of 100%.

<p align="center"><img src="docs/screens/map-3.png" alt="The exam map: seven areas sized by their weight, with skills as questions" width="820"><br><sub>The exam on one page</sub></p>

<p align="center"><img src="docs/screens/gates-4.png" alt="The approvals diagram: six steps of a booking agent" width="820"><br><sub>Where must a person say yes? Click a step to add or remove an approval</sub></p>

<p align="center"><img src="docs/screens/retry-3.png" alt="The double booking timeline with the idempotency key fix chosen" width="820"><br><sub>Why did the guest get booked twice? Pick a fix and watch the timeline change</sub></p>

<p align="center"><img src="docs/screens/order-1.png" alt="The caching diagram: four parts of a request, with the policy manual reused and the rest at full price" width="820"><br><sub>What should go first? Move the parts and watch the price</sub></p>

### 3 · Drill for the day

99 practice questions: three for every skill in the three areas that carry the most marks, and two for every other skill. Each one explains why the right answer wins and what is wrong with the others, links to the idea behind it, and questions you miss come back first. You can practise only the ones you got wrong, answer from the keyboard, or clear your answers and start again. The timed mock exam is the size of the real one: 70 questions in 120 minutes. It gives each area its share of the marks, and starts with questions that were not in your last one. You can mark a question to come back to, and it warns you about blanks before you hand in. You see no answers until you hand in, then it shows your score by area and lets you practise what you got wrong.

<p align="center"><img src="docs/screens/practice-6.png" alt="A practice question answered, with the right answer in green and the explanation" width="820"><br><sub>Every answer explained</sub></p>

<p align="center"><img src="docs/screens/mock-6.png" alt="The timed mock exam with the clock running" width="820"><br><sub>Timed mock exam, the same length as the real one</sub></p>

## Where the facts come from

- Exam facts, the seven areas, their weights and the 39 skills come from Anthropic's [Claude Certified Architect – Professional Exam Guide](https://cc.sj-cdn.net/instructor/6nizmqk8tpzpfjvt6qmmav7rh/public/1794946420/Claude_Certified_Architect_-_Professional_Exam_Guide_Updated_Dec_7.pdf), version 1.1, effective 7 December 2026. Skill names are the guide's; the plain-words explanations are this project's.
- The ideas are checked against the exam guide, the [Claude documentation](https://platform.claude.com/docs) and the [Claude Code documentation](https://code.claude.com/docs). Each idea page links the pages it rests on and gives the date they were read. Questions that lean on a specific page link to it too.
- The practice questions are written for this project. None is copied from the exam or from the guide's sample questions.

Anthropic can change the exam without notice. Check the current guide before you book.

## How far to trust it

- It is not made or endorsed by Anthropic.
- Each of the 39 skills has two or three practice questions, and three diagrams cover a few of them. That is a start, not proof that you know the skill.
- The guide expects experience building with Claude. Blueprint helps you understand the decisions; it does not replace doing the work.

## Run it yourself

Needs Node 22 or newer.

```bash
npm install
npm run dev
```

`npm test` checks the exam data against the guide (seven weights adding to 100, 39 skills), that every skill has at least two questions, every question's answer, that right answers are not given away by length or position, that every idea points at real exam skills and has a picture, the mock exam's length, timing and scoring, and the logic behind the diagrams.

## Licence

MIT
