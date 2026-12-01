import { B, Tl, T, L, Cy, P, row, bars, mg } from '../kit.js';
import { AGENT, AGENTLLM } from './p8shared.js';

const DATA = '#c4cdfb', GOOD = '#c1e4b1', BAD = '#ffc4b1', SIGNAL = '#fddf98', MODEL = '#d9cafb';

// ===================================================================== P8.01
const l01 = {
  id: 'p8-01', title: 'From chatbot to agent: what changes when AI can act', time: '35 minutes',
  sub: 'A chatbot answers. An agent does: it looks things up, changes an address, starts an exchange, and decides its own next step from what it sees. This lesson draws the line between a chatbot, a fixed workflow and an agent, introduces levels of autonomy, and shows when an agent is the wrong choice.',
  plain: 'Picture a new support staff member at ShopSense. On day one they can only read the help page aloud (a chatbot). Next they get a phone to call the warehouse and courier (tools), a notebook (memory), a checklist (a plan) and a supervisor who must approve refunds (approval). With those, they can actually solve problems. That staff member is an agent, and this analogy runs through all of Phase 8.',
  terms: [
    ['Agent', 'An LLM that chooses and calls tools in a loop until a goal is met.'],
    ['Tool', 'A function the agent can call, such as get_order or change_address (S.02).'],
    ['Workflow', 'Fixed steps written in advance by a developer; the model may fill in parts but does not choose the path.'],
    ['Autonomy level', 'How much the agent may do without a person: suggest, act with approval, or act alone.'],
    ['Action', 'A tool call that changes something in the world.'],
    ['Before you start', 'Chat APIs (P5.08), structured outputs (P5.12), function calling (P5.13), context and memory (P5.14), agentic RAG (P7.15), and Bridge S if processes and system diagrams are new to you.'],
  ],
  learn: ['Tell a chatbot, a workflow and an agent apart on the same request', 'Run a simple order agent and read its step log', 'Choose an autonomy level for an action, and spot when an agent is the wrong tool'],
  legend: [[SIGNAL, 'request'], [MODEL, 'LLM'], [DATA, 'tool'], [GOOD, 'done'], [BAD, 'risk']],
  steps: [
    {
      lv: 'f', t: 'A chatbot can only talk', b: ['Priya writes: “Change the delivery address for SS-4400 to Adyar, Chennai.” A chatbot replies with instructions: “Open the order and tap Change address.”', 'Helpful, but Priya still has to do the work. The chatbot cannot see her order or change anything.'],
      n: 'Words in, words out, nothing changes.',
      s: {
        q: Tl('"Change my\naddress to Adyar"', 0, 1.2, { top: 1, c: 'amber', w: 3.0, d: 1.6, fs: 10 }),
        m: B('chatbot', 4.8, 1.2, { c: 'violet', w: 2.2, d: 1.6, h: 1.0, fs: 10.5 }),
        a: Tl('"Open the order\nand tap Change\naddress."', 9.0, 1.2, { top: 1, c: 'slate', w: 2.8, d: 2.0, fs: 10 }),
      },
      l: { a: L('q', 'm', { flow: 1 }), b: L('m', 'a', { flow: 1 }) },
    },
    {
      lv: 'f', t: 'An agent can act', b: ['Give the model <b>tools</b>: <code>get_order</code> and <code>change_address</code>. Now it looks up the order, sees it is still packed, calls <code>change_address</code>, and confirms: “Your delivery address is now Adyar, Chennai.”', 'Same request, but this time the work is done.'],
      n: 'Blue: tools the agent called.',
      s: {
        m: B('agent', 4.8, 1.2, { c: 'violet', w: 2.2, d: 1.6, h: 1.0, fs: 10.5 }),
        t1: B('get_order', 2.4, 4.4, { c: 'blue', w: 2.4, d: 1.4, h: 0.8, fs: 10 }),
        t2: B('change_address', 7.0, 4.4, { c: 'blue', w: 2.8, d: 1.4, h: 0.8, fs: 10 }),
        a: Tl('"Done: address\nis now Adyar,\nChennai."', 9.0, 1.2, { top: 1, c: 'green', w: 2.8, d: 2.0, fs: 10 }),
      },
      l: { c: L('m', 't1', { flow: 1 }), d: L('m', 't2', { flow: 1 }) },
    },
    {
      lv: 'i', t: 'Workflow or agent?', b: ['A <b>workflow</b> follows steps a developer wrote: look up order → change address. It is cheap, predictable and easy to test, but it stops when something unexpected happens, such as an order that has already shipped.', 'An <b>agent</b> chooses its next step from what it observes, so it can handle variety, at the cost of more model calls and less predictability. Many good systems are workflows with a small agent inside.'],
      n: 'Top: a fixed path. Bottom: the agent picks the path.',
      clear: true,
      s: mg(row('w', ['look up', 'change\naddress', 'stuck if\nshipped'], { x: 0, y: 0, dx: 3.0, c: 'teal', w: 2.4, d: 1.4, top: 1, fs: 10 }), { w2: { c: 'coral' } }, row('g', ['look up', 'shipped?\nchoose', 'explain or\nhand off'], { x: 0, y: 3.0, dx: 3.0, c: 'violet', w: 2.4, d: 1.4, top: 1, fs: 10 }), { g2: { c: 'green' } }, {
        tw: T('workflow', -1.8, 0.6, { z: 0.1, fs: 11.5, b: 1, c: 'teal' }), tg: T('agent', -1.8, 3.6, { z: 0.1, fs: 11.5, b: 1, c: 'violet' }),
      }),
      l: { a: L('w0', 'w1', { flow: 1 }), b: L('w1', 'w2', { flow: 1, c: 'coral' }), c: L('g0', 'g1', { flow: 1 }), d: L('g1', 'g2', { flow: 1 }) },
    },
    {
      lv: 'i', t: 'Levels of autonomy', b: ['Who decides about actions that change something? <b>Suggest</b>: the agent proposes, a person clicks. <b>Approve</b>: the agent acts, but risky actions (refunds) wait for a person. <b>Autonomous</b>: the agent acts alone.', 'Start low and raise autonomy only where evaluation shows it is safe. In the code, the same refund request gives three different outcomes.'],
      n: 'The supervisor in our analogy decides how far the new staff member may go alone.',
      clear: true,
      s: mg(row('a', ['suggest:\nperson clicks', 'approve:\nrefunds wait', 'autonomous:\nacts alone'], { x: 0, y: 0, dx: 3.4, c: 'green', w: 2.8, d: 1.6, top: 1, fs: 10 }), { a1: { c: 'amber' }, a2: { c: 'coral' } }, {
        p: P(4.6, 3.4, { c: 'amber' }), tp: T('supervisor', 4.6, 5.0, { z: 0.1, fs: 11, b: 1, c: 'amber' }),
      }),
    },
    {
      lv: 'a', t: 'Why acting is riskier than talking', b: ['A chatbot’s mistake is a wrong sentence. An agent’s mistake can be a wrong refund, a parcel sent to the wrong city or an email to the wrong customer, and some actions cannot be undone.', 'That is why Phase 8 spends as much time on approval, guardrails, evaluation and budgets (P8.07–P8.13) as on the agent itself.'],
      n: 'Coral: actions that cost money or cannot be undone.',
      warn: true,
      clear: true,
      s: mg(row('r', ['wrong sentence:\nfix by reply', 'wrong address:\ncourier fee', 'wrong refund:\nmoney lost'], { x: 0, y: 0, dx: 3.4, c: 'amber', w: 2.8, d: 1.6, top: 1, fs: 10 }), { r2: { c: 'coral' } }, {}),
    },
    {
      lv: 'a', t: 'When an agent is the wrong choice', b: ['If the steps are always the same (“send the invoice after delivery”), write a workflow: cheaper, faster and testable. If one LLM call answers it (“summarise this review”), use one call. Use an agent when the path depends on what is found along the way and the tools and risks are well understood.', 'A good engineer asks “do I need an agent?” before “which agent framework?”.'],
      n: 'Pick the simplest design that solves the problem.',
      clear: true,
      s: mg(row('c', ['one LLM call:\nsummaries,\nreplies', 'workflow:\nfixed steps', 'agent:\npath depends\non findings'], { x: 0, y: 0, dx: 3.4, c: 'green', w: 2.8, d: 1.8, top: 1, fs: 10 }), { c2: { c: 'violet' } }, {
        cost: T('cost and unpredictability grow →', 4.8, 3.4, { z: 0.1, fs: 11, b: 1, c: 'coral' }),
      }),
    },
  ],
  math: {
    blocks: [
      { h: 'Cost of a request', f: 'cost ≈ model calls × (input tokens × input price + output tokens × output price)' },
      { h: 'Model calls', f: 'one call: 1        workflow: number of LLM steps        agent: 1 per loop step (varies)' },
      { h: 'Expected loss from a wrong action', f: 'loss ≈ actions × P(wrong) × cost of one wrong action' },
    ],
    example: {
      intro: '1,000 refund requests a day, average ₹2,500. The agent picks a wrong refund 1% of the time.',
      steps: ['Autonomous: 1,000 × 0.01 × ₹2,500 = <b>₹25,000 a day</b> at risk.', 'Approve above ₹1,000: most risky refunds are checked by a person; the loss falls to roughly the share of small refunds, a few thousand rupees.', 'An approval costs staff time, so autonomy is a trade-off between people’s time and risk (P8.07).'],
    },
  },
  code: {
    scratch: { why: 'The same request handled by a chatbot, a fixed workflow and an agent, to see what each can and cannot do.', src: `request = "Change the delivery address for SS-4400 to Adyar, Chennai."

# 1. chatbot: can only talk
print("chatbot :", "To change your address, open the order in the app and tap 'Change address'.")

# 2. workflow: fixed steps written in advance; works only for the case it was built for
def address_workflow(order_status):
    if order_status != "packed":
        return "workflow stops: it was never told what to do for shipped orders"
    return "workflow: address changed"
print("workflow:", address_workflow("packed"), "|", address_workflow("shipped"))

# 3. agent: decides its own next step from what it observes
print("agent   : looks up the order -> sees 'packed' -> calls change_address -> confirms; "
      "if 'shipped', it would choose another step (explain, offer a courier redirect, or hand off)")` },
    library: { why: 'A small ShopSense order agent (stand-in brain, real tools on sample orders): track an order, change an address, meet a shipped order, then the same refund request under three autonomy levels.', src: `${AGENT}
for goal in ["Where is my order SS-4400?", "Please change the delivery address for SS-4400 to Adyar, Chennai.", "Change the address for SS-5120 to Saibaba Colony."]:
    print(goal)
    run_agent(goal)
    print()

# levels of autonomy: who decides about actions that change something?
LEVELS = {"suggest": lambda tool, args: False,                          # never act; only propose
          "approve": lambda tool, args: tool != "refund",               # act, but refunds need a person
          "auto": lambda tool, args: True}                              # act alone
for level, rule in LEVELS.items():
    ORDERS["SS-2210"]["status"] = "delivered"
    answer, steps = run_agent("Refund SS-2210 please.", approve=rule, show=False)
    print(f"{level:8} -> {answer}")` },
    prod: { colab: true, why: 'The same agent with a real model choosing the tools through OpenAI tool calling (with your key; the offline stand-in brain otherwise; outputs shown here come from the stand-in).', src: `${AGENT}
${AGENTLLM}
for goal in ["Where is my order SS-4400?", "Please change the delivery address for SS-4400 to Adyar, Chennai.",
             "I want to exchange SS-2210, the colour does not match."]:
    print(goal)
    run_agent(goal, decide=llm_decide)
    print()
print("writes performed by tools:", LOG)` },
  },
  industry: {
    when: ['Requests whose steps depend on what is found: order problems, troubleshooting, research.', 'The tools are well defined and risky actions can be checked.'],
    baseline: 'Start with a workflow or a single LLM call; add an agent only where the path varies. Begin at “suggest” or “approve”, give it a few read tools and one or two write tools, and log every step.',
    tools: ['LLM APIs with tool calling (P5.13)', 'Frameworks such as LangGraph and the OpenAI Agents SDK (P8.09, P8.14)'],
    tradeoffs: ['Agents handle variety but cost more calls and are harder to test than workflows.', 'More autonomy saves staff time but raises the cost of mistakes.'],
    failures: ['Using an agent where a fixed workflow would do, and paying for unpredictability.', 'Giving an agent write tools with no approval or limits.', 'No step log, so nobody can see why it did something.'],
    shopsense: 'ShopSense starts its order agent at “approve”: it may track orders, change addresses and start exchanges, but every refund waits for Kavya’s team.',
    interview: [
      ['What is the difference between a workflow and an agent?', 'A workflow follows a path written in advance; an agent lets the model choose the next step, usually a tool call, based on observations.'],
      ['When would you not use an agent?', 'When the steps are fixed or one model call is enough; a workflow is cheaper, faster and easier to test.'],
    ],
  },
  quiz: [
    { q: 'What makes an agent different from a chatbot?', opts: ['It is bigger', 'It can call tools and choose its next step', 'It uses Python', 'It never makes mistakes'], a: 1, why: 'It acts in a loop.' },
    { q: 'Sending an invoice after every delivery is best done by…', opts: ['An autonomous agent', 'A fixed workflow', 'Five agents', 'A chatbot'], a: 1, why: 'The steps never change.' },
    { q: 'At the “approve” autonomy level…', opts: ['The agent never acts', 'Risky actions wait for a person', 'Everything is automatic', 'Only reads are allowed'], a: 1, why: 'Act, but check risky actions.' },
    { q: 'Why is an agent’s mistake more serious than a chatbot’s?', opts: ['It is slower', 'Actions can cost money or be irreversible', 'It uses more tokens', 'It is harder to read'], a: 1, why: 'Acting changes the world.' },
    { q: 'In the analogy, the supervisor stands for…', opts: ['Tools', 'Memory', 'Human approval', 'The plan'], a: 2, why: 'Phone, notebook, checklist, supervisor.' },
  ],
  exercise: {
    task: ['Write <code>gate(level, writes)</code> deciding what happens to a tool call. Read tools (<code>writes=False</code>) always return <code>"run"</code>. Write tools return <code>"block"</code> at level <code>"suggest"</code>, <code>"ask"</code> at <code>"approve"</code> and <code>"run"</code> at <code>"auto"</code>.'],
    starter: `def gate(level, writes):
    pass


print(gate("suggest", False), gate("suggest", True), gate("approve", True), gate("auto", True))`,
    check: `assert [gate(l, False) for l in ("suggest", "approve", "auto")] == ["run"] * 3
assert gate("suggest", True) == "block"
assert gate("approve", True) == "ask"
assert gate("auto", True) == "run"`,
    solution: `def gate(level, writes):
    if not writes:
        return "run"
    return {"suggest": "block", "approve": "ask", "auto": "run"}[level]


print(gate("suggest", False), gate("suggest", True), gate("approve", True), gate("auto", True))`,
    hint: 'Return early for reads, then look the level up in a small dictionary.',
  },
};

// ===================================================================== P8.02
const l02 = {
  id: 'p8-02', title: 'Think, act, look, repeat: the agent loop (ReAct)', time: '40 minutes',
  sub: 'Every agent runs the same loop: think about what to do next, act by calling a tool, look at the result, and repeat until it can answer. This pattern is called ReAct (reasoning plus acting). This lesson traces the loop by hand, adds the two things that stop it (an answer or a step limit), and handles tools that fail.',
  plain: 'Our new staff member gets a call: “Where is my order?” They think (“I need the order number”), act (look it up on the screen), look (“packed, arriving Tuesday”), and either answer or take another step. If the system is down they try once more, then tell the customer and pass it on, instead of refreshing the screen forever.',
  terms: [
    ['Agent loop', 'Repeat: think → act (call a tool) → observe the result, until done.'],
    ['ReAct', 'Reason + Act: the model writes a short thought, then an action, then reads the observation.'],
    ['Observation', 'The tool’s result, added to the conversation for the next step.'],
    ['Stop condition', 'What ends the loop: a final answer, a step limit, or a hand-off.'],
    ['Step limit', 'The maximum number of loop steps, so a confused agent cannot run forever.'],
    ['Transcript', 'Everything sent to the model on each step: instructions, the request, earlier tool calls and results.'],
  ],
  learn: ['Trace the agent loop step by step on a ShopSense request', 'Stop the loop with a final answer, a step limit or a hand-off', 'Handle a failing tool with one retry and an honest hand-off, and read the transcript a real model receives'],
  legend: [[MODEL, 'think'], [DATA, 'act'], [SIGNAL, 'observe'], [GOOD, 'answer'], [BAD, 'stop or fail']],
  steps: [
    {
      lv: 'f', t: 'The loop in four words', b: ['<b>Think</b>: what do I need next? <b>Act</b>: call a tool. <b>Look</b>: read the result. <b>Repeat</b>, or answer when there is enough.', 'This simple circle is the heart of every agent framework you will meet.'],
      n: 'Think → act → look, around and around.',
      s: {
        th: B('think', 4.0, 0, { c: 'violet', w: 2.2, d: 1.4, h: 0.9, fs: 11 }),
        ac: B('act:\ncall a tool', 8.0, 2.6, { c: 'blue', w: 2.6, d: 1.4, h: 0.9, fs: 10.5 }),
        ob: Tl('look:\nread result', 4.0, 5.0, { top: 1, c: 'amber', w: 2.6, d: 1.4, fs: 10.5 }),
        an: Tl('answer', 0, 2.6, { top: 1, c: 'green', w: 2.0, d: 1.4, fs: 11 }),
      },
      l: { a: L('th', 'ac', { flow: 1 }), b: L('ac', 'ob', { flow: 1 }), c: L('ob', 'th', { flow: 1 }), d: L('th', 'an', { dash: 1, c: 'green' }) },
    },
    {
      lv: 'f', t: 'One request, step by step', b: ['“I want to exchange SS-2210, the colour does not match.” Step 1: think “I need the order” → <code>get_order</code> → silk saree, delivered 26 Nov. Step 2: think “silk has a 7-day window” → <code>start_exchange</code> → started, window ends 3 Dec. Step 3: answer.', 'Three steps, two tool calls. The step log in the code shows exactly this.'],
      n: 'The step log, one row per loop.',
      clear: true,
      s: mg(row('s', ['1 · get_order\n→ silk, delivered\n26 Nov', '2 · start_exchange\n→ started, ends\n3 Dec', '3 · answer:\npickup in\n3 days'], { x: 0, y: 0, dx: 3.6, c: 'blue', w: 3.2, d: 2.0, top: 1, fs: 9.5 }), { s2: { c: 'green' } }, {}),
      l: { a: L('s0', 's1', { flow: 1 }), b: L('s1', 's2', { flow: 1 }) },
    },
    {
      lv: 'i', t: 'What the model sees each step', b: ['Each step, the model receives the whole <b>transcript</b>: instructions (“use the tools; never guess order facts”), the customer’s request, and every earlier tool call with its result. It replies with either one more tool call or the final answer.', 'The loop is your code; the model only chooses the next move.'],
      n: 'The transcript grows by a call and a result each step.',
      clear: true,
      s: mg(row('p', ['system:\nuse tools,\nnever guess', 'user:\nexchange\nSS-2210', 'tool call +\nresult ×2', 'model:\nnext move'], { x: 0, y: 0, dx: 3.2, c: 'blue', w: 2.8, d: 1.8, top: 1, fs: 10 }), { p0: { c: 'violet' }, p1: { c: 'amber' }, p3: { c: 'green' } }, {}),
      l: { a: L('p0', 'p1', { flow: 1 }), b: L('p1', 'p2', { flow: 1 }), c: L('p2', 'p3', { flow: 1 }) },
    },
    {
      lv: 'i', t: 'Stopping: answer, limit or hand-off', b: ['The loop must end. Normally the model gives a final answer. A <b>step limit</b> (say 6) stops an agent that keeps calling the same tool. A <b>hand-off</b> passes the case to a person when the agent is stuck.', 'In the code, a brain that never finishes is stopped after 3 steps with an honest message.'],
      n: 'Three exits from the loop.',
      clear: true,
      s: mg(row('e', ['final\nanswer', 'step limit\nreached', 'hand off\nto a person'], { x: 0, y: 0, dx: 3.4, c: 'green', w: 2.8, d: 1.6, top: 1, fs: 10.5 }), { e1: { c: 'coral' }, e2: { c: 'amber' } }, {}),
    },
    {
      lv: 'a', t: 'Tools fail: retry once, then be honest', b: ['The order service times out. The observation says so, and the agent tries once more. A second timeout means something is really wrong, so it stops and says “Our order system is not responding; I’ve passed your request to the team.”', 'Errors are observations too (S.02). A good agent never pretends a failed call worked.'],
      n: 'Coral: two timeouts, then a hand-off.',
      warn: true,
      clear: true,
      s: mg(row('f', ['get_order:\ntimeout', 'retry:\ntimeout', 'hand off,\ntell customer'], { x: 0, y: 0, dx: 3.4, c: 'coral', w: 2.8, d: 1.6, top: 1, fs: 10.5 }), { f2: { c: 'amber' } }, {}),
      l: { a: L('f0', 'f1', { flow: 1, c: 'coral' }), b: L('f1', 'f2', { flow: 1 }) },
    },
    {
      lv: 'a', t: 'Cost and time grow with every step', b: ['Each step is a model call, and the transcript gets longer each time, so later steps cost more tokens. A 3-step request might use 4,000 tokens; a confused 20-step loop can use 80,000.', 'Keep tools informative so the agent needs fewer steps, and set limits (P8.13 adds full budgets).'],
      n: 'Bars: tokens sent per step as the transcript grows.',
      clear: true,
      s: mg(bars('t', [0.6, 0.9, 1.2, 1.5, 1.8, 2.1].map((v) => v * 1.4), { x: 0, y: 0, dx: 1.3, c: 'violet', w: 0.85, d: 0.85, labels: ['1', '2', '3', '4', '5', '6'] }), {}),
    },
  ],
  math: {
    blocks: [
      { h: 'Tokens sent on step k', f: 'tokens(k) ≈ system + request + k × (tool call + result)' },
      { h: 'Total tokens for n steps', f: 'Σ tokens(k) ≈ n × (system + request) + (n² / 2) × (call + result)' },
      { h: 'Worst case', f: 'cost ≤ step limit × cost of the largest step' },
    ],
    example: {
      intro: 'System + request = 600 tokens; each tool call plus result adds 250 tokens.',
      steps: ['3 steps: (600) + (850) + (1,100) = <b>2,550 tokens</b>.', '20 steps: 20 × 600 + 250 × (0 + 1 + … + 19) = 12,000 + 47,500 = <b>59,500 tokens</b>, over 20 times more.', 'Long loops cost much more than linearly, which is why step limits matter.'],
    },
  },
  code: {
    scratch: { why: 'The agent loop written out by hand with scripted decisions: think, act, observe, until the answer or the step limit.', src: `# The agent loop written out by hand: think -> act -> observe, repeat until an answer or the step limit
script = [  # what a model might decide at each step (scripted here)
    ("I need the order first.", "get_order", "SS-4400"),
    ("It is packed, so the address can still change.", "change_address", "SS-4400"),
    ("Done; tell the customer.", None, None),
]
tools = {"get_order": lambda oid: f"{oid}: packed", "change_address": lambda oid: f"{oid}: address updated"}
MAX_STEPS = 5
for step, (thought, action, arg) in enumerate(script, 1):
    if step > MAX_STEPS:
        print("stop: step limit"); break
    print(f"{step}. think  : {thought}")
    if action is None:
        print("   answer : Your delivery address is updated."); break
    obs = tools[action](arg)
    print(f"   act    : {action}({arg!r})\\n   observe: {obs}")` },
    library: { why: 'The order agent’s loop on three cases: a normal exchange, a tool that keeps timing out (retry once, then hand off), and a brain that never finishes (stopped by the step limit).', src: `${AGENT}
print("1. A normal run")
run_agent("I want to exchange SS-2210, the colour does not match.")

print("\\n2. A tool that keeps failing: retry once, then stop and hand off")
calls = {"n": 0}
real = TOOLS["get_order"]["fn"]


def flaky_get_order(order_id):
    calls["n"] += 1
    return {"ok": False, "error": "order service timeout"}


def careful_brain(goal, history):
    fails = [h for h in history if not h["result"].get("ok")]
    if len(fails) >= 2:
        return {"thought": "Two timeouts in a row; I should not keep trying.", "final": "Our order system is not responding. I've passed your request to the team."}
    if fails:
        return {"thought": "The tool timed out; try once more.", "action": "get_order", "args": {"order_id": "SS-4400"}}
    return brain(goal, history)


TOOLS["get_order"]["fn"] = flaky_get_order
run_agent("Where is my order SS-4400?", decide=careful_brain)
TOOLS["get_order"]["fn"] = real

print("\\n3. A brain that never finishes: the step limit stops it")
looping = lambda goal, history: {"thought": "Let me check the order again.", "action": "get_order", "args": {"order_id": "SS-4400"}}
answer, hist = run_agent("Where is my order SS-4400?", decide=looping, max_steps=3, show=False)
print(f"   after {len(hist)} steps: {answer}")` },
    prod: { colab: true, why: 'The loop with real tool calling: each step appends the assistant’s tool call and the tool’s result to the messages, and the code prints the transcript the model receives (stand-in brain without a key).', src: `${AGENT}
${AGENTLLM}
# The same loop with a real model's tool calling: each step appends the tool call and its result to the conversation
goal = "Please change the delivery address for SS-4400 to Adyar, Chennai, then tell me when it arrives."
answer, history = run_agent(goal, decide=llm_decide, max_steps=6)
print("\\ntranscript sent to the model on the last step:")
print("  system:", AGENT_SYSTEM[:60], "...")
print("  user  :", goal)
for h in history:
    print(f"  assistant -> tool call {h['action']}({h['args']})")
    print(f"  tool      -> {json.dumps(h['result'])[:80]}")` },
  },
  industry: {
    when: ['Every agent: the loop is the core of all frameworks.'],
    baseline: 'A loop with a step limit (5–10 for support tasks), tool errors returned as observations, one retry for transient errors, a hand-off message, and a step log for every run.',
    tools: ['OpenAI, Anthropic and Gemini tool calling', 'LangGraph’s prebuilt ReAct agent, OpenAI Agents SDK runner (P8.14)'],
    tradeoffs: ['A higher step limit lets hard tasks finish but lets confused runs cost more.', 'Showing the model its thoughts helps it plan but adds tokens.'],
    failures: ['No step limit: a loop calls the same failing tool hundreds of times.', 'Hiding tool errors from the model, so it answers as if the call worked.', 'Not logging steps, so failures cannot be debugged.'],
    shopsense: 'ShopSense’s order agent stops after 6 steps or 2 failed calls to the same tool, and every run’s step log is stored for 30 days.',
    interview: [
      ['Describe the ReAct loop.', 'The model reasons about the next step, calls a tool, receives the observation, and repeats until it can answer or a stop condition fires.'],
      ['How do you stop an agent from looping forever?', 'A step limit, detection of repeated identical calls, budgets, and a hand-off path.'],
    ],
  },
  quiz: [
    { q: 'The order of one loop step is…', opts: ['Act, think, answer', 'Think, act, observe', 'Observe, answer, act', 'Answer, think, act'], a: 1, why: 'Reason then act, then read the result.' },
    { q: 'What does the model receive on each step?', opts: ['Only the last result', 'The whole transcript so far', 'Nothing', 'Only the tools'], a: 1, why: 'Instructions, request, calls and results.' },
    { q: 'Why have a step limit?', opts: ['Models are slow', 'To stop a confused agent running forever', 'APIs require it', 'To save memory'], a: 1, why: 'A safety stop.' },
    { q: 'A tool times out twice. Best behaviour?', opts: ['Keep retrying', 'Pretend it worked', 'Stop and hand off honestly', 'Answer from memory'], a: 2, why: 'Never fake a result.' },
    { q: 'Doubling the steps of a run roughly…', opts: ['Halves the cost', 'Doubles the cost exactly', 'More than doubles the tokens', 'Does not change cost'], a: 2, why: 'The transcript grows each step.' },
  ],
  exercise: {
    task: ['Write <code>run_loop(decide, tools, max_steps)</code>. Each step, call <code>decide(history)</code>. If the result has <code>"final"</code>, return it. Otherwise call <code>tools[d["action"]](*d.get("args", []))</code> and append the result to <code>history</code>. After <code>max_steps</code> steps return <code>"stopped: step limit"</code>.'],
    starter: `def run_loop(decide, tools, max_steps):
    pass


steps = iter([{"action": "t", "args": [1]}, {"final": "done"}])
print(run_loop(lambda h: next(steps), {"t": lambda x: x + 1}, 5))`,
    check: `steps = iter([{"action": "t", "args": [1]}, {"final": "done"}])
assert run_loop(lambda h: next(steps), {"t": lambda x: x + 1}, 5) == "done"
seen = []
def dec(h):
    seen.append(list(h))
    return {"action": "t", "args": [len(h)]} if len(h) < 2 else {"final": h[-1]}
assert run_loop(dec, {"t": lambda x: x * 10}, 5) == 10
assert run_loop(lambda h: {"action": "t", "args": [0]}, {"t": lambda x: x}, 3) == "stopped: step limit"`,
    solution: `def run_loop(decide, tools, max_steps):
    history = []
    for _ in range(max_steps):
        d = decide(history)
        if "final" in d:
            return d["final"]
        history.append(tools[d["action"]](*d.get("args", [])))
    return "stopped: step limit"


steps = iter([{"action": "t", "args": [1]}, {"final": "done"}])
print(run_loop(lambda h: next(steps), {"t": lambda x: x + 1}, 5))`,
    hint: 'A <code>for</code> loop over <code>range(max_steps)</code>; return inside it when you see "final".',
  },
};

// ===================================================================== P8.03
const l03 = {
  id: 'p8-03', title: 'Making a plan: breaking a big task into steps', time: '35 minutes',
  sub: 'Some requests need several actions in the right order. Instead of deciding one step at a time, an agent can first write a plan (a checklist), then work through it, change the plan when a step fails, and check the result at the end. This lesson builds plan-and-execute, re-planning and self-checking, and shows when planning just wastes money.',
  plain: 'For “exchange my saree”, a careful staff member writes a checklist first: look up the order, check the exchange window, start the exchange, tell the customer the pickup date. If a step fails (“already shipped”), they rewrite the rest of the list instead of carrying on blindly, and before closing the ticket they check the order screen once more.',
  terms: [
    ['Plan', 'An ordered list of steps (tool calls) made before acting.'],
    ['Plan-and-execute', 'One model call writes the plan; the code then runs the steps.'],
    ['Re-planning', 'Changing the remaining steps when a step fails or something unexpected appears.'],
    ['Self-check', 'Looking at the world after acting to confirm the goal was met.'],
    ['ReAct vs planning', 'ReAct decides one step at a time; planning decides many steps up front.'],
  ],
  learn: ['Turn a request into a checklist of tool calls', 'Execute a plan, re-plan when a step fails, and check the result', 'Compare the cost of planning with a step-by-step loop and know when planning is not worth it'],
  legend: [[SIGNAL, 'request'], [MODEL, 'plan'], [DATA, 'step'], [GOOD, 'done or checked'], [BAD, 'failed step']],
  steps: [
    {
      lv: 'f', t: 'A checklist before acting', b: ['“I want to exchange SS-2210” becomes four steps: look up the order, check the window, start the exchange, tell the customer.', 'Writing the plan down makes the work visible: you can show it to a person, count the steps and see what is left.'],
      n: 'The plan is a list you can read.',
      s: mg(row('p', ['1 look up\nSS-2210', '2 check\nwindow', '3 start\nexchange', '4 tell\ncustomer'], { x: 0, y: 0, dx: 3.0, c: 'violet', w: 2.4, d: 1.6, top: 1, fs: 10 }), {}),
      l: { a: L('p0', 'p1', { flow: 1 }), b: L('p1', 'p2', { flow: 1 }), c: L('p2', 'p3', { flow: 1 }) },
    },
    {
      lv: 'f', t: 'Tick the steps off', b: ['The code runs each step in order and ticks it off. Because the steps are written down, a crash in the middle can resume from the first unticked step, just like the saved state in S.01.', 'All four steps complete for SS-2210.'],
      n: 'Green: completed steps.',
      s: { p0: { c: 'green' }, p1: { c: 'green' }, p2: { c: 'green' }, p3: { c: 'green' } },
    },
    {
      lv: 'i', t: 'When a step fails, re-plan', b: ['“Change the address for SS-5120 to Saibaba Colony.” The plan is: look up, change address. But <code>change_address</code> fails: already shipped. Carrying on would be wrong; the agent <b>re-plans</b> the rest: look up the courier-redirect rule, then hand off with a note.', 'Plans are a guide, not a promise.'],
      n: 'Coral: the failed step. Amber: the new steps.',
      clear: true,
      s: mg(row('p', ['look up\nSS-5120', 'change address:\nalready shipped', 'redirect\nrule', 'hand off\nwith note'], { x: 0, y: 0, dx: 3.2, c: 'green', w: 2.6, d: 1.6, top: 1, fs: 10 }), { p1: { c: 'coral' }, p2: { c: 'amber' }, p3: { c: 'amber' } }, {
        np: T('new plan', 8.0, 2.6, { z: 0.1, fs: 11, b: 1, c: 'amber' }),
      }),
      l: { a: L('p0', 'p1', { flow: 1 }), b: L('p1', 'p2', { flow: 1, c: 'coral' }), c: L('p2', 'p3', { flow: 1 }) },
    },
    {
      lv: 'i', t: 'Check the result', b: ['After the steps, the agent looks again: <code>get_order(SS-4400)</code> shows the address is now Adyar, Chennai. Only then does it tell the customer “done”.', 'A self-check catches tools that reported success but did not change anything, and plans that missed a step.'],
      n: 'The final look confirms the goal.',
      clear: true,
      s: {
        st: Tl('steps done', 0, 1.0, { top: 1, c: 'blue', w: 2.4, d: 1.4, fs: 10.5 }),
        ck: B('check:\nget_order', 4.0, 1.0, { c: 'violet', w: 2.4, d: 1.4, h: 0.9, fs: 10 }),
        ok: Tl('address =\nAdyar, Chennai ✓', 8.0, 1.0, { top: 1, c: 'green', w: 3.0, d: 1.6, fs: 10 }),
      },
      l: { a: L('st', 'ck', { flow: 1 }), b: L('ck', 'ok', { flow: 1 }) },
    },
    {
      lv: 'a', t: 'Plan once or decide each step?', b: ['Plan-and-execute uses one model call for the plan, then plain code for the steps. ReAct calls the model on every step. For a 4-step task, planning is cheaper and faster; ReAct adapts better when each result changes what to do next.', 'A common mix: plan first, and call the model again only to re-plan after a failure.'],
      n: 'Bars: model calls for a 4-step task.',
      clear: true,
      s: mg(bars('m', [1, 5, 2].map((v) => v * 0.7 + 0.2), { x: 0, y: 0, dx: 2.0, c: 'violet', w: 1.2, d: 1.2, labels: ['plan: 1', 'ReAct: 5', 'plan + replan: 2'] }), { m1: { c: 'blue' } }),
    },
    {
      lv: 'a', t: 'When planning wastes money', b: ['“Where is my order?” needs one tool call; writing a plan first doubles the cost for nothing. Planning also hurts when the world changes faster than the plan, such as stock that sells out mid-plan.', 'Plan when there are several dependent steps you can predict; skip it for one-step tasks; re-plan when reality differs.'],
      n: 'Match the effort to the task.',
      clear: true,
      s: mg(row('w', ['1 step:\nno plan', '3–6 steps:\nplan', 'changing\nworld: replan'], { x: 0, y: 0, dx: 3.4, c: 'green', w: 2.8, d: 1.6, top: 1, fs: 10.5 }), { w2: { c: 'amber' } }, {}),
    },
  ],
  math: {
    blocks: [
      { h: 'Model calls, ReAct', f: 'calls = steps + 1        (one per tool call, plus the answer)' },
      { h: 'Model calls, plan-and-execute', f: 'calls = 1 + re-plans (+ 1 for the answer if the model writes it)' },
      { h: 'Chance a long plan runs without a failure', f: 'P = (1 − p)ⁿ        n steps, each failing with probability p' },
    ],
    example: {
      intro: 'An exchange plan with n = 5 steps; each step fails 5% of the time (p = 0.05).',
      steps: ['P(no failure) = 0.95⁵ ≈ <b>0.77</b>: almost 1 in 4 runs needs a re-plan.', 'Expected calls ≈ 1 + 0.23 ≈ <b>1.2</b> for planning vs <b>6</b> for ReAct.', 'With 15 steps, 0.95¹⁵ ≈ 0.46: most runs fail somewhere, so re-planning must be built in.'],
    },
  },
  code: {
    scratch: { why: 'A plan as a checklist, executed and ticked off step by step.', src: `# A plan as a checklist, executed one step at a time
plan = ["look up order SS-2210", "check the exchange window", "start the exchange", "tell the customer the pickup date"]
done = []
for step in plan:
    done.append(step)
    print(f"[x] {step}")
print(f"{len(done)}/{len(plan)} steps done")` },
    library: { why: 'Plan-and-execute on the order tools: make a plan from the request, run it, re-plan when a step fails (an order that already shipped), and self-check the result.', src: `${AGENT}
def make_plan(goal):
    oid = re.search(r"SS-\\d{4}", goal).group(0)
    steps = [("get_order", {"order_id": oid})]
    m = re.search(r"address.*?\\bto (.+?)(?: and |\\.|$)", goal, re.I)
    if m:
        steps.append(("change_address", {"order_id": oid, "address": m.group(1).strip()}))
    if "exchange" in goal.lower():
        steps.append(("start_exchange", {"order_id": oid, "reason": "colour"}))
    return steps


def replan(failed, result):
    if failed[0] == "change_address" and "shipped" in result["error"]:
        return [("search_policy", {"question": "courier redirect for shipped orders"}), ("handoff", {"note": "ask the courier to redirect"})]
    return [("handoff", {"note": result["error"]})]


def plan_and_execute(goal):
    plan = make_plan(goal)
    print("plan:", [s[0] for s in plan])
    i = 0
    while i < len(plan):
        name, args = plan[i]
        if name == "handoff":
            print(f"   hand off to a person: {args['note']}"); return
        r = TOOLS[name]["fn"](**args)
        print(f"   {name}: {'ok' if r['ok'] else r['error']}")
        if not r["ok"]:
            plan = plan[:i + 1] + replan(plan[i], r)                   # change the plan when a step fails
            print("   new plan:", [s[0] for s in plan[i + 1:]])
        i += 1
    final = get_order(plan[0][1]["order_id"])                         # self-check: did the world end up as asked?
    print("   check:", final["status"], "|", final["address"])


plan_and_execute("Change the delivery address for SS-4400 to Adyar, Chennai.")
plan_and_execute("Change the delivery address for SS-5120 to Saibaba Colony.")` },
    prod: { colab: true, why: 'One model call returns the plan as JSON, plain code executes it, and the result is checked: one model call instead of one per step (stand-in planner without a key).', src: `${AGENT}
${AGENTLLM}
import os
# Plan first with one model call (structured JSON), then execute without asking the model again
goal = "Change the delivery address for SS-4400 to Adyar, Chennai and tell me the expected date."
if os.environ.get("OPENAI_API_KEY") or BRAIN.startswith("OpenAI"):
    r = _client.chat.completions.create(model="gpt-4o-mini", temperature=0, response_format={"type": "json_object"}, messages=[
        {"role": "system", "content": "Plan tool calls as JSON: {\\"steps\\": [{\\"tool\\": name, \\"args\\": {...}}]}. Tools: " + ", ".join(TOOLS)},
        {"role": "user", "content": goal}])
    plan = json.loads(r.choices[0].message.content)["steps"]
else:                                                              # stand-in planner
    plan = [{"tool": "get_order", "args": {"order_id": "SS-4400"}},
            {"tool": "change_address", "args": {"order_id": "SS-4400", "address": "Adyar, Chennai"}},
            {"tool": "get_order", "args": {"order_id": "SS-4400"}}]
print("plan:", [p["tool"] for p in plan])
for p in plan:
    r = TOOLS[p["tool"]]["fn"](**p["args"])
    print(f"   {p['tool']}: {r.get('message') or r.get('status')}")
print("model calls: 1 for the plan (vs one per step in a ReAct loop)")
print(f"answer: address updated; expected {get_order('SS-4400')['eta']}")` },
  },
  industry: {
    when: ['Tasks with several dependent steps that can be predicted: exchanges, onboarding, report generation.', 'When a person should see or approve the plan before anything happens.'],
    baseline: 'Plan with one structured call, validate the plan (only known tools, sensible arguments), execute in code, re-plan on failure, and self-check the outcome before reporting success.',
    tools: ['Structured outputs for plans (P5.12)', 'LangGraph plan-and-execute graphs (P8.09)', 'Task lists in coding agents (P8.15)'],
    tradeoffs: ['Planning saves model calls but a plan can go stale; ReAct adapts each step but costs more.', 'Showing the plan to a person adds safety and a delay.'],
    failures: ['Executing the rest of a plan after a step failed.', 'Plans that call tools that do not exist or skip a required check.', 'Reporting success without checking the result.'],
    shopsense: 'For exchanges, ShopSense’s agent writes a short plan that Kavya’s team can see in the ticket; on any failed step it re-plans or hands off, and it always re-reads the order before replying.',
    interview: [
      ['Compare ReAct with plan-and-execute.', 'ReAct decides each step after seeing the last result (adaptive, more calls); plan-and-execute writes the plan once and runs it (fewer calls, needs re-planning on failure).'],
      ['Why add a self-check step?', 'Tools can fail silently or plans can miss steps; checking the final state confirms the goal before telling the user.'],
    ],
  },
  quiz: [
    { q: 'A plan is…', opts: ['A model', 'An ordered list of steps made before acting', 'A database', 'A prompt template only'], a: 1, why: 'A checklist of tool calls.' },
    { q: 'A step fails with “already shipped”. What next?', opts: ['Run the remaining steps', 'Re-plan the rest', 'Delete the order', 'Answer “done”'], a: 1, why: 'Plans adapt.' },
    { q: 'Why check the order after acting?', opts: ['To use more tokens', 'To confirm the goal was really met', 'Tools require it', 'To log in'], a: 1, why: 'Catch silent failures.' },
    { q: 'For a 4-step task, plan-and-execute usually needs…', opts: ['More model calls than ReAct', 'Fewer model calls than ReAct', 'No tools', 'No code'], a: 1, why: 'One call for the plan.' },
    { q: 'For “Where is my order?”, planning first is…', opts: ['Essential', 'Usually wasted effort', 'Required by law', 'Faster'], a: 1, why: 'One tool call is enough.' },
  ],
  exercise: {
    task: ['Write <code>execute(plan, tools)</code>: <code>plan</code> is a list of <code>(name, arg)</code> pairs; each tool returns <code>True</code> (success) or <code>False</code>. Run the steps in order, collecting <code>(name, ok)</code>, and stop right after the first failure. Return the list.'],
    starter: `def execute(plan, tools):
    pass


T = {"a": lambda x: True, "b": lambda x: False, "c": lambda x: True}
print(execute([("a", 1), ("b", 2), ("c", 3)], T))`,
    check: `T = {"a": lambda x: True, "b": lambda x: False, "c": lambda x: True}
assert execute([("a", 1), ("b", 2), ("c", 3)], T) == [("a", True), ("b", False)]
assert execute([("a", 1), ("c", 3)], T) == [("a", True), ("c", True)]
assert execute([], T) == []`,
    solution: `def execute(plan, tools):
    statuses = []
    for name, arg in plan:
        ok = tools[name](arg)
        statuses.append((name, ok))
        if not ok:
            break
    return statuses


T = {"a": lambda x: True, "b": lambda x: False, "c": lambda x: True}
print(execute([("a", 1), ("b", 2), ("c", 3)], T))`,
    hint: 'Append each result, then <code>break</code> when it is <code>False</code>.',
  },
};

export default [l01, l02, l03];
