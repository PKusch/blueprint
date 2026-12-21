// The Claude Certified Architect – Professional exam, as Anthropic's exam guide
// describes it. Facts come from the guide (version 1.1, effective 7 December
// 2026). Skill names are the guide's own headings; the plain-words lines and
// the business questions are this app's, written for someone new to the field.

export const GUIDE = {
  title: 'Claude Certified Architect – Professional Exam Guide',
  version: '1.1',
  effective: '2026-12-07',
  url: 'https://cc.sj-cdn.net/instructor/6nizmqk8tpzpfjvt6qmmav7rh/public/1794946420/Claude_Certified_Architect_-_Professional_Exam_Guide_Updated_Dec_7.pdf',
}

export const EXAM = {
  code: 'CCAR-P',
  questions: 70,
  scored: 60,
  unscored: 10,
  minutes: 120,
  passScore: 720,
  scaleMin: 100,
  scaleMax: 1000,
  feeUsd: 175,
  validMonths: 12,
  format: 'Scenario-based multiple choice. Each question says how many answers to pick.',
  prerequisite: 'None. The Foundations exam is recommended preparation, and the guide treats its content as assumed knowledge.',
  retakeWaitDays: [14, 30, 90],
  maxAttemptsPerYear: 4,
}

export const DOMAINS = [
  { id: 1, name: 'Solution Design and Architecture', plain: 'Designing the whole system', weight: 18 },
  { id: 2, name: 'Claude Models, Prompting, and Context Engineering', plain: 'Choosing the model and writing its instructions', weight: 13 },
  { id: 3, name: 'Integration', plain: "Connecting Claude to a company's systems", weight: 21 },
  { id: 4, name: 'Evaluation, Testing, and Optimization', plain: 'Proving it works, and keeping it affordable', weight: 17 },
  { id: 5, name: 'Governance, Safety, and Risk Management', plain: 'Keeping it safe and within the rules', weight: 16 },
  { id: 6, name: 'Stakeholder Communication and Lifecycle Management', plain: 'Promises, decisions and handing over', weight: 7 },
  { id: 7, name: 'Developer Productivity and Operational Enablement', plain: 'Rolling Claude Code out to teams', weight: 8 },
]

// Each skill: the guide's heading (name), what it means in plain words, and the
// question a business person would ask that this skill answers.
export const SKILLS = [
  // Domain 1
  { id: 'delegation', domain: 1, name: 'Task Delegation Between Claude and Humans',
    plain: 'Decide which steps of a business process Claude does, which a person keeps, and which they share. Judge each by whether a mistake can be undone, how much is at stake, and who answers for it.',
    question: 'Which parts of this process can we hand to Claude?' },
  { id: 'e2e', domain: 1, name: 'End-to-End Architecture Evaluation',
    plain: 'Look at a whole design (what goes in, what happens, what comes out, how it improves) and find the part that breaks first when traffic grows or someone untrusted uses it.',
    question: 'Where does this design break first?' },
  { id: 'pattern', domain: 1, name: 'Architectural Pattern Selection',
    plain: 'Choose the shape of the solution: fixed steps, an agent that picks its own steps, a single model call with extra tools or data, or packaged Skills. Then say where Claude\'s freedom stops.',
    question: 'Fixed steps, or let Claude decide?' },
  { id: 'orchestrator', domain: 1, name: 'Orchestrator and Subagent Decomposition',
    plain: 'When a lead agent hands parts of a job to helper agents, find where the split, the hand-overs or the final summary will go wrong, and check that failures can be seen and recovered from.',
    question: 'If we split this job across several agents, where will it go wrong?' },
  { id: 'value', domain: 1, name: 'Value-Based Architectural Decisions',
    plain: 'Pick the option that brings the most measurable business value within a cost or service-level limit, and weigh feature requests by the value they bring.',
    question: 'Which option is worth the money?' },
  { id: 'surface', domain: 1, name: 'Deployment Surface and Agent Runtime Selection',
    plain: "Choose where Claude runs (Anthropic's own API, Amazon Bedrock, Google Vertex AI or Microsoft Foundry) and who runs the agent, given rules on where data lives, compliance, which models are offered and who looks after it. Then name what that choice gives up.",
    question: 'Where should Claude run for us, and what do we give up?' },

  // Domain 2
  { id: 'tier', domain: 2, name: 'Model Tier Selection',
    plain: 'Pick the Claude model that meets every hard limit on speed, cost and quality, and say why each other model fails one of them.',
    question: 'Which model is good enough, fast enough and cheap enough?' },
  { id: 'sysprompt', domain: 2, name: 'System Prompt Diagnosis and Revision',
    plain: "Find what is missing from Claude's standing instructions when answers come out poor or inconsistent, and fix it without boxing Claude in too tightly.",
    question: 'Why are the answers inconsistent?' },
  { id: 'technique', domain: 2, name: 'Prompting Technique Selection',
    plain: 'Match the prompting method to the mistake you see: no examples, a few examples, asking it to reason step by step or using its built-in thinking, or a fixed answer format. Do not pay for more than the task needs.',
    question: "What's the cheapest fix for this kind of mistake?" },
  { id: 'tokens', domain: 2, name: 'Context Composition and Token Economics',
    plain: 'Look at what fills each request and how much is reused from the cache, against a budget and a number of calls, and cut what the task does not need.',
    question: 'What are we paying to send every time?' },
  { id: 'cache', domain: 2, name: 'Cache Breakpoints and Reusable Packaging',
    plain: 'Order a repeated prompt so the parts that never change come first and the changing parts come last, and package reusable parts as modules or Skills, so more of it can be reused.',
    question: 'How do we stop paying for the same text twice?' },
  { id: 'lifecycle', domain: 2, name: 'Reasoning Effort and Context Lifecycle',
    plain: 'Decide how hard Claude should think, and how a long-running agent keeps working well over a long session: trimming old context, a memory tool, or summarising what came before (compaction).',
    question: 'How does a long-running agent stay sharp?' },

  // Domain 3
  { id: 'leastpriv', domain: 3, name: 'Least-Privilege Tool Configuration',
    plain: 'Give each agent only the tools and access its job needs. Remove, narrow or replace the rest.',
    question: 'Does this agent have more access than its job needs?' },
  { id: 'auth', domain: 3, name: 'Authentication and Authorization Posture',
    plain: 'Check how a design proves who is calling and what they may do, find where a key could leak or access could grow, and fix each one.',
    question: 'Where could a key leak or a permission grow?' },
  { id: 'binding', domain: 3, name: 'Relieving the Binding Performance Constraint',
    plain: 'When accuracy or speed is the main problem, pick the one change (how much is looked up, which model, caching, how calls are made) that fixes it with the least harm to the other.',
    question: 'What single change fixes our biggest problem?' },
  { id: 'monitoring', domain: 3, name: 'Instrumentation and Monitoring Gaps',
    plain: 'After a failure went unnoticed in a large agent system, find what was not being measured and the monitoring that would have caught it.',
    question: "Why didn't we notice it was broken?" },
  { id: 'retrieval', domain: 3, name: 'Retrieval Architecture Selection',
    plain: 'Choose how Claude finds information: a ready-built search index (RAG), letting the agent search with tools, or putting the whole collection in front of it. Decide by the documents, the questions, speed and cost.',
    question: 'How should Claude find the right document?' },
  { id: 'connection', domain: 3, name: 'Connection Mechanism Selection',
    plain: 'Choose how systems connect: MCP, a direct API or command line, or one agent handing over to another. Decide by speed, security and whether the connection must remember things between calls.',
    question: "What's the right way to plug this in?" },
  { id: 'progressive', domain: 3, name: 'Progressive Discovery vs. Monolithic Context Loading',
    plain: 'Decide whether to load everything into Claude\'s context up front, or let it find what it needs step by step.',
    question: 'Give Claude everything now, or let it look things up?' },
  { id: 'reliability', domain: 3, name: 'Production Reliability Controls',
    plain: 'Read error logs or traffic data and choose the fix (handling rate limits, retrying with waits, making repeated actions safe, or switching to a backup route) without making anything happen twice.',
    question: 'Why did the customer get charged twice?' },

  // Domain 4
  { id: 'coverage', domain: 4, name: 'Evaluation Coverage Gaps',
    plain: 'After a failure reached customers, find which measure the tests were missing (accuracy, sticking to the sources, speed, cost, safety, security) and the one that would have caught it.',
    question: 'What should our tests have measured?' },
  { id: 'derive', domain: 4, name: 'Deriving Evaluations from Business Processes',
    plain: 'Turn a real business process into a test for one decision (a new model, a new prompt, a release), set the pass mark from the business result, and test on the kind of work it really sees.',
    question: 'What would prove this change is safe to ship?' },
  { id: 'judge', domain: 4, name: 'LLM-as-Judge Design and Bias',
    plain: 'When an AI grader disagrees with human reviewers, find the bias behind it (favouring the first answer shown, longer answers, its own style, or drifting over time) and correct it.',
    question: 'Why does the AI grader disagree with our reviewers?' },
  { id: 'experiment', domain: 4, name: 'Experimental Design for Configuration Comparison',
    plain: 'Compare two prompts or models fairly within a budget, running each case enough times to tell a real difference from chance.',
    question: 'Is version B really better, or did we get lucky?' },
  { id: 'rootcause', domain: 4, name: 'Root-Cause Isolation from Logs and Traces',
    plain: 'From the logs, tell whether a failure came from the prompt, the search, a made-up answer, a tool or helper agent, or the wrong model, and say how to fix it.',
    question: 'What actually caused this wrong answer?' },
  { id: 'costopt', domain: 4, name: 'Cost and Latency Optimization',
    plain: 'Read cost and speed data, including how often the cache is used, find where the money and time go, and cut them without dropping below the agreed quality.',
    question: 'Where is the money going?' },
  { id: 'migration', domain: 4, name: 'Model Version Migration',
    plain: 'When a model is being retired, use test results for its replacement to decide whether to stay on the current version for now, rework prompts, re-run the baseline tests, or wait.',
    question: 'Our model is being retired. What now?' },

  // Domain 5
  { id: 'guardrail', domain: 5, name: 'Guardrail Placement',
    plain: 'Find where a safety check must sit to block a described misuse without getting in the way of legitimate use.',
    question: 'Where do we put the check that stops misuse?' },
  { id: 'injection', domain: 5, name: 'Prompt Injection Surface and Controls',
    plain: 'Find every place outside text reaches Claude (documents, tool results, MCP servers, third-party Skills) and add controls so that text is treated as information, never as orders.',
    question: 'Could a document trick Claude into obeying it?' },
  { id: 'risk', domain: 5, name: 'Risk Assessment and Ranking',
    plain: "List a deployment's risks (ways in for attackers, ways it can fail, running out of tokens or quota, depending on outside suppliers) and rank them by exposure.",
    question: 'Which risk do we deal with first?' },
  { id: 'hitl', domain: 5, name: 'Human-in-the-Loop Checkpoints',
    plain: 'Decide where a person must approve before an agent acts: at steps that cannot be undone or carry high stakes, without holding up the safe ones.',
    question: 'Where must a person say yes?' },
  { id: 'compliance', domain: 5, name: 'Architectural Controls for Compliance Obligations',
    plain: "Match a legal or compliance duty to the design controls that prove it is met: where data is processed, how long it is kept (including zero data retention), removing personal data, audit logs, and keeping each customer's data apart.",
    question: 'Which controls prove we meet this rule?' },
  { id: 'bias', domain: 5, name: 'Bias Source Identification and Mitigation',
    plain: 'When results differ unfairly between groups, work out whether the cause is the data, how the prompt frames things, or how the test was designed, and pick the fix for that cause.',
    question: 'Why does it treat one group differently?' },

  // Domain 6
  { id: 'commitments', domain: 6, name: 'Unsupportable Commitments in Requirements and SLAs',
    plain: 'Spot a promise in meeting notes or a draft service agreement that the design cannot keep, and change the requirement or the design.',
    question: "Have we promised something we can't deliver?" },
  { id: 'adr', domain: 6, name: 'Architecture Decision Records',
    plain: 'Fix a written design decision so it states the trade-off and the risk that remains, without claiming more certainty about the model than anyone has.',
    question: 'Does this decision record tell the whole truth?' },
  { id: 'handoff', domain: 6, name: 'Operational Handoff Completeness',
    plain: 'Find the missing assumption, dependency or step-by-step instruction (runbook) that would stop the team taking over from running the system.',
    question: 'Could the operations team run this tomorrow without us?' },

  // Domain 7
  { id: 'packaging', domain: 7, name: 'Packaging and Distributing Claude Code Workflows',
    plain: 'Share a Claude Code setup that works for one team across the company (as a plugin with skills, hooks, helper agents, commands and MCP settings, through a marketplace and managed settings) and decide what is enforced centrally.',
    question: 'How do we roll this out to every team safely?' },
  { id: 'sdkconfig', domain: 7, name: 'Agent SDK and Claude Code Configuration',
    plain: 'Set up Claude Code or the Agent SDK for a team (permission modes, hooks, helper agents, running unattended in a pipeline) within agreed safety limits.',
    question: 'How much can it do without asking?' },
  { id: 'accountability', domain: 7, name: 'Accountability for AI-Generated Code',
    plain: 'Check how a team reviews code that AI wrote, and find the control that keeps a named person responsible for it.',
    question: 'Who owns code that Claude wrote?' },
]

export const skillById = Object.fromEntries(SKILLS.map((s) => [s.id, s]))
export const domainById = Object.fromEntries(DOMAINS.map((d) => [d.id, d]))
export const skillsIn = (domainId) => SKILLS.filter((s) => s.domain === domainId)
