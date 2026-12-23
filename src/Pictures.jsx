// One picture per key concept, drawn as plain SVG so it scales and prints.
// Each picture is a scene from ordinary work, labelled in plain words.

const C = {
  // Dark palette from terroir-study: gold lines, warm cream text, dark fills.
  navy: '#C4A962', blue: '#7BA3B8', sky: '#1e2a30', pale: '#181818', line: '#4A4A4A',
  green: '#7BC47B', greenPale: '#1a2a1e', amber: '#D9A25B', amberPale: '#262014',
  red: '#C47B7B', redPale: '#2a1f1f', ink: '#F2F2F2', muted: '#A3A3A3', white: '#141414',
}

function Frame({ title, children, h = 300 }) {
  return (
    <svg viewBox={`0 0 640 ${h}`} role="img" aria-label={title} className="picture">
      <title>{title}</title>
      {children}
    </svg>
  )
}
const T = ({ x, y, children, size = 14, weight = 400, fill = C.ink, anchor = 'middle' }) => (
  <text x={x} y={y} fontSize={size} fontWeight={weight} fill={fill} textAnchor={anchor} fontFamily="'Source Sans 3', system-ui, sans-serif">{children}</text>
)
const Box = ({ x, y, w, h, fill = C.white, stroke = C.line, r = 8, dash }) => (
  <rect x={x} y={y} width={w} height={h} rx={r} fill={fill} stroke={stroke} strokeWidth="2" strokeDasharray={dash} />
)
const Arrow = ({ x1, y1, x2, y2, color = C.blue, label, lx, ly }) => (
  <g>
    <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={color} strokeWidth="3" markerEnd={`url(#head-${color.slice(1)})`} />
    {label && <T x={lx ?? (x1 + x2) / 2} y={ly ?? (y1 + y2) / 2 - 8} size={12} fill={C.muted}>{label}</T>}
  </g>
)
const Heads = () => (
  <defs>
    {[C.blue, C.red, C.green, C.muted, C.navy].map((c) => (
      <marker key={c} id={`head-${c.slice(1)}`} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
        <path d="M0,0 L10,5 L0,10 z" fill={c} />
      </marker>
    ))}
  </defs>
)

// 1. The model: one family, different sizes.
function Model() {
  const models = [
    { x: 40, w: 150, label: 'Smaller', speed: 3, cost: 1, power: 1 },
    { x: 245, w: 150, label: 'Middle', speed: 2, cost: 2, power: 2 },
    { x: 450, w: 150, label: 'Largest', speed: 1, cost: 3, power: 3 },
  ]
  const bar = (x, y, n, color, label) => (
    <g>
      <T x={x} y={y + 11} size={12} anchor="start" fill={C.muted}>{label}</T>
      {[0, 1, 2].map((i) => <rect key={i} x={x + 60 + i * 24} y={y} width="20" height="12" rx="3" fill={i < n ? color : C.pale} />)}
    </g>
  )
  return (
    <Frame title="Three Claude models side by side: smaller ones are faster and cheaper, larger ones handle harder work">
      {models.map((m, i) => (
        <g key={m.label}>
          <Box x={m.x} y={40 + (2 - i) * 20} w={m.w} h={190 - (2 - i) * 20} fill={C.pale} stroke={C.navy} />
          <T x={m.x + m.w / 2} y={75 + (2 - i) * 20} size={16} weight={600}>{m.label}</T>
          {bar(m.x + 12, 110 + (2 - i) * 14, m.speed, C.green, 'Speed')}
          {bar(m.x + 12, 136 + (2 - i) * 10, m.cost, C.amber, 'Cost')}
          {bar(m.x + 12, 162 + (2 - i) * 6, m.power, C.blue, 'Hard work')}
        </g>
      ))}
      <T x={320} y={265} size={14} fill={C.muted}>Pick the smallest one that passes your tests: no more power than the job needs.</T>
    </Frame>
  )
}

// 2. The context window: a desk with limited space.
function Context() {
  const layers = [
    { label: 'Standing instructions', h: 34, fill: C.sky },
    { label: 'Conversation so far', h: 50, fill: C.pale },
    { label: 'Documents you gave it', h: 60, fill: C.amberPale },
    { label: 'Results from tools', h: 34, fill: C.greenPale },
    { label: 'Its answer', h: 26, fill: C.white },
  ]
  let y = 230
  return (
    <Frame title="The context window as a stack of everything Claude can see at once, with a limit line at the top">
      <Box x={150} y={30} w={240} h={210} fill="none" stroke={C.navy} />
      <line x1={140} y1={30} x2={400} y2={30} stroke={C.red} strokeWidth="3" strokeDasharray="6 4" />
      <T x={410} y={35} anchor="start" size={13} fill={C.red}>The limit</T>
      {layers.map((l) => {
        y -= l.h
        return (
          <g key={l.label}>
            <rect x={154} y={y} width={232} height={l.h - 2} rx="4" fill={l.fill} stroke={C.line} />
            <T x={270} y={y + l.h / 2 + 4} size={13}>{l.label}</T>
          </g>
        )
      })}
      <T x={410} y={150} anchor="start" size={13} fill={C.muted}>Everything here is all</T>
      <T x={410} y={168} anchor="start" size={13} fill={C.muted}>Claude can see. If it is</T>
      <T x={410} y={186} anchor="start" size={13} fill={C.muted}>not on the desk, Claude</T>
      <T x={410} y={204} anchor="start" size={13} fill={C.muted}>does not know it.</T>
      <T x={320} y={275} size={14} fill={C.muted}>A fuller desk is not better: recall drops, so clear old papers or summarise them.</T>
    </Frame>
  )
}

// 3. Tokens, cost and caching: the same start, reused.
function Caching() {
  const row = (y, label, cached) => (
    <g>
      <T x={30} y={y + 22} anchor="start" size={13} weight={600}>{label}</T>
      <rect x={130} y={y} width={300} height={34} rx="4" fill={cached ? C.greenPale : C.amberPale} stroke={cached ? C.green : C.amber} />
      <T x={280} y={y + 22} size={13}>Manual + instructions (same every time)</T>
      <rect x={434} y={y} width={120} height={34} rx="4" fill={C.amberPale} stroke={C.amber} />
      <T x={494} y={y + 22} size={13}>New question</T>
      <T x={566} y={y + 22} anchor="start" size={13} fill={cached ? C.green : C.red} weight={600}>{cached ? 'cheap' : 'full price'}</T>
    </g>
  )
  return (
    <Frame title="Three requests that start with the same manual; after the first, that shared start is reused from the cache and costs much less">
      <T x={320} y={28} size={14} fill={C.muted}>Claude is paid for by the piece of text (a token), in and out.</T>
      {row(50, 'Call 1', false)}
      {row(100, 'Call 2', true)}
      {row(150, 'Call 3', true)}
      <rect x={130} y={210} width={18} height={14} fill={C.greenPale} stroke={C.green} />
      <T x={154} y={222} anchor="start" size={13}>Reused from the cache</T>
      <rect x={320} y={210} width={18} height={14} fill={C.amberPale} stroke={C.amber} />
      <T x={344} y={222} anchor="start" size={13}>Paid in full</T>
      <T x={320} y={265} size={14} fill={C.muted}>Only an unchanged start can be reused, so the parts that never change go first.</T>
    </Frame>
  )
}

// 4. Instructions: a job description and worked examples.
function Prompts() {
  return (
    <Frame title="A job description card for Claude: role, what to do, what not to do, the answer format and two examples">
      <Box x={60} y={20} w={300} h={250} fill={C.white} stroke={C.navy} />
      <T x={210} y={48} size={16} weight={600}>Job description</T>
      {[['Your role', 'Support assistant for a hotel group'], ['Do', 'Answer from the booking policy'], ["Don't", 'Promise refunds yourself'], ['Format', 'Three short lines, then a link']].map(([k, v], i) => (
        <g key={k}>
          <T x={80} y={84 + i * 40} anchor="start" size={13} weight={600} fill={C.blue}>{k}</T>
          <T x={80} y={102 + i * 40} anchor="start" size={13}>{v}</T>
        </g>
      ))}
      <Box x={400} y={40} w={190} h={90} fill={C.greenPale} stroke={C.green} />
      <T x={495} y={66} size={13} weight={600}>Example 1</T>
      <T x={495} y={88} size={12} fill={C.muted}>Question → model answer</T>
      <Box x={410} y={150} w={190} h={90} fill={C.greenPale} stroke={C.green} />
      <T x={505} y={176} size={13} weight={600}>Example 2</T>
      <T x={505} y={198} size={12} fill={C.muted}>Question → model answer</T>
      <T x={500} y={268} size={13} fill={C.muted}>Examples show the shape you want.</T>
    </Frame>
  )
}

// 5. Tools: Claude asks, your code does.
function Tools() {
  return (
    <Frame title="Claude asks for a tool, the company's own code runs it against the booking system, and the result comes back to Claude">
      <Heads />
      <Box x={30} y={100} w={150} h={80} fill={C.sky} stroke={C.navy} />
      <T x={105} y={135} size={16} weight={600}>Claude</T>
      <T x={105} y={156} size={12} fill={C.muted}>decides what it needs</T>
      <Box x={245} y={100} w={150} h={80} fill={C.pale} stroke={C.navy} />
      <T x={320} y={135} size={16} weight={600}>Your code</T>
      <T x={320} y={156} size={12} fill={C.muted}>checks and runs it</T>
      <Box x={460} y={100} w={150} h={80} fill={C.amberPale} stroke={C.amber} />
      <T x={535} y={135} size={16} weight={600}>Your systems</T>
      <T x={535} y={156} size={12} fill={C.muted}>bookings, payments</T>
      <Arrow x1={180} y1={120} x2={243} y2={120} label='"check room 214"' ly={70} lx={212} />
      <Arrow x1={395} y1={120} x2={458} y2={120} />
      <Arrow x1={458} y1={165} x2={397} y2={165} color={C.green} />
      <Arrow x1={243} y1={165} x2={182} y2={165} color={C.green} label="the answer" lx={212} ly={210} />
      <T x={320} y={260} size={14} fill={C.muted}>Claude never runs anything itself: it asks, and your code (or Anthropic, for its own tools) does it.</T>
    </Frame>
  )
}

// 6. Agents: a loop until done; a lead with helpers.
function Agents() {
  const cx = 190, cy = 140, r = 85
  const pts = [['Plan', -90], ['Act', 0], ['Check', 90], ['Adjust', 180]]
  return (
    <Frame title="An agent works in a loop of plan, act, check and adjust until the job is done; a lead agent can hand parts to helper agents">
      <Heads />
      <circle cx={cx} cy={cy} r={r} fill="none" stroke={C.line} strokeWidth="3" strokeDasharray="4 6" />
      {pts.map(([label, deg]) => {
        const a = (deg * Math.PI) / 180
        const x = cx + r * Math.cos(a), y = cy + r * Math.sin(a)
        return (
          <g key={label}>
            <circle cx={x} cy={y} r="30" fill={C.sky} stroke={C.navy} strokeWidth="2" />
            <T x={x} y={y + 5} size={13} weight={600}>{label}</T>
          </g>
        )
      })}
      <T x={cx} y={cy + 5} size={13} fill={C.muted}>until done</T>
      <Box x={400} y={40} w={200} h={50} fill={C.pale} stroke={C.navy} />
      <T x={500} y={70} size={14} weight={600}>Lead agent</T>
      {[0, 1, 2].map((i) => (
        <g key={i}>
          <line x1={500} y1={90} x2={430 + i * 70} y2={150} stroke={C.muted} strokeWidth="2" />
          <Box x={395 + i * 70} y={150} w={70} h={44} fill={C.white} stroke={C.line} />
          <T x={430 + i * 70} y={177} size={12}>Helper</T>
        </g>
      ))}
      <T x={500} y={225} size={12} fill={C.muted}>Each helper gets one clear piece,</T>
      <T x={500} y={242} size={12} fill={C.muted}>and the lead puts the results together.</T>
      <T x={320} y={285} size={14} fill={C.muted}>More freedom than fixed steps, so more ways to go wrong.</T>
    </Frame>
  )
}

// 7. MCP: one standard plug.
function Mcp() {
  const servers = ['Calendar', 'Files', 'CRM', 'Tickets']
  return (
    <Frame title="Claude connects through one standard plug, MCP, to many company systems, each offered by its own MCP server">
      <Box x={40} y={110} w={140} h={70} fill={C.sky} stroke={C.navy} />
      <T x={110} y={150} size={16} weight={600}>Claude</T>
      <Box x={235} y={115} w={90} h={60} fill={C.navy} stroke={C.navy} />
      <T x={280} y={150} size={15} weight={700} fill="#1a1a1a">MCP</T>
      <line x1={180} y1={145} x2={235} y2={145} stroke={C.navy} strokeWidth="4" />
      {servers.map((s, i) => (
        <g key={s}>
          <line x1={325} y1={145} x2={440} y2={45 + i * 66} stroke={C.navy} strokeWidth="2" />
          <Box x={440} y={22 + i * 66} w={160} h={46} fill={C.white} stroke={C.line} />
          <T x={520} y={50 + i * 66} size={13}>{s} server</T>
        </g>
      ))}
      <T x={320} y={290} size={14} fill={C.muted}>One standard way to connect: each system is wrapped once as an MCP server.</T>
    </Frame>
  )
}

// 8. Retrieval: from a library to the right page.
function Retrieval() {
  return (
    <Frame title="From a library of documents, a search picks the few relevant passages and only those go to Claude with the question">
      <Heads />
      {Array.from({ length: 12 }, (_, i) => (
        <rect key={i} x={30 + (i % 4) * 34} y={70 + Math.floor(i / 4) * 52} width="28" height="44" rx="3" fill={C.pale} stroke={C.line} />
      ))}
      <T x={95} y={50} size={13} weight={600}>Your documents</T>
      <Arrow x1={180} y1={145} x2={250} y2={145} />
      <Box x={252} y={105} w={120} h={80} fill={C.amberPale} stroke={C.amber} />
      <T x={312} y={140} size={14} weight={600}>Search</T>
      <T x={312} y={160} size={12} fill={C.muted}>finds the best few</T>
      <Arrow x1={372} y1={145} x2={430} y2={145} />
      {[0, 1].map((i) => <rect key={i} x={438 + i * 34} y={122} width="28" height="44" rx="3" fill={C.greenPale} stroke={C.green} />)}
      <Arrow x1={510} y1={145} x2={540} y2={145} />
      <Box x={542} y={110} w={80} h={70} fill={C.sky} stroke={C.navy} />
      <T x={582} y={150} size={14} weight={600}>Claude</T>
      <T x={320} y={240} size={14} fill={C.muted}>If the search misses the right page, Claude answers without it.</T>
      <T x={320} y={262} size={14} fill={C.muted}>A small set of documents can simply be given to Claude whole.</T>
    </Frame>
  )
}

// 9. Skills: a labelled folder opened only when needed.
function Skills() {
  const folder = (x, label, open) => (
    <g>
      <path d={`M${x} 90 h50 l10 12 h90 v${open ? 150 : 70} h-150 z`} fill={open ? C.amberPale : C.pale} stroke={open ? C.amber : C.line} strokeWidth="2" />
      <T x={x + 75} y={130} size={13} weight={600}>{label}</T>
      {open ? (
        <g>
          {['Step-by-step guide', 'Template', 'Checking script'].map((t, i) => (
            <g key={t}>
              <rect x={x + 12} y={146 + i * 28} width="126" height="22" rx="3" fill={C.white} stroke={C.line} />
              <T x={x + 75} y={161 + i * 28} size={11}>{t}</T>
            </g>
          ))}
        </g>
      ) : <T x={x + 75} y={150} size={11} fill={C.muted}>only the label is read</T>}
    </g>
  )
  return (
    <Frame title="Skills as labelled folders: Claude reads every label, and opens only the folder the task needs">
      {folder(30, 'Expense reports', false)}
      {folder(240, 'Contract review', true)}
      {folder(450, 'Board slides', false)}
      <T x={315} y={60} size={13} fill={C.amber} weight={600}>Opened for this task</T>
      <T x={320} y={285} size={14} fill={C.muted}>Know-how packaged once and reused, without filling the desk until it is needed.</T>
    </Frame>
  )
}

// 10. Evaluations: a test set, a score, a gate.
function Evals() {
  return (
    <Frame title="A set of real test cases is run through the system, scored against a pass mark set by the business, and only a pass can go live">
      <Heads />
      {Array.from({ length: 8 }, (_, i) => (
        <rect key={i} x={30 + (i % 2) * 40} y={70 + Math.floor(i / 2) * 40} width="32" height="30" rx="4" fill={C.pale} stroke={C.line} />
      ))}
      <T x={66} y={55} size={13} weight={600}>Real test cases</T>
      <Arrow x1={125} y1={145} x2={190} y2={145} />
      <Box x={192} y={105} w={130} h={80} fill={C.sky} stroke={C.navy} />
      <T x={257} y={140} size={14} weight={600}>Your system</T>
      <T x={257} y={160} size={12} fill={C.muted}>new prompt or model</T>
      <Arrow x1={322} y1={145} x2={382} y2={145} />
      <Box x={384} y={95} w={110} h={100} fill={C.white} stroke={C.line} />
      <T x={439} y={125} size={13} weight={600}>Score</T>
      <rect x={400} y={140} width="78" height="12" rx="3" fill={C.pale} />
      <rect x={400} y={140} width="62" height="12" rx="3" fill={C.green} />
      <line x1={455} y1={134} x2={455} y2={158} stroke={C.red} strokeWidth="2" />
      <T x={439} y={178} size={11} fill={C.muted}>pass mark</T>
      <Arrow x1={494} y1={145} x2={540} y2={145} color={C.green} />
      <Box x={542} y={115} w={80} h={60} fill={C.greenPale} stroke={C.green} />
      <T x={582} y={150} size={14} weight={600}>Go live</T>
      <T x={320} y={250} size={14} fill={C.muted}>The pass mark comes from the business result, not from what is easy to measure.</T>
    </Frame>
  )
}

// 11. Guardrails: checks along the road, a person at the cliff edge.
function Guardrails() {
  const steps = [['Read', C.pale], ['Look up', C.pale], ['Change', C.greenPale], ['Pay', C.redPale], ['Email', C.amberPale]]
  return (
    <Frame title="An agent's steps along a road: reading steps run freely, a person must approve the payment, and code locks who an email can go to">
      <line x1={30} y1={150} x2={610} y2={150} stroke={C.line} strokeWidth="6" />
      {steps.map(([s, fill], i) => (
        <g key={s}>
          <circle cx={80 + i * 120} cy={150} r="34" fill={fill} stroke={C.navy} strokeWidth="2" />
          <T x={80 + i * 120} y={155} size={13} weight={600}>{s}</T>
        </g>
      ))}
      <T x={440} y={92} size={26}>✋</T>
      <T x={440} y={50} size={12} fill={C.red} weight={600}>A person</T>
      <T x={440} y={66} size={12} fill={C.red} weight={600}>approves</T>
      <T x={560} y={92} size={22}>🔒</T>
      <T x={560} y={50} size={12} fill={C.amber} weight={600}>Code locks</T>
      <T x={560} y={66} size={12} fill={C.amber} weight={600}>the address</T>
      <T x={140} y={220} size={12} fill={C.muted}>Changes nothing: runs freely</T>
      <T x={320} y={220} size={12} fill={C.muted}>Can be undone: logged</T>
      <T x={320} y={270} size={14} fill={C.muted}>Checks go where a mistake cannot be undone, and nowhere else.</T>
    </Frame>
  )
}

// 12. Where Claude runs: five doors, two separate questions about data.
function Deployment() {
  const doors = [['Claude API', 'run by Anthropic'], ['Claude Platform', 'on AWS, run by', 'Anthropic'], ['Amazon', 'Bedrock', 'run by AWS'], ['Claude Models', 'on Google Cloud,', 'two versions'], ['Microsoft', 'Foundry']]
  return (
    <Frame title="Claude reached through five doors: the Claude API, Claude Platform on AWS, Amazon Bedrock, Claude Models on Google Cloud and Microsoft Foundry; where data is processed and how long it is kept are separate questions">
      {doors.map((lines, i) => (
        <g key={lines.join()}>
          <Box x={20 + i * 122} y={40} w={110} h={100} fill={i === 0 ? C.sky : C.pale} stroke={C.navy} />
          {lines.map((l, j) => <T key={l} x={75 + i * 122} y={78 + j * 20} size={j === 0 ? 13 : 12} weight={j === 0 ? 600 : 400} fill={j === 0 ? C.ink : C.muted}>{l}</T>)}
        </g>
      ))}
      <Box x={60} y={175} w={240} h={80} fill={C.amberPale} stroke={C.amber} />
      <T x={180} y={205} size={14} weight={600}>Where is it processed?</T>
      <T x={180} y={228} size={12} fill={C.muted}>data residency</T>
      <Box x={340} y={175} w={240} h={80} fill={C.greenPale} stroke={C.green} />
      <T x={460} y={205} size={14} weight={600}>How long is it kept?</T>
      <T x={460} y={228} size={12} fill={C.muted}>retention, incl. zero retention</T>
      <T x={320} y={285} size={14} fill={C.muted}>Features, agent hosting and who handles the data differ by door.</T>
    </Frame>
  )
}

// 13. The whole design: a wide pipe with one narrow part.
function Design() {
  const parts = [['Requests', 'come in', 120], ['Claude', 'reads and decides', 120], ['Old stock', 'system', 40], ['Answers', 'go out', 120]]
  return (
    <Frame title="Work flowing through four parts of a system. Three are wide, and the old stock system in the third place is narrow, so work queues in front of it">
      <Heads />
      {parts.map(([a, b, h], i) => {
        const narrow = h < 100
        const x = 30 + i * 150
        return (
          <g key={a}>
            <Box x={x} y={140 - h / 2} w={130} h={h} fill={narrow ? C.redPale : C.greenPale} stroke={narrow ? C.red : C.green} />
            {narrow
              ? <T x={x + 65} y={145} size={13} weight={600}>{a} {b}</T>
              : <><T x={x + 65} y={138} size={14} weight={600}>{a}</T><T x={x + 65} y={157} size={12} fill={C.muted}>{b}</T></>}
          </g>
        )
      })}
      {[92, 188].map((y) => <Arrow key={y} x1={330} y1={y === 92 ? 70 : 210} x2={362} y2={y === 92 ? 108 : 172} color={C.red} />)}
      <T x={395} y={62} size={13} fill={C.red} weight={600}>Gives way first</T>
      <T x={320} y={258} size={14} fill={C.muted}>Making the wide parts wider changes nothing.</T>
    </Frame>
  )
}

// 14. Value: options plotted by cost and value, with a budget line.
function Value() {
  const dots = [
    [200, 190, 'Often asked for,', 'little gain', C.muted], [330, 110, 'Best choice', '', C.green], [530, 70, 'Most value,', 'over the limit', C.red],
  ]
  return (
    <Frame title="Three options placed by cost and value. The one with the most value is past the budget line, so the best choice is the most valuable one inside it">
      <Heads />
      <rect x={90} y={30} width={350} height={200} fill={C.greenPale} />
      <Arrow x1={90} y1={230} x2={615} y2={230} color={C.muted} />
      <Arrow x1={90} y1={230} x2={90} y2={25} color={C.muted} />
      <T x={52} y={130} size={13} fill={C.muted}>Value</T>
      <T x={575} y={252} size={13} fill={C.muted}>Cost</T>
      <line x1={440} y1={30} x2={440} y2={230} stroke={C.navy} strokeWidth="2" strokeDasharray="6 5" />
      <T x={440} y={252} size={13} fill={C.navy} weight={600}>The limit</T>
      {dots.map(([x, y, a, b, color]) => (
        <g key={a}>
          <circle cx={x} cy={y} r="13" fill={color} />
          <T x={x} y={y - (b ? 38 : 22)} size={13} weight={600}>{a}</T>
          {b && <T x={x} y={y - 22} size={13} weight={600}>{b}</T>}
        </g>
      ))}
      <T x={320} y={285} size={14} fill={C.muted}>Cross out what breaks the limit. Then take the most value.</T>
    </Frame>
  )
}

// 15. Finding the cause: a trace, with the first wrong step marked.
function Cause() {
  const steps = [['Question', 'clear', true], ['Search', 'old document', false], ['Claude', 'copied it exactly', true], ['Answer', 'out of date', false]]
  return (
    <Frame title="A log of four steps. The question was clear, the search found an old document, Claude copied it exactly and the answer was out of date. The search is the first step that went wrong">
      <Heads />
      {steps.map(([a, b, ok], i) => {
        const x = 20 + i * 156
        const first = i === 1
        return (
          <g key={a}>
            <Box x={x} y={90} w={132} h={80} fill={ok ? C.white : C.redPale} stroke={first ? C.red : C.line} />
            <T x={x + 66} y={124} size={15} weight={600}>{a}</T>
            <T x={x + 66} y={148} size={12} fill={ok ? C.muted : C.red}>{b}</T>
            {i < 3 && <Arrow x1={x + 134} y1={130} x2={x + 154} y2={130} color={C.muted} />}
          </g>
        )
      })}
      <T x={242} y={48} size={13} fill={C.red} weight={600}>The first wrong step: fix this</T>
      <Arrow x1={242} y1={56} x2={242} y2={86} color={C.red} />
      <T x={554} y={196} size={12} fill={C.muted}>Where people noticed</T>
      <T x={320} y={250} size={14} fill={C.muted}>Read from the left. Stop where good input turns into bad output.</T>
    </Frame>
  )
}

// 16. Fairness: a gap between two groups, and three places it can come from.
function Fairness() {
  const causes = [['The data', 'Add who is missing'], ['The instructions', 'Change the wording'], ['The test', 'Test every group']]
  return (
    <Frame title="Two groups with different results, and three possible causes, each with its own fix: the data, the instructions, or the test">
      <Heads />
      <T x={120} y={36} size={13} weight={600}>Good results</T>
      <line x1={40} y1={220} x2={205} y2={220} stroke={C.line} strokeWidth="2" />
      <rect x={60} y={70} width="50" height="150" rx="4" fill={C.green} />
      <rect x={135} y={135} width="50" height="85" rx="4" fill={C.red} />
      <T x={85} y={240} size={12} fill={C.muted}>Group A</T>
      <T x={160} y={240} size={12} fill={C.muted}>Group B</T>
      <Arrow x1={215} y1={145} x2={275} y2={145} label="Why?" ly={132} />
      <T x={365} y={36} size={13} weight={600}>The cause</T>
      <T x={538} y={36} size={13} weight={600}>Its fix</T>
      {causes.map(([a, b], i) => {
        const y = 52 + i * 66
        return (
          <g key={a}>
            <Box x={290} y={y} w={150} h={50} fill={C.amberPale} stroke={C.amber} />
            <T x={365} y={y + 30} size={13} weight={600}>{a}</T>
            <Arrow x1={442} y1={y + 25} x2={460} y2={y + 25} color={C.green} />
            <Box x={463} y={y} w={150} h={50} fill={C.greenPale} stroke={C.green} />
            <T x={538} y={y + 30} size={13}>{b}</T>
          </g>
        )
      })}
      <T x={320} y={280} size={14} fill={C.muted}>An average hides this. Test each group on its own.</T>
    </Frame>
  )
}

// 17. Three documents: the promise, the decision, the runbook.
function Paper() {
  const sheets = [
    ['The promise', ['A target you measured', 'Who checks the rest', 'Not "never wrong"']],
    ['The decision', ['What we chose', 'What we gave up', 'What could go wrong']],
    ['The runbook', ['If this happens', 'Do this', 'Call this person']],
  ]
  return (
    <Frame title="Three sheets of paper: the promise with a measured target, the decision with its trade-off and risk, and the runbook with what to do and who to call">
      {sheets.map(([title, lines], i) => {
        const x = 25 + i * 203
        return (
          <g key={title}>
            <Box x={x} y={30} w={184} h={190} fill={C.white} stroke={C.navy} r={4} />
            <T x={x + 92} y={64} size={16} weight={600} fill={C.navy}>{title}</T>
            <line x1={x + 20} y1={80} x2={x + 164} y2={80} stroke={C.line} strokeWidth="2" />
            {lines.map((l, k) => (
              <g key={l}>
                <circle cx={x + 24} cy={106 + k * 36} r="4" fill={l.startsWith('Not') ? C.red : C.green} />
                <T x={x + 36} y={111 + k * 36} size={13} anchor="start">{l}</T>
              </g>
            ))}
          </g>
        )
      })}
      <T x={320} y={262} size={14} fill={C.muted}>Before you sell it, while you build it, and when someone else runs it.</T>
    </Frame>
  )
}

// 18. Claude Code for a team: three layers of settings, and a person who signs off.
function Team() {
  return (
    <Frame title="Three layers of settings, company, project and personal, around Claude Code. The code it writes goes to a named person who reviews it before it goes live">
      <Heads />
      <Box x={20} y={25} w={300} h={210} fill={C.amberPale} stroke={C.amber} />
      <T x={170} y={50} size={13} weight={600}>Company: security rules 🔒</T>
      <Box x={45} y={65} w={250} h={150} fill={C.sky} stroke={C.blue} />
      <T x={170} y={90} size={13} weight={600}>Project: shared with the team</T>
      <Box x={70} y={105} w={200} h={90} fill={C.white} />
      <T x={170} y={130} size={13} weight={600}>You: your own taste</T>
      <T x={170} y={168} size={16} weight={600} fill={C.navy}>Claude Code</T>
      <Arrow x1={324} y1={130} x2={392} y2={130} label="code" ly={118} />
      <circle cx={435} cy={112} r="13" fill={C.navy} />
      <path d="M410,158 a25,25 0 0 1 50,0 z" fill={C.navy} />
      <T x={435} y={182} size={13} weight={600}>A named person</T>
      <T x={435} y={200} size={12} fill={C.muted}>reads and approves</T>
      <Arrow x1={478} y1={130} x2={530} y2={130} color={C.green} />
      <Box x={534} y={102} w={86} h={56} fill={C.greenPale} stroke={C.green} />
      <T x={577} y={135} size={14} weight={600}>Goes live</T>
      <T x={320} y={275} size={14} fill={C.muted}>Settings limit what it can do. A person answers for what it wrote.</T>
    </Frame>
  )
}

export const PICTURES = {
  model: Model, context: Context, caching: Caching, prompts: Prompts, tools: Tools, agents: Agents,
  mcp: Mcp, retrieval: Retrieval, skills: Skills, evals: Evals, guardrails: Guardrails, deployment: Deployment,
  design: Design,
  value: Value,
  cause: Cause,
  fairness: Fairness,
  paper: Paper,
  team: Team,
}
