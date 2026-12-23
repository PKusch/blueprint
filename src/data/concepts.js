// The key ideas behind the exam, in the order they build on each other.
// Facts are checked against the Claude docs pages listed in `sources`
// (read 21 December 2026, or on the date in `checked`). `skills` are the exam guide skills that use the idea.

export const CONCEPTS = [
  {
    id: 'model', title: 'Claude, the model', picture: 'model',
    oneLine: 'One family of AI models, in different sizes for different jobs.',
    plain: [
      'Claude reads text (and images) and writes a reply. It comes as a family of models. At the time of writing the docs list Haiku 5.5 as the fastest, for high-volume work; Sonnet 5.6 as the balance of speed and intelligence; Opus 5.6 for long-running coding and knowledge work; and Fable 5.2 for the most demanding reasoning.',
      'Choosing one is a trade between what it can do, how fast it answers and what it costs. The docs suggest setting a quality bar with tests first, then picking the model that clears it.',
    ],
    like: 'Hiring for a job: you do not send your most senior expert to answer every routine phone call, and you do not give the routine caller a board-level decision.',
    why: 'Model choice sets the cost and speed of everything built on top. The exam gives you a workload with hard limits on speed, cost and quality, and asks which model meets all of them, and why each other one fails.',
    watch: '"Always use the most capable model" is usually a wrong answer. So is "the cheapest", if nothing was tested.',
    skills: ['tier', 'binding', 'migration'],
    sources: ['https://platform.claude.com/docs/en/about-claude/models/choosing-a-model', 'https://platform.claude.com/docs/en/models/overview'],
  },
  {
    id: 'prompts', title: 'Instructions (the system prompt)', picture: 'prompts',
    oneLine: "Claude's job description: its role, what to do, what not to do, and the answer format.",
    plain: [
      'Before any conversation, Claude is given standing instructions, called the system prompt. Good instructions say the role, the task, the limits and the shape of the answer.',
      'Examples of a good answer (often called few-shot examples) are one of the strongest ways to get a consistent format. For harder problems Claude can be asked to reason before answering, or use its built-in thinking.',
    ],
    like: 'A new colleague\'s first-day briefing. A vague briefing gets vague work, and no briefing can cover every case.',
    why: 'Many failures in the exam\'s scenarios trace back to instructions that left something out. You will be asked to spot what is missing and pick the fix that does not over-tighten.',
    watch: 'A prompt line is guidance, not a lock. Where something must never happen (a payment, an email to the wrong person), the exam expects a control in code, not a sentence in the prompt.',
    skills: ['sysprompt', 'technique'],
    sources: ['https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/claude-prompting-best-practices'],
  },
  {
    id: 'context', title: 'The context window', picture: 'context',
    oneLine: 'Everything Claude can see in one go. If it is not there, Claude does not know it.',
    plain: [
      'The docs describe the context window as Claude\'s working memory: everything it can refer to while writing a reply, including the reply itself. Instructions, the conversation, documents, tool results and tool descriptions all count.',
      'It is measured in tokens (pieces of words). Most current models have room for about a million. But more is not automatically better: as it fills, Claude\'s accuracy and recall get worse.',
      'For long jobs, older material can be summarised (compaction) or cleared (context editing). Nothing is dropped automatically: an over-full request is refused.',
    ],
    like: 'A desk. Claude can only work with the papers on it, and a desk piled high makes the right page harder to find.',
    why: 'Most design choices are about what goes on the desk: everything up front, or looked up when needed; full documents, or the right passages; a long history, or a summary.',
    watch: '"Just give it everything" trades cost and accuracy for convenience. The exam asks you to justify what goes in.',
    skills: ['tokens', 'lifecycle', 'progressive'],
    sources: ['https://platform.claude.com/docs/en/build-with-claude/context-windows'],
  },
  {
    id: 'caching', title: 'Tokens, cost and caching', picture: 'caching', diagram: 'order',
    oneLine: 'You pay by the piece of text, and text that repeats at the start can be reused cheaply.',
    plain: [
      'Claude is billed per token, for what goes in and what comes out. Output costs five times as much as input on the current price list.',
      'Prompt caching lets a repeated opening part of a request (the prefix) be reused. Reading from the cache costs a small fraction of normal input. A cache lasts 5 minutes by default, or an hour at extra cost, and every use refreshes it.',
      'Only an unchanged start can be reused. The first change, and everything after it, is paid in full. Cached text still takes up room on the desk: caching changes the price, not the space.',
    ],
    like: 'A printer that keeps the letterhead plate ready. Change the letterhead and you pay to make a new plate.',
    why: 'Cost questions on the exam often come down to what is sent with every call and whether it is in the right order to be reused.',
    watch: 'Putting the changing part (today\'s question) first stops anything after it from being cached.',
    skills: ['cache', 'tokens', 'costopt'],
    sources: ['https://platform.claude.com/docs/en/build-with-claude/prompt-caching', 'https://platform.claude.com/docs/en/about-claude/pricing'],
  },
  {
    id: 'tools', title: 'Tools: how Claude acts', picture: 'tools', diagram: 'retry',
    oneLine: 'Claude asks for an action; your code (or Anthropic, for its own tools) carries it out.',
    plain: [
      'The docs put it plainly: the model never runs anything on its own. When Claude needs something done (look up a booking, send an email) it sends a structured request. Your code runs it and hands back the result.',
      'Some tools, such as web search and code execution, are run by Anthropic on its servers. The rest run on your side, which is where you can check, limit and log them.',
    ],
    like: 'A manager who can only send requests to staff. The staff decide whether a request is allowed before they act.',
    why: 'Because your code sits between Claude and your systems, that is where the real controls go: least access, approvals, limits on who an email can reach, safe retries.',
    watch: 'An agent with access it does not need is a risk with no benefit. The exam expects you to remove or narrow it.',
    skills: ['leastpriv', 'auth', 'reliability'],
    sources: ['https://platform.claude.com/docs/en/agents-and-tools/tool-use/how-tool-use-works'],
  },
  {
    id: 'agents', title: 'Agents: tools in a loop', picture: 'agents',
    oneLine: 'Claude working through a task step by step, deciding its next move until it is done.',
    plain: [
      'An agent is Claude using tools in a loop: it decides a step, a tool runs, it looks at the result and decides the next step, until the job is finished.',
      'A lead agent (an orchestrator) can split a big job and hand pieces to helper agents (subagents), then put their results together. Anthropic also runs agents for you through Claude Managed Agents, which suits long-running work; with the Messages API you run the loop yourself.',
    ],
    like: 'A project lead with a team. Good briefs and clear hand-offs decide whether the pieces fit together at the end.',
    why: 'The exam asks when an agent is worth its extra freedom compared with fixed steps, and where a split between agents will break: unclear tasks, lost context in hand-offs, or failures nobody sees.',
    watch: 'If the steps are known and must be the same every time, a fixed workflow usually beats an agent.',
    skills: ['pattern', 'orchestrator', 'surface', 'monitoring'],
    sources: ['https://platform.claude.com/docs/en/agents-and-tools/tool-use/how-tool-use-works', 'https://platform.claude.com/docs/en/managed-agents/overview'],
  },
  {
    id: 'mcp', title: 'MCP: one way to plug in', picture: 'mcp',
    oneLine: 'A standard way to connect Claude to outside tools and data.',
    plain: [
      'MCP stands for Model Context Protocol. The docs describe it as giving an agent access to external tools, data sources and services through a standardized protocol. Each system is offered by an MCP server.',
      'Claude can connect to remote MCP servers directly from the API (the MCP connector), and Claude Code and Managed Agents can use them too.',
    ],
    like: 'A standard plug socket. Each appliance gets one plug, rather than being wired into the wall.',
    why: 'You will choose between MCP, calling a system\'s API directly, or handing over to another agent, depending on speed, security and whether the connection must remember things.',
    watch: 'Every MCP server\'s replies are outside text reaching Claude. Treat them as information, never as orders.',
    skills: ['connection', 'injection', 'leastpriv'],
    sources: ['https://platform.claude.com/docs/en/agents-and-tools/mcp-connector', 'https://platform.claude.com/docs/en/managed-agents/mcp-connector'],
  },
  {
    id: 'retrieval', title: 'Finding the right information', picture: 'retrieval',
    oneLine: 'Search your documents for the passages that matter and give those to Claude.',
    plain: [
      'When documents are too many to put on the desk, a search step picks the most relevant passages and only those are sent with the question. This is called retrieval-augmented generation, or RAG.',
      'Search by meaning uses embeddings: numbers that place similar text close together. Anthropic does not make its own embedding model; its docs point to Voyage AI. Claude can also cite the passages you give it.',
      'Other options: let an agent search with tools as it works, or, for a small collection, give Claude all of it.',
    ],
    like: 'A librarian who brings you the three right pages instead of the whole library. If the librarian picks wrong, you never see the right page.',
    why: 'The exam asks which approach fits a given collection of documents, kind of question, speed and budget, and what to fix when answers miss.',
    watch: 'A confident answer that is not in the documents is a grounding failure, not a search speed problem.',
    skills: ['retrieval', 'progressive', 'coverage'],
    sources: ['https://platform.claude.com/docs/en/build-with-claude/embeddings', 'https://platform.claude.com/docs/en/build-with-claude/search-results'],
  },
  {
    id: 'skills', title: 'Skills: packaged know-how', picture: 'skills',
    oneLine: 'A folder of instructions and helpers that Claude opens only when the task needs it.',
    plain: [
      'A Skill is a folder with a short description, instructions, and optionally templates and scripts. Claude always sees the short description (about 100 tokens), reads the instructions only when the task calls for them, and opens other files only if needed.',
      'This lets a lot of know-how be available without filling the desk. The docs advise using only Skills from trusted sources.',
    ],
    like: 'Labelled binders on a shelf. You read the spines, and take down only the one you need.',
    why: 'Skills are one of the architecture patterns the exam names, and a way to reuse instructions across teams. Third-party Skills are also a way for untrusted text to reach Claude.',
    watch: 'A Skill from an unknown source is code and instructions you did not write. Treat it like any other supplier.',
    skills: ['pattern', 'cache', 'packaging', 'injection'],
    sources: ['https://platform.claude.com/docs/en/agents-and-tools/agent-skills/overview'],
  },
  {
    id: 'evals', title: 'Evaluations: proving it works', picture: 'evals',
    oneLine: 'Real test cases, a pass mark set by the business, and a score before anything goes live.',
    plain: [
      'The docs say to start by defining success: specific, measurable and tied to what the business needs. Then build a set of test cases that look like real work.',
      'Grading can be done by code (fastest and most reliable, where possible), by people (flexible but slow), or by another model acting as judge (fast, but check it agrees with people first). The docs favour many automatically graded cases over a few hand-graded ones.',
    ],
    like: 'A driving test: set before anyone gets the keys, with conditions like the real road.',
    why: 'Evaluation is 17% of the exam. You will be asked what a test suite missed, how to compare two versions fairly, and why an AI grader disagrees with people.',
    watch: 'One run of a test is not proof: Claude\'s answers vary a little from run to run.',
    skills: ['coverage', 'derive', 'judge', 'experiment'],
    sources: ['https://platform.claude.com/docs/en/test-and-evaluate/develop-tests'],
  },
  {
    id: 'guardrails', title: 'Guardrails and human approval', picture: 'guardrails', diagram: 'gates',
    oneLine: 'Checks placed where a mistake would be costly, and nowhere they only slow things down.',
    plain: [
      'Guardrails are the controls around Claude: what it may access, what it may do, what a person must approve, and what is logged.',
      'The exam guide is clear on where approval belongs: at steps that cannot be undone or carry high stakes. Steps that only read, or can be reversed, should not wait for a person. A rule enforced in code can replace a person\'s check.',
    ],
    like: 'Crash barriers on a mountain road: at the drops, not on every straight.',
    why: 'Governance and safety is 16% of the exam. You will place approvals, close a misuse path without blocking real users, and rank risks.',
    watch: 'Claude saying it is unsure is not a safety control for an irreversible step.',
    skills: ['hitl', 'guardrail', 'injection', 'risk', 'delegation'],
    sources: ['https://cc.sj-cdn.net/instructor/6nizmqk8tpzpfjvt6qmmav7rh/public/1794946420/Claude_Certified_Architect_-_Professional_Exam_Guide_Updated_Dec_7.pdf'],
  },
  {
    id: 'deployment', title: 'Where Claude runs, and where data goes', picture: 'deployment',
    oneLine: 'Five ways to reach Claude, each with different features, hosting and data handling.',
    plain: [
      'Claude is offered through the Claude API, Claude Platform on AWS (run by Anthropic, billed through AWS), Amazon Bedrock (run by AWS), Claude Models on Google Cloud (in two versions, one run by Anthropic and one by Google) and Microsoft Foundry. Features differ by platform: for example, the docs show Managed Agents is not on Foundry.',
      'Two data questions are separate. Residency is where processing happens and where data is stored. Retention is how long it is kept; zero data retention means prompts and replies are not stored after the response, with limited exceptions, and only some features qualify.',
    ],
    like: 'Choosing a bank branch versus where your money is kept versus how long the bank keeps your statements. Three different questions.',
    why: 'Regulated customers bring hard rules about where data may go. The exam asks you to name the rule that decides the platform, and what the choice gives up.',
    watch: 'Zero data retention does not answer a "data must stay in this region" requirement.',
    skills: ['surface', 'compliance'],
    sources: ['https://platform.claude.com/docs/en/manage-claude/data-residency', 'https://platform.claude.com/docs/en/manage-claude/api-and-data-retention', 'https://platform.claude.com/docs/en/models/overview'],
  },
  {
    id: 'design', title: 'Checking the whole design', picture: 'design', checked: '23 December 2026',
    oneLine: 'Follow the work from start to finish and find the part that gives way first.',
    plain: [
      'A system built on Claude has more parts than Claude: what comes in, the systems it looks things up in, what goes out, and how anyone learns that it went wrong.',
      'Reviewing the whole design means asking two questions of every part. What happens when ten times as many people use it? What happens when someone you do not trust uses it?',
    ],
    like: 'Planning a wedding for 200 in a hall with one narrow door. The food and the band can be perfect, and the evening still goes wrong at the door.',
    why: 'The exam describes a system that worked in a small trial and asks what breaks first at full size. The answer is often an ordinary system next to Claude, not Claude.',
    watch: 'A better model or a longer prompt does not help when the slow part is somewhere else.',
    skills: ['e2e', 'reliability', 'monitoring'],
    sources: ['https://cc.sj-cdn.net/instructor/6nizmqk8tpzpfjvt6qmmav7rh/public/1794946420/Claude_Certified_Architect_-_Professional_Exam_Guide_Updated_Dec_7.pdf'],
  },
  {
    id: 'value', title: 'Choosing by value', picture: 'value', checked: '23 December 2026',
    oneLine: 'Of the options that stay inside the limits, pick the one that brings the most you can measure.',
    plain: [
      'Every project has limits: what it may cost, how long people will wait, what the service agreement says. An option that breaks a limit is out, however good it looks.',
      'Among the ones left, compare what each brings in something you can count: hours saved, errors avoided, money earned. How often people ask for a feature is not the same as what it is worth.',
    ],
    like: 'Buying a car with a fixed budget. First cross out what you cannot afford, then compare what is left on what you need, not on which one the neighbours talk about.',
    why: 'You will be given several sensible options and a hard limit. Check the limit first, then the measurable value, and you can explain why each of the others loses.',
    watch: 'The option with the highest value is often a trap: it is the one that breaks the limit.',
    skills: ['value', 'costopt', 'tier'],
    sources: ['https://cc.sj-cdn.net/instructor/6nizmqk8tpzpfjvt6qmmav7rh/public/1794946420/Claude_Certified_Architect_-_Professional_Exam_Guide_Updated_Dec_7.pdf'],
  },
  {
    id: 'cause', title: 'Finding the cause of a wrong answer', picture: 'cause', checked: '23 December 2026',
    oneLine: 'Read the log step by step and stop at the first step that went wrong.',
    plain: [
      'When an answer is wrong, the cause can be the instructions, the search, a tool, a helper agent, the choice of model, or an answer that Claude made up. Each has a different fix.',
      'A log (or a trace, which follows one request through every step) shows what went into each step and what came out. Work through it in order. The first step with good input and bad output is where to look.',
    ],
    like: 'A parcel that arrives broken. You do not blame the person at the door; you check each handover until you find where it was last in one piece.',
    why: 'The exam shows you a short log and asks which part failed. If Claude answered exactly what the document said, and the document was out of date, the search is at fault and not Claude.',
    watch: 'Rewriting the prompt is the tempting fix for everything. It only helps when the prompt was the cause.',
    skills: ['rootcause', 'monitoring', 'retrieval'],
    sources: ['https://cc.sj-cdn.net/instructor/6nizmqk8tpzpfjvt6qmmav7rh/public/1794946420/Claude_Certified_Architect_-_Professional_Exam_Guide_Updated_Dec_7.pdf'],
  },
  {
    id: 'fairness', title: 'When results are unfair', picture: 'fairness', checked: '23 December 2026',
    oneLine: 'If one group gets worse results, find out which part causes it before you fix it.',
    plain: [
      'An assistant can work well on average and still work badly for one group of people. You only see that when you test each group separately.',
      'The gap can come from the data (one group is missing or out of date), from the instructions (a rule that sounds neutral but is not), or from the test itself (nobody checked that group). Each cause has its own fix.',
    ],
    like: 'A height chart by the ride at a fair. If shorter adults keep being turned away, look at who drew the line and why, not at the people in the queue.',
    why: 'You will be shown a gap between groups and asked for the cause and the matching fix. Afterwards, test again by group to show that the gap has closed.',
    watch: 'A line in the prompt that says "be fair" does not remove a rule, or a gap in the data, that causes the difference.',
    skills: ['bias', 'coverage', 'risk'],
    sources: ['https://cc.sj-cdn.net/instructor/6nizmqk8tpzpfjvt6qmmav7rh/public/1794946420/Claude_Certified_Architect_-_Professional_Exam_Guide_Updated_Dec_7.pdf'],
  },
  {
    id: 'paper', title: 'Promises, decisions and handing over', picture: 'paper', checked: '23 December 2026',
    oneLine: 'Three documents that keep a project honest once other people depend on it.',
    plain: [
      "A service agreement (SLA) says what you promise. Claude's answers can vary and can be wrong, so promise a target you have measured in testing, and say who checks the cases that matter most.",
      'A decision record (ADR) says what you chose, what you gave up and what could still go wrong. A runbook tells the team that takes over what to do when a known problem happens, such as a model being retired, and who to call.',
    ],
    like: 'Selling a house. The advert must be true, the survey lists the known faults, and the folder on the kitchen table explains how to restart the boiler.',
    why: 'The exam gives you a sentence from a meeting note, a contract or a decision record, and asks what is wrong with it. It also asks what is missing from a handover.',
    watch: 'Words like "always" and "never" about what Claude will say are a warning sign in any document.',
    skills: ['commitments', 'adr', 'handoff'],
    sources: ['https://cc.sj-cdn.net/instructor/6nizmqk8tpzpfjvt6qmmav7rh/public/1794946420/Claude_Certified_Architect_-_Professional_Exam_Guide_Updated_Dec_7.pdf', 'https://platform.claude.com/docs/en/about-claude/model-deprecations'],
  },
  {
    id: 'team', title: 'Claude Code for a whole team', picture: 'team', checked: '23 December 2026',
    oneLine: 'Set the limits in settings, share what works, and keep a person responsible for the code.',
    plain: [
      'Claude Code is the version of Claude that works on software. Its permission rules say what it may do, what it must ask about and what is blocked. The docs say these rules are enforced by Claude Code, not by the model. Hooks are small checks that always run at set moments.',
      'Settings can be personal, shared with a project, or set by the company, which the docs suggest for security rules. A plugin bundles a working setup so other teams can install it. For jobs with nobody watching, one mode refuses anything that was not approved beforehand.',
    ],
    like: 'A company car scheme. The company sets the rules, each team picks its cars, drivers adjust their own seat, and whoever is driving is responsible for the driving.',
    why: 'You will be asked what the company should fix in place, what teams may change, and how a named person stays responsible for code that AI wrote.',
    watch: 'Writing "do not touch the live system" in the instructions is a request. A block in the settings is a limit.',
    skills: ['sdkconfig', 'packaging', 'accountability'],
    sources: ['https://code.claude.com/docs/en/permissions', 'https://code.claude.com/docs/en/settings', 'https://code.claude.com/docs/en/hooks-guide', 'https://code.claude.com/docs/en/plugins', 'https://cc.sj-cdn.net/instructor/6nizmqk8tpzpfjvt6qmmav7rh/public/1794946420/Claude_Certified_Architect_-_Professional_Exam_Guide_Updated_Dec_7.pdf'],
  },
]

// The ideas in two parts, so that the list is not one long wall of cards.
const SPLIT = CONCEPTS.findIndex((c) => c.id === 'design')
export const PARTS = [
  { title: 'How it works', ideas: CONCEPTS.slice(0, SPLIT) },
  { title: 'Making the decision', ideas: CONCEPTS.slice(SPLIT) },
]

// The first idea that explains a skill, or undefined if none does.
export const ideaForSkill = (skillId) => CONCEPTS.find((c) => c.skills.includes(skillId))

export const conceptById = Object.fromEntries(CONCEPTS.map((c) => [c.id, c]))
