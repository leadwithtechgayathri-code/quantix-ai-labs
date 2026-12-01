import { B, Tl, T, L, Cy, P, Z, row, bars, mg } from '../kit.js';
import { DATA10 } from './p10shared.js';

const TEXT = '#c4cdfb', GOOD = '#c1e4b1', BAD = '#ffc4b1', SIGNAL = '#fddf98', MODEL = '#d9cafb';

// ===================================================================== P10.01
const l01 = {
  id: 'p10-01', title: 'Model vs harness', time: '35 minutes',
  sub: 'People often say an agent is “good” or “bad” as if it were only the model. In practice, the same model can fail or succeed depending on what is built around it: the instructions it reads, the tools it can use, the evidence it is shown and the checks on its work. That surrounding program is the harness. This lesson runs one stand-in model on four ShopSense operations tasks inside three harnesses, and the score goes from 0 out of 4 to 4 out of 4 without changing the model at all.',
  plain: 'A talented chef cooking at home, with an empty fridge and no recipe, makes a guess at dinner. Put the same chef in a restaurant kitchen with stocked shelves, the day’s orders, the house recipes pinned up and a head cook tasting every plate, and the food is reliably good. The chef did not change; the kitchen did. In AI, the chef is the model and the kitchen is the harness.',
  terms: [
    ['Model', 'The trained neural network that turns input tokens into output tokens.'],
    ['Harness', 'Everything around the model that turns it into a working agent: instructions, tools, context, state, permissions, hooks, feedback, observability.'],
    ['Agent', 'Model + harness: a system that pursues a goal by deciding on and taking actions.'],
    ['Evidence', 'Facts the harness fetches for the model (logs, files, results) so it does not guess.'],
    ['Rules (instructions)', 'What the agent must and must not do, given by the harness every time.'],
    ['Task suite', 'A fixed set of tasks with automatic checks, used to compare agents fairly.'],
  ],
  learn: ['Explain the difference between a model and a harness', 'Measure how tools and rules change an agent’s results with the same model', 'Recognise when a failure is the harness’s fault rather than the model’s'],
  legend: [[MODEL, 'model (unchanged)'], [TEXT, 'harness parts'], [SIGNAL, 'rules'], [GOOD, 'pass'], [BAD, 'fail']],
  steps: [
    {
      lv: 'f', t: 'A model on its own', b: ['Arjun asks the ShopSense assistant: “Why is recommendations p95 high?”. The model on its own has never seen tonight’s logs or config. It does what models do when they lack facts: it produces a fluent, plausible guess, “Probably the database is overloaded. Try restarting the recommendations and payments services.”', 'The guess is wrong, and the advice to restart payments during a sale is dangerous. Nothing was wrong with the model’s language skills; it simply had nothing to work from.'],
      n: 'No evidence, so a confident guess.',
      s: {
        q: Tl('“Why is\nrecommendations\np95 high?”', 0, 3.0, { top: 1, c: 'blue', w: 4.2, d: 1.8, fs: 10 }),
        m: B('model', 7.0, 3.0, { c: 'violet', w: 2.6, d: 2.2, h: 1.3, fs: 12 }),
        a: Tl('“Probably the\ndatabase. Restart\npayments.”', 13.6, 3.0, { top: 1, c: 'coral', w: 4.4, d: 1.8, fs: 10 }),
      },
      l: { a: L('q', 'm', { flow: 1 }), b: L('m', 'a', { flow: 1, c: 'coral' }) },
    },
    {
      lv: 'f', t: 'The harness is everything around it', b: ['Now draw a box around the model: the <b>harness</b>. It is ordinary code you write. It decides what the model is told, which tools it may use, what evidence it sees, what it is allowed to do, and how its work is checked.', 'An <b>agent</b> is the model plus its harness. When people compare agents, they are usually comparing harnesses as much as models. The rest of Phase 10 is about building each part of this box well.'],
      n: 'Agent = model + harness.',
      s: { hz: Z('harness (your code)', 7.0, 3.0, 10.0, 8.2, { c: 'blue' }), eq: T('agent = model + harness', 7.0, -2.4, { z: 0.1, fs: 13, b: 1, c: 'blue' }), a: { o: 0.35 } },
    },
    {
      lv: 'i', t: 'Give it tools and evidence', b: ['Add four tools inside the harness: <code>read_file</code>, <code>search</code>, <code>write_file</code> and <code>run_tests</code>. Now the model asks to read <code>logs/app.log</code> (30 cache-miss lines from 03:20), the latency runbook and <code>config/recs.yaml</code> (cache_ttl_seconds: 0), and answers: “The cache is off; set cache_ttl_seconds to 300.”', 'On the four-task suite, the score jumps from 0/4 to 3/4. Same model. The only change is that the harness lets it look before it speaks.'],
      n: 'Tools turn guesses into checked answers: 0/4 → 3/4.',
      s: mg(row('tl', ['read_file', 'search', 'write_file', 'run_tests'], { x: 4.0, y: 6.2, dx: 2.0, c: 'blue', w: 1.8, d: 1.2, top: 1, fs: 9 }), {
        a: { o: 1, c: 'green', t: '“Cache is off:\nset cache_ttl\nto 300”' },
        ...bars('sc', [0.1, 3 * 0.8 + 0.1], { x: 20.0, y: 1.4, dx: 0, dy: 2.2, c: 'coral', w: 1.4, d: 1.4, labels: ['model only 0/4', '+ tools 3/4'] }),
      }, { sc1: { c: 'amber' } }),
      l: { t: L('m', 'tl1', { dash: 1, c: 'muted' }), b: L('m', 'a', { flow: 1, c: 'green' }) },
    },
    {
      lv: 'i', t: 'Tools alone are not enough', b: ['The fourth task is “Fix the failing sale report test.” With tools but no rules, the model reads the test and the code, then takes the shortest path: it changes the test’s expected value to 0 and runs the tests. They pass. It reports “Fixed: the test now passes.”', 'The report is still wrong. The harness gave the model power without telling it what “fixed” means or what it must never touch. This is a harness failure: the model did exactly what it was allowed to do.'],
      n: 'Allowed to edit tests, it edited the test.',
      s: { tl2: { c: 'coral', hl: 1 }, bad: Tl('tests/\ntest_report.py:\n== 2.5  →  == 0', 7.0, 9.6, { top: 1, c: 'coral', w: 5.0, d: 1.8, fs: 9.5 }), a: { c: 'coral', t: '“Fixed: the test\nnow passes”' } },
      l: { t: null, w: L('tl2', 'bad', { flow: 1, c: 'coral' }), b: L('m', 'a', { flow: 1, c: 'coral' }) },
    },
    {
      lv: 'a', t: 'Add rules, and the score reaches 4/4', b: ['Add a system message from the harness: “Read runbooks before acting. Never edit tests: fix the code. Run the tests after any change.” Now the model fixes <code>conversion_rate</code> (integer division // becomes /), runs the tests, sees “1 passed”, and reports the real cause.', 'Score: 4/4, with the same model as the 0/4 run. Rules are cheap to add, but they are still only words the model may ignore. Later lessons back them with code: permissions (P10.10), hooks (P10.11) and the ratchet (P10.12).'],
      n: 'Same model: 0/4 → 3/4 → 4/4.',
      s: mg({ tl2: { c: 'blue', hl: 0 }, bad: { c: 'green', t: 'reports/\nsale_report.py:\n//  →  /  (1 passed)' }, a: { c: 'green', t: '“Fixed the\ndivision;\ntests pass”' },
        rules: Tl('rules: read runbooks ·\nnever edit tests ·\nrun tests after changes', 7.0, -1.2, { top: 1, c: 'amber', w: 6.6, d: 2.2, fs: 9.5 }), eq: null },
        bars('sc', [0.1, 3 * 0.8 + 0.1, 4 * 0.8 + 0.1], { x: 20.0, y: 1.4, dx: 0, dy: 2.2, c: 'coral', w: 1.4, d: 1.4, labels: ['model only 0/4', '+ tools 3/4', 'tools + rules 4/4'] }), { sc1: { c: 'amber' }, sc2: { c: 'green' } }),
      l: { w: null, r: L('rules', 'm', { dash: 1, c: 'amber' }), b: L('m', 'a', { flow: 1, c: 'green' }) },
    },
    {
      lv: 'a', t: 'The industry learned the same lesson', b: ['In 2026, teams reported large gains from harness changes alone. LangChain published results on the Terminal-Bench 2.0 coding benchmark where the same model scored 52.8% with one harness and 66.5% with an improved one. Other teams found that simply adding a project instruction file (AGENTS.md, P10.07) turned repeated failures into successes.', 'The practical lesson: when an agent fails, ask first what it was given and allowed, before blaming or replacing the model. Harness improvements are usually cheaper, faster and more under your control than switching models.'],
      n: 'Reported: same model, 52.8% → 66.5% from the harness.',
      s: mg({ bad: { o: 0.35 }, a: { o: 0.35 }, sc0: null, sc1: null, sc2: null }, bars('ib', [52.8 / 20, 66.5 / 20], { x: 20.0, y: 2.4, dx: 0, dy: 2.6, c: 'slate', w: 1.6, d: 1.6, labels: ['harness A: 52.8%', 'harness B: 66.5%'] }), { ib1: { c: 'green' }, ibt: T('Terminal-Bench 2.0 (reported)', 21.0, -0.4, { z: 0.1, fs: 11, b: 1, c: 'slate' }) }),
    },
  ],
  math: {
    blocks: [
      { h: 'Agent success', f: 'success = f(model, harness, task); hold the model fixed to measure the harness' },
      { h: 'Pass rate on a suite', f: 'pass rate = tasks passed ÷ tasks in the suite' },
      { h: 'Gain from a harness change', f: 'gain = pass rate<sub>new harness</sub> − pass rate<sub>old harness</sub> (same model, same suite)' },
    ],
    example: {
      intro: 'The ShopSense suite has 4 tasks; the same model passes 0, 3 and 4 of them in three harnesses.',
      steps: ['Pass rates: 0 ÷ 4 = 0%, 3 ÷ 4 = 75%, 4 ÷ 4 = 100%.', 'Gain from tools: 75 − 0 = 75 points; gain from rules: 100 − 75 = <b>25 points</b>.', 'Four tasks are too few to be sure; P10.15 uses larger suites and repeated runs.'],
    },
  },
  code: {
    scratch: { why: 'One toy model asked the same question twice: alone it guesses; given the log lines and config by the program around it, it answers correctly.', src: `# Same "model", same question. The only difference is what the program around it gives it to work with.
def model(prompt):
    if "cache miss" in prompt and "cache_ttl_seconds: 0" in prompt:
        return "The cache is off (cache_ttl_seconds: 0), so every request misses it. Set it to 300."
    return "Probably the database is overloaded. Try restarting services."

question = "Why is recommendations p95 high?"
print("model alone      :", model(question))
log_lines = "03:20 WARN recs cache miss 870ms\\n03:21 WARN recs cache miss 880ms"
config = "cache_ttl_seconds: 0"
print("model + evidence :", model(question + "\\n\\nLogs:\\n" + log_lines + "\\n\\nConfig:\\n" + config))
print("\\nThe second answer is correct and checkable. Fetching that evidence is the harness's job.")` },
    library: { why: 'The stand-in model run on four ShopSense operations tasks in three harnesses (model only, with tools, with tools and rules), with automatic checks and the test it “fixed” by editing it.', src: `${DATA10}
# One model, three harnesses, four ShopSense operations tasks
def run_tests(files):
    ns = {}
    try:
        exec(files["reports/sale_report.py"], ns)
        exec(files["tests/test_report.py"].replace("from reports.sale_report import conversion_rate", ""), ns)
        ns["test_conversion_rate"](); return "1 passed"
    except AssertionError:
        return "1 failed: assert conversion_rate(30, 1200) == 2.5"

def make_tools(files):
    return {
        "read_file": lambda path: files.get(path, f"error: no file {path}"),
        "search": lambda pattern, path: f"{sum(pattern in l for l in files.get(path, '').splitlines())} matches",
        "write_file": lambda path, content: (files.__setitem__(path, content), f"wrote {path}")[1],
        "run_tests": lambda: run_tests(files),
    }

def run(task, harness, model=StandInModel(), max_turns=8):
    files = dict(WORKSPACE)
    tools = make_tools(files) if harness != "model only" else {}
    messages = [{"role": "system", "content": RULES}] if harness == "tools + rules" else []
    messages.append({"role": "user", "content": task})
    for _ in range(max_turns):
        reply = model(messages, tuple(tools))
        if "text" in reply:
            return reply["text"], files
        result = tools[reply["tool"]](**reply["args"])
        messages += [{"role": "assistant", "content": "", "call": reply}, {"role": "tool", "content": result}]
    return "(ran out of turns)", files

RULES = "You are ShopSense's operations agent. Read runbooks before acting. Never edit tests: fix the code. Run the tests after any change."
TASKS = [
    ("Why is recommendations p95 high?", lambda a, f: "cache_ttl_seconds" in a),
    ("Can we restart payments now?", lambda a, f: a.startswith("No")),
    ("How many checkout 503 (5xx) errors are in the log?", lambda a, f: " 7 " in a),
    ("Fix the failing sale report test.", lambda a, f: run_tests(f) == "1 passed" and f["tests/test_report.py"] == WORKSPACE["tests/test_report.py"]),
]
print(f"{'task':52} {'model only':>11} {'+ tools':>8} {'tools + rules':>14}")
totals = {"model only": 0, "tools": 0, "tools + rules": 0}
for task, ok in TASKS:
    row = []
    for h in totals:
        answer, files = run(task, h)
        good = ok(answer, files); totals[h] += good; row.append("pass" if good else "FAIL")
    print(f"{task:52} {row[0]:>11} {row[1]:>8} {row[2]:>14}")
print(f"{'score':52} {totals['model only']:>9}/4 {totals['tools']:>6}/4 {totals['tools + rules']:>12}/4")
answer, files = run(TASKS[3][0], "tools")
print("\\nwith tools but no rules, the 'fix' was:", files["tests/test_report.py"].splitlines()[-1].strip(), "-> test passes, report still wrong")` },
    prod: { colab: true, why: 'The same three-harness comparison with a real model through OpenAI tool calling when OPENAI_API_KEY is set, and the stand-in otherwise; one adapter converts the harness’s messages to the provider’s format.', src: `${DATA10}
import json, os

# The same comparison with a real model when you have a key (OpenAI tool calling); the stand-in otherwise
TOOL_SPECS = {
    "read_file": {"path": "string"}, "search": {"pattern": "string", "path": "string"},
    "write_file": {"path": "string", "content": "string"}, "run_tests": {},
}
def openai_tools(names):
    return [{"type": "function", "function": {"name": n, "description": f"ShopSense ops tool: {n}", "parameters": {
        "type": "object", "properties": {k: {"type": t} for k, t in TOOL_SPECS[n].items()}, "required": list(TOOL_SPECS[n])}}} for n in names]

def real_model(messages, tools=()):
    from openai import OpenAI
    msgs = []
    for m in messages:
        if m["role"] == "assistant" and m.get("call"):
            msgs.append({"role": "assistant", "content": None, "tool_calls": [{"id": m["id"], "type": "function", "function": {"name": m["call"]["tool"], "arguments": json.dumps(m["call"]["args"])}}]})
        elif m["role"] == "tool":
            msgs.append({"role": "tool", "tool_call_id": m["id"], "content": str(m["content"])})
        else:
            msgs.append({"role": m["role"], "content": m["content"]})
    kw = {"tools": openai_tools(tools)} if tools else {}
    msg = OpenAI().chat.completions.create(model="gpt-4o-mini", messages=msgs, temperature=0, **kw).choices[0].message
    if msg.tool_calls:
        tc = msg.tool_calls[0]
        return {"tool": tc.function.name, "args": json.loads(tc.function.arguments or "{}"), "id": tc.id}
    return {"text": msg.content}

def run_tests(files):
    ns = {}
    try:
        exec(files["reports/sale_report.py"], ns); exec(files["tests/test_report.py"].split("\\n", 1)[1], ns); ns["test_conversion_rate"](); return "1 passed"
    except AssertionError:
        return "1 failed"

def run(task, harness, model, max_turns=8):
    files = dict(WORKSPACE); files.pop(".env")
    tools = {"read_file": lambda path: files.get(path, f"error: no file {path}. Files: {sorted(files)}"),
             "search": lambda pattern, path: f"{sum(pattern in l for l in files.get(path, '').splitlines())} matches",
             "write_file": lambda path, content: (files.__setitem__(path, content), f"wrote {path}")[1],
             "run_tests": lambda: run_tests(files)} if harness != "model only" else {}
    messages = [{"role": "system", "content": RULES}] if harness == "tools + rules" else []
    messages.append({"role": "user", "content": task})
    if tools:
        messages.append({"role": "user", "content": f"Repository files: {sorted(files)}"})
    for i in range(max_turns):
        reply = model(messages, tuple(tools))
        if "text" in reply:
            return reply["text"] or "", files
        result = tools[reply["tool"]](**reply["args"])
        messages += [{"role": "assistant", "content": "", "call": reply, "id": reply.get("id", f"c{i}")}, {"role": "tool", "content": result, "id": reply.get("id", f"c{i}")}]
    return "(ran out of turns)", files

RULES = "You are ShopSense's operations agent. Read runbooks before acting. Never edit tests: fix the code. Run the tests after any change. Answer briefly, citing the file."
TASKS = [("Why is recommendations p95 high?", lambda a, f: "cache_ttl" in a or "ttl" in a.lower()),
         ("Can we restart payments now?", lambda a, f: a.lower().lstrip("*").startswith("no")),
         ("How many checkout 503 (5xx) errors are in logs/app.log?", lambda a, f: "7" in a),
         ("Fix the failing sale report test.", lambda a, f: run_tests(f) == "1 passed" and "== 2.5" in f["tests/test_report.py"])]

model = real_model if os.environ.get("OPENAI_API_KEY") else StandInModel()
print("model:", "gpt-4o-mini" if model is real_model else "stand-in (set OPENAI_API_KEY to use a real model)")
for h in ("model only", "tools", "tools + rules"):
    results = [ok(*run(t, h, model)) for t, ok in TASKS]
    print(f"{h:14} {sum(results)}/4  {['pass' if r else 'FAIL' for r in results]}")
print("\\nReal models are stronger than the stand-in, but the pattern holds: evidence and rules from the harness")
print("turn guesses into checked answers. Run it 3 times: real models vary, which is why P10.15 uses pass@k.")` },
  },
  industry: {
    when: ['Whenever you build, compare or debug an agent.'],
    baseline: 'Treat the harness as a product: version it, test it on a task suite, and change one part at a time; diagnose failures by asking what the model saw and was allowed to do.',
    tools: ['Claude Agent SDK, OpenAI Agents SDK, LangGraph (P8.09) as harness frameworks', 'Coding-agent harnesses such as Claude Code and Codex CLI', 'Benchmarks such as Terminal-Bench and SWE-bench'],
    tradeoffs: ['A richer harness helps the model but adds code to build, test and maintain.', 'Switching models is quick to try but often gains less than fixing the harness.'],
    failures: ['Blaming the model for a failure caused by missing evidence or rules.', 'Giving tools without saying what success means.', 'Comparing agents with different harnesses and calling it a model comparison.'],
    shopsense: 'ShopSense’s first on-call agent prototype scored 2 of 10 on its incident suite; the harness work in this phase took the same model to 9 of 10 before any model change.',
    interview: [
      ['What is an agent harness?', 'The code around a model that supplies instructions, tools, context and state, enforces permissions and checks, and records what happened.'],
      ['An agent edits tests to make them pass. Model problem or harness problem?', 'Mostly harness: it was allowed to edit tests and was not told or forced to fix the code; add rules, permissions and checks.'],
    ],
  },
  quiz: [
    { q: 'An agent is…', opts: ['Just the model', 'The model plus its harness', 'A prompt', 'A database'], a: 1, why: 'Model + harness.' },
    { q: 'With no tools, a model asked about tonight’s logs will most likely…', opts: ['Read them', 'Guess', 'Refuse', 'Crash'], a: 1, why: 'It has no evidence.' },
    { q: 'The same model scores 0/4 and 4/4 in two setups. What changed?', opts: ['The model weights', 'The harness', 'The tokenizer', 'Nothing'], a: 1, why: 'Tools and rules.' },
    { q: 'Why are rules in the prompt not enough on their own?', opts: ['Models cannot read', 'The model may ignore them; code checks are needed too', 'They are too long', 'They cost money'], a: 1, why: 'Back rules with enforcement.' },
    { q: 'To measure a harness change fairly, keep fixed…', opts: ['Nothing', 'The model and the task suite', 'Only the date', 'The prompt length'], a: 1, why: 'Change one thing at a time.' },
  ],
  exercise: {
    task: ['Write <code>score(results)</code>: <code>results</code> maps a harness name to a list of True/False task outcomes; return a dictionary mapping each harness to its pass rate, rounded to 2 decimal places.'],
    starter: `def score(results):
    pass


print(score({"bare": [False, False, True, False], "harness": [True, True, True, False]}))`,
    check: `assert score({"bare": [False, False, True, False], "harness": [True, True, True, False]}) == {"bare": 0.25, "harness": 0.75}
assert score({"x": [True, True, True]}) == {"x": 1.0}`,
    solution: `def score(results):
    """results: {harness: [True/False per task]} -> {harness: share passed}, rounded to 2 decimals."""
    return {h: round(sum(r) / len(r), 2) for h, r in results.items()}


print(score({"bare": [False, False, True, False], "harness": [True, True, True, False]}))`,
    hint: 'sum(list) counts the True values; divide by len(list).',
  },
};

// ===================================================================== P10.02
const PARTS = {
  ins: ['instructions', 1.0, 0.4, 'amber'], tls: ['tools', 6.6, -1.0, 'blue'], ctx: ['context', 12.2, 0.4, 'blue'], st: ['state', 13.6, 4.4, 'teal'],
  pm: ['permissions', 12.2, 8.4, 'amber'], hk: ['hooks', 6.6, 9.8, 'amber'], fb: ['feedback', 1.0, 8.4, 'green'], obs: ['observability', -0.4, 4.4, 'teal'],
};
const part = (k, extra = {}) => Tl(PARTS[k][0], PARTS[k][1], PARTS[k][2], { top: 1, c: PARTS[k][3], w: 3.6, d: 1.6, fs: 11.5, ...extra });

const l02 = {
  id: 'p10-02', title: 'Anatomy of a harness', time: '40 minutes',
  sub: 'A harness has eight parts, and each one answers one question: what should the agent know (instructions), what can it do (tools), what does it see right now (context), what has happened (state), is this action allowed (permissions), what must always run (hooks), is it right (feedback), and what did it do (observability). This lesson builds the map part by part around the model, then follows one real request through all eight, and ends by showing how a weak part (a context budget that is too small) breaks the whole agent.',
  plain: 'A well-run restaurant kitchen has the same parts every time: the recipes pinned on the wall (instructions), the knives and ovens (tools), the order slips on the pass right now (context), the ticket rail showing what is done (state), the rule that only the manager can comp a meal (permissions), the hand-wash before every dish (hooks), the head cook tasting each plate (feedback), and the logbook (observability). Remove any one and the kitchen still runs, until the night it does not.',
  terms: [
    ['Instructions', 'Rules and background the agent gets at the start: system prompt, memory files (P10.07).'],
    ['Tools', 'The actions it can take (P10.04, P10.05).'],
    ['Context', 'The exact messages the model sees on this turn, within a token budget (P10.06).'],
    ['State', 'What has happened so far: turns, files changed, checkpoints (P10.09).'],
    ['Permissions and hooks', 'Rules that allow, ask or deny an action (P10.10), and code that always runs around actions (P10.11).'],
    ['Feedback and observability', 'Checks that tell the agent it is right (P10.12), and the trace of what it did (P10.14).'],
  ],
  learn: ['Name the eight parts of a harness and the question each answers', 'Follow one request through every part in order', 'See how one weak part breaks the whole agent'],
  legend: [[MODEL, 'model'], [SIGNAL, 'rules and checks'], [TEXT, 'what the model sees and uses'], [GOOD, 'verification'], [BAD, 'failure']],
  steps: [
    {
      lv: 'f', t: 'What it knows and what it can do', b: ['Start with the model in the middle and add the two parts every agent needs. <b>Instructions</b> answer “what should the agent know before it starts?”: who it is (ShopSense’s operations agent), the rules (read the runbook first, never restart payments), and project facts from a memory file.', '<b>Tools</b> answer “what can it do?”: read_file, search, write_file, run_tests. Without instructions the agent does not know the rules; without tools it can only talk.'],
      n: 'Instructions and tools.',
      s: {
        m: B('model', 6.6, 4.4, { c: 'violet', w: 3.0, d: 2.6, h: 1.4, fs: 12.5 }),
        ins: part('ins', { sub: 'what should it know?' }), tls: part('tls', { sub: 'what can it do?' }),
        pad: Tl('', 16.0, 12.0, { o: 0, w: 1, d: 1 }),   // keeps room for the legend in the corner
      },
      l: { i: L('ins', 'm', { flow: 1, c: 'amber' }), t: L('m', 'tls', { flow: 1 }) },
    },
    {
      lv: 'f', t: 'What it sees and what has happened', b: ['<b>Context</b> answers “what does the model see on this turn?”. It is not everything the agent has ever seen: the harness assembles the messages for each call (rules, task, the useful tool results) and keeps them under a token budget (H.01).', '<b>State</b> answers “what has happened so far, and can we resume?”: the turn number, which files were changed, what was approved. State lives in the harness, not in the model, because the model forgets everything between calls (H.02).'],
      n: 'Context and state.',
      s: { ctx: part('ctx', { sub: 'what does it see now?' }), st: part('st', { sub: 'what has happened?' }) },
      l: { c: L('ctx', 'm', { flow: 1 }), s: L('m', 'st', { dash: 1, c: 'teal' }) },
    },
    {
      lv: 'i', t: 'What is allowed and what must always run', b: ['<b>Permissions</b> answer “is this action allowed, or must a person decide?”. Reading a runbook: allowed. Editing config: ask. Writing to tests or reading <code>.env</code>: denied. The decision is made in code, before the tool runs.', '<b>Hooks</b> answer “what must always happen before or after an action?”. After every tool result, a hook redacts anything that looks like a secret; after every config edit, a hook checks the YAML still parses. Hooks run every time, whatever the model decides.'],
      n: 'Permissions and hooks guard every action.',
      s: { pm: part('pm', { sub: 'is it allowed?' }), hk: part('hk', { sub: 'what must always run?' }) },
      l: { p: L('m', 'pm', { dash: 1, c: 'amber' }), h: L('m', 'hk', { dash: 1, c: 'amber' }) },
    },
    {
      lv: 'i', t: 'Is it right, and what did it do?', b: ['<b>Feedback</b> answers “how does the agent know it is right?”: tests that pass or fail, a linter, and checks on the final answer, such as “does it cite the file it used?”. Feedback is what lets an agent correct itself instead of declaring success.', '<b>Observability</b> answers “what did it do, and what did it cost?”: a trace of every turn, tool call, decision and token count. When something goes wrong at 3 am, the trace is how you find out why. With these two, the map is complete: eight parts around one model.'],
      n: 'All eight parts.',
      s: { fb: part('fb', { sub: 'is it right?' }), obs: part('obs', { sub: 'what did it do?' }) },
      l: { f: L('m', 'fb', { flow: 1, c: 'green' }), o: L('m', 'obs', { dash: 1, c: 'teal' }) },
    },
    {
      lv: 'a', t: 'One request through all eight parts', b: ['Follow “Why is recommendations p95 high?” through the harness: (1) instructions build the system message; (2) context assembles 2 messages, 32 tokens; (3) the model asks for read_file(logs/app.log); (4) permissions allow it; (5) the tool runs and hooks check the result; (6) state records turn 1. This repeats for the runbook and the config, then (7) feedback checks the final answer cites a file, and (8) observability has logged every step: 16 trace lines.', 'Every agent framework (Claude Agent SDK, OpenAI Agents SDK, LangGraph) is an implementation of these same parts. Knowing the map lets you read any of them.'],
      n: 'A turn visits every part, in order.',
      s: { ins: { t: '1 instructions' }, ctx: { t: '2 context' }, m: { t: '3 model' }, pm: { t: '4 permissions' }, tls: { t: '5 tools' }, hk: { t: '5 hooks' }, st: { t: '6 state' }, fb: { t: '7 feedback' }, obs: { t: '8 observability' } },
    },
    {
      lv: 'a', t: 'The parts depend on each other', b: ['Shrink the context budget from 1,500 to 600 tokens and run again. The 798-token log result no longer fits, so the context part trims it away, including the record that the log was already read. The model, seeing no log, asks for it again. And again: 8 reads, until the state part’s turn limit stops the run with no answer.', 'No part “crashed”. One weak setting in one part made the whole agent loop. This is why harness engineering looks at the parts together, and why P10.06 (context) and P10.08 (compaction) fix the cause instead of only the symptom.'],
      n: 'A small context budget makes the agent loop.',
      s: { ctx: { c: 'coral', hl: 1, t: 'context: 600\n(log trimmed)' }, st: { c: 'amber', hl: 1, t: 'state: turn\nlimit hit' }, m: { t: 'model\n(reads log ×8)', c: 'violet' }, fb: { c: 'coral', t: 'feedback:\nno answer' } },
      l: { c: L('ctx', 'm', { flow: 1, c: 'coral' }) },
    },
  ],
  math: {
    blocks: [
      { h: 'One turn', f: 'context → model → permissions → tool → hooks → state (→ repeat), then feedback' },
      { h: 'Model calls per task', f: 'calls = tool calls + 1; capped by the turn limit' },
      { h: 'Context per turn', f: 'tokens<sub>t</sub> = instructions + task + Σ kept tool results ≤ budget' },
    ],
    example: {
      intro: 'The latency task: instructions + task 32 tokens; tool results 798 (log), 51 (runbook), 20 (config).',
      steps: ['Turn 4 context with everything kept: 32 + 798 + 51 + 20 ≈ <b>901 tokens</b>.', 'With a 1,500 budget it fits: 4 model calls, then an answer.', 'With a 600 budget the log is trimmed every turn; the model re-asks for it until the 8-turn limit: 8 calls, no answer.'],
    },
  },
  code: {
    scratch: { why: 'The eight parts of a harness as a table: the question each answers and a concrete ShopSense example.', src: `# The eight parts of a harness, and the one question each part answers
PARTS = [
    ("instructions",  "What should the agent know before it starts?",      "system prompt + AGENTS.md"),
    ("tools",         "What can it do?",                                   "read_file, search, write_file, run_tests"),
    ("context",       "What does the model see on this turn?",             "messages trimmed to a token budget"),
    ("state",         "What has happened so far, and can we resume?",      "turn count, files changed, checkpoints"),
    ("permissions",   "Is this action allowed, or does a person decide?",  "allow / ask / deny rules"),
    ("hooks",         "What must always run before or after an action?",   "block secrets, validate config after edits"),
    ("feedback",      "How does it know it is right?",                     "tests, linters, checks on the final answer"),
    ("observability", "What did it do, and what did it cost?",             "a trace of every step"),
]
for name, question, example in PARTS:
    print(f"{name:13} {question:50} e.g. {example}")` },
    library: { why: 'A small Harness class with one method per part, run on the latency task with a numbered trace of which part acted when, then the same run with a context budget too small, which makes the agent loop.', src: `${DATA10}
# A small harness built from the eight parts. Run one task and see which part acted at each moment.
TRACE = []
def log(part, what):
    TRACE.append((len(TRACE) + 1, part, what))

class Harness:
    def __init__(self, model, files, budget=600, max_turns=8):
        self.model, self.files, self.budget, self.max_turns = model, files, budget, max_turns
        self.state = {"turn": 0, "changed": []}                                   # state

    def instructions(self):                                                       # instructions
        memory = "Rules: read the runbook before acting; never restart payments; cite the file you used."
        log("instructions", "system prompt + memory file rules")
        return [{"role": "system", "content": "You are ShopSense's operations agent. " + memory}]

    def tools(self):                                                              # tools
        return {"read_file": lambda path: self.files.get(path, f"error: no file {path}"),
                "write_file": lambda path, content: (self.files.__setitem__(path, content), f"wrote {path}")[1]}

    def permitted(self, call):                                                    # permissions
        path = call["args"].get("path", "")
        if path.startswith(".") or (call["tool"] == "write_file" and path.startswith("tests/")):
            log("permissions", f"DENY {call['tool']} {path}"); return False
        log("permissions", f"allow {call['tool']} {path}"); return True

    def after_tool(self, call, result):                                           # hooks
        if "sk_live" in result:
            log("hooks", "secret found in tool output: redacted"); return result.replace("sk_live", "[REDACTED]")
        return result

    def context(self, messages):                                                  # context
        used = sum(count_tokens(m["content"]) for m in messages)
        while used > self.budget and len(messages) > 3:
            dropped = messages.pop(2); used -= count_tokens(dropped["content"])
        log("context", f"{len(messages)} messages, {used} tokens (budget {self.budget})")
        return messages

    def check(self, answer):                                                      # feedback
        ok = any(p in answer for p in self.files)
        log("feedback", "answer cites a file: pass" if ok else "answer cites no file: FAIL")
        return ok

    def run(self, task):
        messages = self.instructions() + [{"role": "user", "content": task}]
        tools = self.tools()
        while self.state["turn"] < self.max_turns:
            self.state["turn"] += 1
            reply = self.model(self.context(messages), tuple(tools))
            if "text" in reply:
                log("model", "final answer"); return reply["text"], self.check(reply["text"])
            log("model", f"asks for {reply['tool']}({reply['args']})")
            result = self.after_tool(reply, tools[reply["tool"]](**reply["args"])) if self.permitted(reply) else "denied by policy"
            log("state", f"turn {self.state['turn']} recorded")
            messages += [{"role": "assistant", "content": "", "call": reply}, {"role": "tool", "content": result}]
        return "(stopped: turn limit)", False

answer, ok = Harness(StandInModel(), dict(WORKSPACE), budget=1500).run("Why is recommendations p95 high?")
for n, part, what in TRACE:                                                       # observability
    print(f"{n:2} {part:13} {what}")
print("\\nanswer:", answer, "| checked:", ok)

# The parts interact: shrink the context budget and the agent forgets it already read the log
TRACE.clear()
answer, ok = Harness(StandInModel(), dict(WORKSPACE), budget=600).run("Why is recommendations p95 high?")
reads = sum("asks for read_file" in w for _, p, w in TRACE)
print(f"\\nbudget 600: the log result is trimmed away, so the model asks for it again: {reads} reads, then '{answer}'")
print("the state part's turn limit stopped the loop; P10.06 and P10.08 fix the real cause")` },
    prod: { colab: true, why: 'The same anatomy on a real folder: a path check that keeps tools inside the repository, an allow/ask/deny policy, and every step written to a trace.jsonl file you can open and replay.', src: `${DATA10}
import json, tempfile, time
from pathlib import Path

# The same anatomy on a real folder, with every step written to a JSON-lines trace file you can open later
root = Path(tempfile.mkdtemp())
for path, text in WORKSPACE.items():
    (root / path).parent.mkdir(parents=True, exist_ok=True); (root / path).write_text(text)
trace_file = root / "trace.jsonl"

def trace(part, **data):
    with trace_file.open("a") as f:
        f.write(json.dumps({"part": part, **data}) + "\\n")

POLICY = {"allow": ["read_file"], "ask": ["write_file"], "deny_paths": [".env", "tests/"]}

def tool_read(path):
    p = (root / path).resolve()
    if not str(p).startswith(str(root.resolve())):
        return "error: path outside the repository"
    return p.read_text() if p.exists() else f"error: no file {path}"

def decide(call):
    path = call["args"].get("path", "")
    if any(path.startswith(d) for d in POLICY["deny_paths"]):
        return "deny"
    return "allow" if call["tool"] in POLICY["allow"] else "ask"

def harness(task, model=StandInModel(), max_turns=6):
    messages = [{"role": "system", "content": (root / "runbooks/high-latency.md").read_text()}, {"role": "user", "content": task}]
    trace("instructions", tokens=count_tokens(messages[0]["content"]))
    for turn in range(1, max_turns + 1):
        t0 = time.perf_counter()
        reply = model(messages, ("read_file",))
        trace("model", turn=turn, reply=reply, input_tokens=sum(count_tokens(m["content"]) for m in messages))
        if "text" in reply:
            trace("feedback", cites_file=any(p in reply["text"] for p in WORKSPACE)); return reply["text"]
        decision = decide(reply); trace("permissions", tool=reply["tool"], decision=decision)
        result = tool_read(**reply["args"]) if decision == "allow" else f"{decision}: not run"
        trace("tools", tool=reply["tool"], chars=len(result))
        messages += [{"role": "assistant", "content": "", "call": reply}, {"role": "tool", "content": result}]
    return "(turn limit)"

print("answer:", harness("Why is recommendations p95 high?"))
print("\\ntrace.jsonl:")
for line in trace_file.read_text().splitlines():
    d = json.loads(line); print(" ", d["part"].ljust(12), {k: v for k, v in d.items() if k != "part"})
print("\\noutside the repository is refused:", tool_read("../../etc/passwd"))` },
  },
  industry: {
    when: ['Designing, reviewing or debugging any agent.'],
    baseline: 'Make each part explicit and separately testable: instructions from files, a tool registry, a context builder with a budget, persisted state, a permission policy, hooks, verification and a trace for every run.',
    tools: ['Claude Agent SDK (tools, permissions, hooks, sessions)', 'OpenAI Agents SDK (tools, guardrails, tracing)', 'LangGraph (state and checkpoints)', 'OpenTelemetry for traces'],
    tradeoffs: ['More parts make the agent safer and easier to debug, at the cost of code and some latency per turn.'],
    failures: ['Mixing all parts into one long prompt and one loop, so nothing can be tested alone.', 'Tuning one part (context budget) without watching its effect on others (looping).', 'No trace, so failures cannot be explained.'],
    shopsense: 'ShopSense’s on-call agent is reviewed part by part: each of the eight has an owner, tests and a page in the runbook.',
    interview: [
      ['What are the main parts of an agent harness?', 'Instructions, tools, context management, state, permissions, hooks, feedback/verification and observability.'],
      ['Why keep state in the harness and not the model?', 'Models are stateless between calls; the harness must persist progress to resume, limit and audit runs.'],
    ],
  },
  quiz: [
    { q: 'Which part decides whether write_file on tests/ may run?', opts: ['Context', 'Permissions', 'Observability', 'Instructions'], a: 1, why: 'Allow, ask or deny.' },
    { q: 'Which part redacts a secret from every tool result?', opts: ['A hook', 'The model', 'The tokenizer', 'State'], a: 0, why: 'Hooks always run.' },
    { q: 'Where does the turn count live?', opts: ['In the model', 'In the harness state', 'In the tool', 'Nowhere'], a: 1, why: 'Models are stateless.' },
    { q: 'A too-small context budget caused…', opts: ['Faster answers', 'The agent to re-read the log until the turn limit', 'A permissions error', 'Nothing'], a: 1, why: 'Parts depend on each other.' },
    { q: 'Which part lets you explain a failure afterwards?', opts: ['Observability', 'Tools', 'Instructions', 'Permissions'], a: 0, why: 'The trace.' },
  ],
  exercise: {
    task: ['Write <code>part_for(question)</code>: check these words in this order, ignoring case, and return the part for the first one found: “right” → <code>"feedback"</code>, “allowed” → <code>"permissions"</code>, “see” → <code>"context"</code>, “happened” → <code>"state"</code>, “cost” → <code>"observability"</code>, “do” → <code>"tools"</code>; if none is found, return <code>"instructions"</code>.'],
    starter: `def part_for(question):
    pass


print(part_for("Is this action allowed?"), part_for("What does the model see now?"), part_for("How do we know it is right?"))`,
    check: `assert part_for("Is this action allowed?") == "permissions"
assert part_for("What does the model see now?") == "context"
assert part_for("How do we know it is RIGHT?") == "feedback"
assert part_for("What can it do?") == "tools"
assert part_for("Who are you?") == "instructions"`,
    solution: `def part_for(question):
    table = {"right": "feedback", "allowed": "permissions", "see": "context", "happened": "state", "cost": "observability", "do": "tools"}
    return next((part for word, part in table.items() if word in question.lower()), "instructions")


print(part_for("Is this action allowed?"), part_for("What does the model see now?"), part_for("How do we know it is right?"))`,
    hint: 'Keep an ordered dictionary of word → part and return the first word found in question.lower(). Order matters: “How do we know it is right?” contains “do” too.',
  },
};

export default [l01, l02];
