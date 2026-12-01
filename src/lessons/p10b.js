import { B, Tl, T, L, Cy, P, Z, row, bars, mg } from '../kit.js';
import { DATA10 } from './p10shared.js';

const TEXT = '#c4cdfb', GOOD = '#c1e4b1', BAD = '#ffc4b1', SIGNAL = '#fddf98', MODEL = '#d9cafb';
const gone = (p, n) => Object.fromEntries([...Array(n).keys()].map((i) => [`${p}${i}`, null]));

// ===================================================================== P10.03
const l03 = {
  id: 'p10-03', title: 'Inside the agent loop', time: '45 minutes',
  sub: 'Every agent, from a 20-line script to a commercial coding assistant, runs the same loop: ask the model, run the tool it asks for, add the result to the conversation, and ask again, until it gives a final answer. This lesson writes that loop from scratch, then makes it trustworthy: a turn limit, tool errors returned to the model instead of crashing the program, loop detection, an error budget, a clear stop reason for every run, and several tool calls in one turn, as real APIs send them.',
  plain: 'A head cook and a runner work in rounds. The cook looks at the order and says “bring me the dal pot”. The runner fetches it and sets it down. The cook looks again: “now the tadka pan”. Round and round, until the cook says “plate it, it’s done”. A good kitchen also has rules for the runner: stop after twenty rounds, report if the store room is locked rather than walking off, and if the cook asks for the same pot three times, step in and ask what is wrong.',
  terms: [
    ['Agent loop', 'Repeat: call the model → if it asks for tools, run them and add the results → call again; stop on a final answer.'],
    ['Turn', 'One model call and the tool calls it requests.'],
    ['Stop reason', 'Why a run ended: answered, turn limit, loop detected, too many errors, budget used up.'],
    ['Tool error as result', 'When a tool fails, its error text goes back to the model as the result, instead of crashing the harness.'],
    ['Loop detection', 'Stopping when the model repeats the same successful call again.'],
    ['Parallel tool calls', 'Several tool calls in one model reply, each answered with a result carrying the same call id.'],
  ],
  learn: ['Write the agent loop from scratch and trace each turn', 'Make it safe with turn limits, error handling, loop detection and stop reasons', 'Handle several tool calls per turn, matched by id, as real APIs require'],
  legend: [[MODEL, 'model'], [TEXT, 'harness and tools'], [SIGNAL, 'messages'], [GOOD, 'answer / success'], [BAD, 'error / stop']],
  steps: [
    {
      lv: 'f', t: 'Four moves, repeated', b: ['The loop has four moves. (1) The harness sends the message list to the model. (2) The model replies with either a final answer or a tool call. (3) If it is a tool call, the harness runs the tool. (4) The harness adds the call and its result to the list, and goes back to move 1.', 'That is all. The intelligence is in the model’s choices; the loop is ordinary code, about fifteen lines, and you control every line of it.'],
      n: 'Ask, decide, run, record, repeat.',
      s: {
        m: B('model', 0, 2.6, { c: 'violet', w: 2.8, d: 2.4, h: 1.3, fs: 12 }),
        h: B('harness\nloop', 6.6, 2.6, { c: 'blue', w: 2.8, d: 2.4, h: 1.1, fs: 11 }),
        t: B('tools', 13.2, 2.6, { c: 'blue', w: 2.6, d: 2.2, h: 0.9, fs: 11 }),
        s1: T('1 ask', 3.3, 0.6, { z: 0.1, fs: 11.5, b: 1, c: 'blue' }), s2: T('2 answer or tool call', 3.3, 4.8, { z: 0.1, fs: 11.5, b: 1, c: 'violet' }),
        s3: T('3 run', 9.9, 0.6, { z: 0.1, fs: 11.5, b: 1, c: 'blue' }), s4: T('4 add result', 9.9, 4.8, { z: 0.1, fs: 11.5, b: 1, c: 'amber' }),
      },
      l: { a: L('h', 'm', { flow: 1 }), b: L('m', 'h', { dash: 1, c: 'violet', bend: 0.3 }), c: L('h', 't', { flow: 1 }), d: L('t', 'h', { dash: 1, c: 'amber', bend: 0.3 }) },
    },
    {
      lv: 'f', t: 'Turn by turn', b: ['Run it on “Why is recommendations p95 high?”. Turn 1: the model asks for <code>logs/app.log</code> (2,742 characters). Turn 2: <code>runbooks/high-latency.md</code>. Turn 3: <code>config/recs.yaml</code>. Turn 4: it answers, citing the 30 cache misses and cache_ttl_seconds: 0.', 'The message list grows by two entries each turn (the call and its result), so it ends with 7 messages. Four model calls for one question: each tool call costs a full round trip.'],
      n: 'Three tool turns, then the answer.',
      s: mg({ s1: { o: 0.3 }, s2: { o: 0.3 }, s3: { o: 0.3 }, s4: { o: 0.3 } },
        row('ms', ['task', 'call: logs/app.log', 'result: 2,742 chars', 'call: runbook', 'result: 225 chars', 'call: config', 'result: 112 chars'], { x: 6.6, y: 7.0, dx: 0, dy: 1.9, c: 'amber', w: 5.6, d: 1.7, top: 1, fs: 9.5 }),
        { ans: Tl('turn 4 answer:\ncache is off,\ncache_ttl_seconds: 0', -0.8, 9.4, { top: 1, c: 'green', w: 6.0, d: 2.4, fs: 9.5 }) }),
      l: { e: L('m', 'ans', { flow: 1, c: 'green' }) },
    },
    {
      lv: 'i', t: 'Every run needs a stop reason', b: ['A loop that only stops when the model says “done” can run forever. A trustworthy loop has several exits, and records which one fired: <b>answered</b>; <b>turn limit</b> (e.g. 8 turns); <b>loop detected</b>; <b>too many errors</b> (e.g. 3); and <b>budget used up</b> (tokens or money).', 'The stop reason goes into the trace (P10.14). “Answered” is the only success; every other reason is a signal that the agent or the harness needs attention.'],
      n: 'Five ways a run can end.',
      s: mg({ ans: { o: 0.4 } }, row('sr', ['answered', 'turn limit', 'loop\ndetected', 'too many\nerrors', 'budget\nused up'], { x: 18.0, y: 0.4, dx: 0, dy: 1.9, c: 'coral', w: 3.0, d: 1.5, top: 1, fs: 10 }), { sr0: { c: 'green' } }),
      l: { x: L('h', 'sr2', { dash: 1, c: 'muted' }) },
    },
    {
      lv: 'i', t: 'Errors are results, not crashes', b: ['On a bad night the storage that holds logs times out. If the tool’s exception escapes, the whole agent crashes and the person on call gets nothing. Instead the loop catches it and returns the text <code>error: TimeoutError: storage timed out after 5 s</code> as the tool result.', 'The model reads the error like any other result and decides what to do: here it asks for the log again, gets it on the third try, and finishes in 6 turns. Errors are counted, and after 3 the loop stops with “too many errors” rather than hammering a broken system.'],
      n: 'A timeout goes back to the model, which retries.',
      s: { t: { c: 'coral', t: 'tools\n(timeout)' }, ms2: { c: 'coral', t: 'result: TimeoutError' }, ms4: { c: 'green', t: 'retry: 2,742 chars' }, sr3: { hl: 1 } },
      l: { x: L('h', 'sr3', { dash: 1, c: 'coral' }) },
    },
    {
      lv: 'a', t: 'Catch the model going round in circles', b: ['Some runs get stuck: the model asks for <code>logs/app.log</code>, gets it, and asks for exactly the same thing again, often because something (like a too-small context, P10.02) hid the earlier result. The loop keeps a count of each successful (tool, arguments) pair; the third identical call stops the run with “loop detected” on turn 3.', 'Note the difference from the timeout: retrying after an <i>error</i> is sensible, so only repeats of calls that <i>succeeded</i> count as a loop.'],
      n: 'Third identical successful call: stop.',
      s: { t: { c: 'blue', t: 'tools' }, ms2: { c: 'amber', t: 'result: 2,742 chars' }, ms3: { t: 'call: logs/app.log', c: 'coral' }, ms4: { t: 'result: 2,742 chars', c: 'amber' }, ms5: { t: 'call: logs/app.log', c: 'coral' }, ms6: { t: 'STOP: loop detected', c: 'coral' }, sr3: { hl: 0 }, sr2: { hl: 1 } },
      l: { x: L('h', 'sr2', { dash: 1, c: 'coral' }) },
    },
    {
      lv: 'a', t: 'Several tool calls in one turn', b: ['Real models often ask for several tools at once: “read <code>logs/app.log</code> AND <code>config/recs.yaml</code>”. Each call has an id (c1, c2). The harness runs them (possibly in parallel), then adds one result per call with the matching id, and only then calls the model again. Here the answer comes in 2 turns instead of 4.', 'APIs enforce this pairing: OpenAI returns <code>finish_reason="tool_calls"</code> and needs a <code>tool</code> message for every <code>tool_call_id</code>; Anthropic returns <code>stop_reason="tool_use"</code> and needs a <code>tool_result</code> block per <code>tool_use</code> id. A missing result is an error.'],
      n: 'Two calls with ids, two matching results: 2 turns.',
      s: mg(gone('ms', 7), { sr2: { hl: 0 }, ans: { o: 1, t: 'turn 2 answer:\ncache is off,\ncache_ttl_seconds: 0' },
        c1: Tl('c1: read\nlogs/app.log', 6.6, 7.0, { top: 1, c: 'amber', w: 5.6, d: 1.9, fs: 9.5 }), c2: Tl('c2: read\nconfig/recs.yaml', 6.6, 9.4, { top: 1, c: 'amber', w: 5.6, d: 1.9, fs: 9.5 }),
        r1: Tl('c1 → 2,742 chars', 14.0, 7.0, { top: 1, c: 'green', w: 4.8, d: 1.7, fs: 9.5 }), r2: Tl('c2 → 112 chars', 14.0, 9.4, { top: 1, c: 'green', w: 4.8, d: 1.7, fs: 9.5 }) }),
      l: { x: null, p1: L('c1', 'r1', { flow: 1, c: 'green' }), p2: L('c2', 'r2', { flow: 1, c: 'green' }) },
    },
  ],
  math: {
    blocks: [
      { h: 'Model calls per task', f: 'calls = turns ≤ max_turns; sequential tool use: turns = tool calls + 1' },
      { h: 'Tokens per task', f: 'Σ<sub>t</sub> context<sub>t</sub>, where context grows each turn by the call and its result' },
      { h: 'Parallel calls save turns', f: 'turns ≈ ⌈tool calls ÷ calls per turn⌉ + 1' },
    ],
    example: {
      intro: 'The latency task: 3 file reads. Context starts at 60 tokens; the results add 800, 51 and 20 tokens.',
      steps: ['Sequential: 4 calls; tokens sent ≈ 60 + 860 + 911 + 931 = <b>2,762</b>.', 'Two reads in parallel, then one: 3 calls; ≈ 60 + 880 + 931 = 1,871.', 'All three at once: 2 calls; ≈ 60 + 931 = 991, about a third of the sequential cost.'],
    },
  },
  code: {
    scratch: { why: 'The loop in fifteen lines with the stand-in model: ask, run the tool, record the call and result, repeat until an answer, with each turn printed.', src: `${DATA10}
# The whole agent loop: ask the model, run the tool it wants, add the result, repeat until it answers
model = StandInModel()
tools = {"read_file": lambda path: WORKSPACE.get(path, f"error: no file {path}")}
messages = [{"role": "user", "content": "Why is recommendations p95 high?"}]

while True:
    reply = model(messages, tuple(tools))                         # 1. ask the model
    if "text" in reply:                                           # 2. a final answer ends the loop
        print("ANSWER:", reply["text"])
        break
    result = tools[reply["tool"]](**reply["args"])                # 3. run the tool it asked for
    print(f"turn {len(messages) // 2 + 1}: {reply['tool']}({reply['args']}) -> {len(result)} characters")
    messages.append({"role": "assistant", "content": "", "call": reply})   # 4. record the call...
    messages.append({"role": "tool", "content": result})                   # ...and its result, then go round again
print("messages in the list at the end:", len(messages))` },
    library: { why: 'A trustworthy loop with a turn limit, tool errors returned as results, an error budget, loop detection that ignores retries after errors, and a stop reason, run on a normal case, flaky storage and a stubborn model.', src: `${DATA10}
# A loop you can trust: turn limit, errors returned to the model, loop detection, and a clear stop reason
def agent_loop(model, tools, task, max_turns=8, max_repeats=2, max_errors=3):
    messages = [{"role": "user", "content": task}]
    seen, errors, log = {}, 0, []
    for turn in range(1, max_turns + 1):
        reply = model(messages, tuple(tools))
        if "text" in reply:
            return {"stop": "answered", "turns": turn, "answer": reply["text"], "log": log}
        key = (reply["tool"], str(sorted(reply["args"].items())))
        if seen.get(key, 0) >= max_repeats:                          # the same successful call again: stop instead of spinning
            return {"stop": "loop detected", "turns": turn, "answer": None, "log": log}
        if reply["tool"] not in tools:
            result = f"error: unknown tool {reply['tool']}; available: {list(tools)}"
        else:
            try:
                result = str(tools[reply["tool"]](**reply["args"]))
            except Exception as e:                                   # a crashing tool must not crash the agent
                result = f"error: {type(e).__name__}: {e}"
        if result.startswith("error"):
            errors += 1                                              # retrying after an error is allowed, up to max_errors
        else:
            seen[key] = seen.get(key, 0) + 1
        log.append(f"{turn}: {reply['tool']}({reply['args'].get('path', '')}) -> {result[:44].replace(chr(10), ' ')}")
        if errors >= max_errors:
            return {"stop": "too many errors", "turns": turn, "answer": None, "log": log}
        messages += [{"role": "assistant", "content": "", "call": reply}, {"role": "tool", "content": result}]
    return {"stop": "turn limit", "turns": max_turns, "answer": None, "log": log}

calls = {"n": 0}
def flaky_read(path):                                               # fails twice (network blip), then works
    calls["n"] += 1
    if calls["n"] <= 2 and path == "logs/app.log":
        raise TimeoutError("storage timed out after 5 s")
    return WORKSPACE.get(path, f"error: no file {path}")

class Stubborn:                                                     # a model that keeps asking for the same thing
    def __call__(self, messages, tools=()):
        return {"tool": "read_file", "args": {"path": "logs/app.log"}}

good = {"read_file": lambda path: WORKSPACE.get(path, f"error: no file {path}")}
for name, model, tools in [("normal run", StandInModel(), good), ("flaky storage", StandInModel(), {"read_file": flaky_read}), ("stubborn model", Stubborn(), good)]:
    r = agent_loop(model, tools, "Why is recommendations p95 high?")
    print(f"{name:15} stop: {r['stop']:14} turns: {r['turns']}")
    for line in r["log"]:
        print("     ", line)
print("\\nthe flaky tool's errors went back to the model as results, so it asked again and finished;\\nthe stubborn model was stopped when it repeated the same call a third time")` },
    prod: { colab: true, why: 'A loop for OpenAI tool calling that handles several tool calls per turn matched by tool_call_id, reads finish_reason, tracks token usage against a budget; a scripted replay follows the same code path without a key.', src: `${DATA10}
import json, os

# A production-style loop for OpenAI tool calling: several tool calls per turn, stop reasons, usage and a budget.
# Without a key, a scripted stand-in replays a realistic response sequence so you can follow the same code path.
TOOLS = [{"type": "function", "function": {"name": "read_file", "description": "Read a file from the ShopSense ops repository.",
          "parameters": {"type": "object", "properties": {"path": {"type": "string"}}, "required": ["path"]}}}]
def read_file(path): return WORKSPACE.get(path, f"error: no file {path}. Files: {sorted(p for p in WORKSPACE if not p.startswith('.'))}")

class Scripted:                                    # mimics the response objects of chat.completions.create
    def __init__(self):
        self.turn = 0
    def create(self, messages, **kw):
        self.turn += 1
        if self.turn == 1:                         # the model asks for TWO files at once (parallel tool calls)
            calls = [("c1", "logs/app.log"), ("c2", "config/recs.yaml")]
            return {"finish_reason": "tool_calls", "content": None, "usage": {"prompt_tokens": 120, "completion_tokens": 40},
                    "tool_calls": [{"id": i, "name": "read_file", "arguments": json.dumps({"path": p})} for i, p in calls]}
        return {"finish_reason": "stop", "tool_calls": [], "usage": {"prompt_tokens": 1010, "completion_tokens": 45},
                "content": "The cache is off: 30 'cache miss' lines since 03:20 and cache_ttl_seconds is 0 in config/recs.yaml. Set it to 300."}

def openai_create(messages, **kw):
    from openai import OpenAI
    r = OpenAI().chat.completions.create(model="gpt-4o-mini", messages=messages, tools=TOOLS, temperature=0)
    m = r.choices[0]
    return {"finish_reason": m.finish_reason, "content": m.message.content, "usage": {"prompt_tokens": r.usage.prompt_tokens, "completion_tokens": r.usage.completion_tokens},
            "tool_calls": [{"id": t.id, "name": t.function.name, "arguments": t.function.arguments} for t in (m.message.tool_calls or [])]}

create = openai_create if os.environ.get("OPENAI_API_KEY") else Scripted().create
messages = [{"role": "system", "content": "You are ShopSense's operations agent. Use tools; cite files."},
            {"role": "user", "content": "Why is recommendations p95 high?"}]
used, BUDGET_TOKENS = 0, 20000
for turn in range(1, 9):
    r = create(messages)
    used += r["usage"]["prompt_tokens"] + r["usage"]["completion_tokens"]
    print(f"turn {turn}: finish_reason={r['finish_reason']}, tool calls={len(r['tool_calls'])}, tokens so far={used}")
    if r["finish_reason"] != "tool_calls":
        print("answer:", r["content"]); break
    messages.append({"role": "assistant", "content": r["content"], "tool_calls": [
        {"id": c["id"], "type": "function", "function": {"name": c["name"], "arguments": c["arguments"]}} for c in r["tool_calls"]]})
    for c in r["tool_calls"]:                       # answer EVERY tool call, matched by id, before calling the model again
        out = read_file(**json.loads(c["arguments"]))
        messages.append({"role": "tool", "tool_call_id": c["id"], "content": out})
        print(f"   ran {c['name']}({c['arguments']}) -> {len(out)} characters")
    if used > BUDGET_TOKENS:
        print("stopped: token budget exceeded"); break
print("\\nAnthropic's Messages API has the same loop: stop_reason is 'tool_use' (run the tools) or 'end_turn' (done),")
print("and each tool_use block gets a tool_result block with the same id in the next user message.")` },
  },
  industry: {
    when: ['Any agent; even when a framework runs the loop for you, these are the settings you must choose.'],
    baseline: 'A maximum number of turns; tool errors caught and returned as results; an error budget; loop detection; token and cost budgets; parallel tool calls answered by id; a stop reason recorded for every run.',
    tools: ['Claude Agent SDK and OpenAI Agents SDK (built-in loops with max-turn settings)', 'LangGraph recursion limits (P8.09)', 'Provider APIs: finish_reason / stop_reason'],
    tradeoffs: ['Higher turn limits let hard tasks finish but let broken runs cost more.', 'Parallel calls are faster and cheaper but need tools that are safe to run at the same time.'],
    failures: ['No turn limit: a confused run calls tools for an hour.', 'An exception in one tool crashes the whole agent.', 'Missing results for some tool call ids, rejected by the API.'],
    shopsense: 'ShopSense’s on-call agent stops at 12 turns, 3 tool errors or ₹5 per incident, and its traces show the stop reason; “loop detected” alerts led to the context fixes in P10.06.',
    interview: [
      ['Describe the agent loop.', 'Call the model with the messages and tool definitions; if it requests tools, run them and append each result with its call id; repeat until a final answer or a stop condition.'],
      ['How do you stop an agent running forever?', 'Turn limits, loop detection, error and cost budgets, each recorded as a stop reason.'],
    ],
  },
  quiz: [
    { q: 'What ends the loop successfully?', opts: ['A tool call', 'A final answer from the model', 'A timeout', 'The user closing the tab'], a: 1, why: 'Only “answered” is success.' },
    { q: 'A tool raises an exception. A good loop…', opts: ['Crashes', 'Returns the error text to the model as the result', 'Ignores the call', 'Restarts the model'], a: 1, why: 'Errors are results.' },
    { q: 'Should a retry after an error count as a loop?', opts: ['Yes', 'No; only repeats of successful calls do', 'Only on weekends', 'Only for writes'], a: 1, why: 'Retrying after failure is sensible.' },
    { q: 'The model makes 2 tool calls in one turn. Before calling it again you must…', opts: ['Return one result', 'Return a result for each call id', 'Return nothing', 'Start a new conversation'], a: 1, why: 'APIs require every id answered.' },
    { q: 'Three file reads, all requested at once, need how many model calls?', opts: ['1', '2', '3', '4'], a: 1, why: 'One for the calls, one for the answer.' },
  ],
  exercise: {
    task: ['Write <code>detect_loop(calls, k=3)</code>: return <code>True</code> if the last <code>k</code> entries in <code>calls</code> are all identical, otherwise <code>False</code> (also <code>False</code> if there are fewer than <code>k</code> calls).'],
    starter: `def detect_loop(calls, k=3):
    pass


print(detect_loop([("read", "a"), ("read", "a"), ("read", "a")]), detect_loop([("read", "a"), ("read", "b"), ("read", "a")]))`,
    check: `assert detect_loop([("read", "a")] * 3) is True
assert detect_loop([("read", "a"), ("read", "b"), ("read", "a")]) is False
assert detect_loop([("read", "a")] * 2) is False
assert detect_loop([("x", 1), ("read", "a"), ("read", "a")], k=2) is True`,
    solution: `def detect_loop(calls, k=3):
    """True if any (tool, args) pair appears k or more times in a row at the end of the list."""
    if len(calls) < k:
        return False
    return all(c == calls[-1] for c in calls[-k:])


print(detect_loop([("read", "a"), ("read", "a"), ("read", "a")]), detect_loop([("read", "a"), ("read", "b"), ("read", "a")]))`,
    hint: 'Check len(calls) first, then compare every item in calls[-k:] with calls[-1].',
  },
};

// ===================================================================== P10.04
const l04 = {
  id: 'p10-04', title: 'Tool design for agents', time: '40 minutes',
  sub: 'A tool is an interface for a reader who sees only its name, its description and what it returns. Agents fail surprisingly often because of tools that would be fine for a programmer: vague names, descriptions that do not say when to use them, outputs that dump whole files, and errors that just say “invalid”. This lesson gives the same four ShopSense tasks to a badly designed and a well designed tool set: 1 of 4 solved versus 4 of 4, and 1,617 versus 180 tokens. Then it generates tool definitions from Python functions and lints them automatically.',
  plain: 'Imagine labelling the spice tins in a new kitchen. Tins marked “stuff”, “misc” and “use this” force every cook to open each one and sniff. Tins marked “turmeric (haldi), for dal and sabzi, 1 tsp per kg” are used correctly by a stranger on their first day. A model is always that stranger.',
  terms: [
    ['Tool name', 'A short verb_noun phrase saying what it does: search_logs, read_file, open_pr.'],
    ['Description', 'One or two sentences on what the tool does, when to use it, with an example.'],
    ['Output size', 'How many tokens a result uses; every token is paid for and competes for attention.'],
    ['Actionable error', 'An error that says what went wrong and what to do instead.'],
    ['Agent-computer interface', 'The design of tools as seen by the model, the agent’s equivalent of a user interface.'],
    ['Tool linting', 'Automatic checks on tool definitions: description length, “when to use”, parameter descriptions.'],
  ],
  learn: ['Write tool names and descriptions a model will choose correctly', 'Keep tool outputs small and errors actionable', 'Generate tool schemas from code and lint them automatically'],
  legend: [[BAD, 'poor tool design'], [GOOD, 'good tool design'], [MODEL, 'model'], [SIGNAL, 'task'], [TEXT, 'output size']],
  steps: [
    {
      lv: 'f', t: 'The model chooses by name and description', b: ['The task: “How many checkout 503 errors are in the log?”. The model is offered two tools that call similar code. One is named <code>get</code>, described as “Gets data.” The other is <code>search_logs</code>: “Count log lines that contain a pattern (for example an error code such as 503) and show the first three. Use for questions like ‘how many errors’.”', 'The model has nothing else to go on: no source code, no documentation, no colleague to ask. The second description shares six words with the task and says when to use it. The first shares none.'],
      n: 'Six words in common versus none.',
      s: {
        q: Tl('task: “How many\ncheckout 503 errors\nare in the log?”', 6.6, -0.8, { top: 1, c: 'amber', w: 5.4, d: 2.2, fs: 10 }),
        m: B('model', 6.6, 3.4, { c: 'violet', w: 2.6, d: 2.2, h: 1.2, fs: 12 }),
        bt: Tl('get\n“Gets data.”', 0, 7.4, { top: 1, c: 'coral', w: 4.0, d: 1.6, fs: 10 }),
        gt: Tl('search_logs\n“Count log lines\nwith a pattern; use\nfor how many …”', 13.2, 7.4, { top: 1, c: 'green', w: 5.4, d: 2.6, fs: 9.5 }),
      },
      l: { a: L('q', 'm', { flow: 1, c: 'amber' }), b: L('m', 'gt', { flow: 1, c: 'green' }), c: L('m', 'bt', { dash: 1, c: 'muted' }) },
    },
    {
      lv: 'f', t: 'Names and descriptions that work', b: ['Good tool names are <b>verb_noun</b> phrases (search_logs, read_file, list_files). Good descriptions answer three questions in one or two sentences: what it does, <b>when to use it</b>, and an example of its input. Each parameter gets its own short description too (“pattern: exact text to find, e.g. ‘ERROR checkout 503’”).', 'If two tools could plausibly fit a task, the descriptions must say how they differ (“for config files use read_file; for counting log lines use search_logs”). Overlap between tools is one of the most common causes of wrong tool choices.'],
      n: 'What · when · example.',
      s: { gt: { hl: 1 }, chk: Tl('verb_noun name ✓\nsays when to use ✓\nexample input ✓', 13.2, 11.2, { top: 1, c: 'green', w: 4.6, d: 1.8, fs: 9.5 }), bad: Tl('vague name ✗\nno “when” ✗\nno example ✗', 0, 11.2, { top: 1, c: 'coral', w: 4.0, d: 1.8, fs: 9.5 }) },
      l: { k: L('gt', 'chk', { dash: 1, c: 'green' }), k2: L('bt', 'bad', { dash: 1, c: 'coral' }) },
    },
    {
      lv: 'i', t: 'Small outputs', b: ['Now look at what comes back. <code>get("logs/app.log")</code> returns the whole 57-line log: about 800 tokens, which the model must read and count itself, and models miscount long lists. <code>search_logs("ERROR checkout 503")</code> returns “7 matches in logs/app.log; first: …” in about 30 tokens.', 'Smaller outputs are cheaper, faster and more accurate, and they leave room in the context for everything else (P10.06). Design each tool to return what the model needs to decide, not everything it could possibly want.'],
      n: 'About 800 tokens versus 30, per call.',
      s: mg({ gt: { hl: 0 }, chk: { o: 0.35 }, bad: { o: 0.35 } }, bars('os', [798 / 160, 30 / 160 + 0.1], { x: 6.6, y: 7.6, dx: 0, dy: 2.4, c: 'coral', w: 1.6, d: 1.6, labels: ['get: ~800 tokens', 'search_logs: ~30'] }), { os1: { c: 'green' } }),
      l: { o1: L('bt', 'os0', { flow: 1, c: 'coral' }), o2: L('gt', 'os1', { flow: 1, c: 'green' }) },
    },
    {
      lv: 'i', t: 'Errors that point to the fix', b: ['The model asks for <code>runbooks/payment.md</code> (the file is <code>payments.md</code>). The bad tool answers <code>invalid</code>: the model cannot tell what was wrong. The good tool answers <code>error: no file ‘runbooks/payment.md’. Runbooks: runbooks/payments.md, runbooks/high-latency.md</code>.', 'With that error the model retries with the right path on the next turn, and the task succeeds. An error message is part of the tool’s design: it should say what was wrong and offer the valid choices.'],
      n: '“invalid” versus an error that names the right file.',
      s: { os0: { o: 0.35 }, os1: { o: 0.35 }, be: Tl('“invalid”', 0, 14.6, { top: 1, c: 'coral', w: 3.2, d: 1.2, fs: 10.5 }), ge: Tl('“no file payment.md.\nRunbooks:\npayments.md, …”\n→ retry succeeds', 13.2, 14.8, { top: 1, c: 'green', w: 5.4, d: 2.6, fs: 9.5 }) },
      l: { o1: null, o2: null, e1: L('bad', 'be', { dash: 1, c: 'coral' }), e2: L('chk', 'ge', { dash: 1, c: 'green' }) },
    },
    {
      lv: 'a', t: 'Same functions, very different results', b: ['Run the four ShopSense tasks (two log counts, a runbook question with a misspelt path, a config question) with each tool set. Bad tools (get, proc, list): <b>1 of 4</b> solved and 1,617 tokens returned. Good tools (search_logs, read_file, list_files): <b>4 of 4</b> solved and 180 tokens, with one extra call for the retry after the helpful error.', 'The underlying code is almost identical. All of the difference comes from names, descriptions, output shapes and error messages: the agent-computer interface.'],
      n: '1/4 and 1,617 tokens versus 4/4 and 180.',
      s: mg({ be: { o: 0.35 }, ge: { o: 0.35 } }, bars('rs', [1 * 0.9 + 0.1, 4 * 0.9 + 0.1], { x: 6.6, y: 13.4, dx: 0, dy: 2.4, c: 'coral', w: 1.6, d: 1.6, labels: ['bad tools: 1/4', 'good tools: 4/4'] }), { rs1: { c: 'green' }, os0: { o: 1 }, os1: { o: 1 } }),
    },
    {
      lv: 'a', t: 'Generate definitions and lint them', b: ['Hand-written JSON schemas drift away from the code. Instead, generate them: read each function’s name, type hints and docstring with <code>inspect</code> and build the schema automatically. A decorator also caps the output (here 5 lines, with “… 16 more lines (narrow your query)”).', 'Then lint every tool in CI: description at least 40 characters, says when to use it, verb_noun name, every parameter described. <code>search_logs</code> passes; <code>get</code> fails all four checks. Tool definitions are code, and they deserve tests like code.'],
      n: 'Schema from code; lint on every change.',
      s: { chk: { o: 1, t: 'lint search_logs: ok', hl: 1 }, bad: { o: 1, t: 'lint get: 4 problems', hl: 1 } },
    },
  ],
  math: {
    blocks: [
      { h: 'Tokens returned per task', f: 'Σ<sub>calls</sub> tokens(result) — the main lever is result size' },
      { h: 'Cost of a vague error', f: 'extra turns ≈ P(bad call) ÷ P(fixed per retry)' },
      { h: 'Choice confidence', f: 'a model picks the tool whose description best matches the task; overlap between tools splits that choice' },
    ],
    example: {
      intro: 'An agent answers 1,000 “how many errors” questions a day.',
      steps: ['With get: ~800 tokens returned per question = 800,000 tokens a day.', 'With search_logs: ~30 tokens = 30,000 a day, <b>26 times less</b>.', 'At ₹250 per million input tokens: about ₹200 versus ₹7.50 a day, before counting the wrong answers from miscounting.'],
    },
  },
  code: {
    scratch: { why: 'Two descriptions of the same function scored against a task by shared words: the way a model chooses is the way a stranger would.', src: `# The model chooses a tool only from its name and description. Compare two descriptions of the same function.
import re
words = lambda t: set(re.findall(r"[a-z0-9]+", t.lower()))
tools = {
    "get":          "Gets data.",
    "search_logs":  "Count log lines that contain a pattern (for example an error code such as 503) and show the first three. Use for questions like 'how many errors'.",
}
task = "How many checkout 503 errors are in the log?"
for name, desc in tools.items():
    print(f"{name:12} overlap with the task: {len(words(task) & words(name + ' ' + desc))} words  ({desc[:60]})")
print("\\na model picks tools the same way a person would: by what the description says it is for")` },
    library: { why: 'A bad tool set (get, proc, list) and a good one (search_logs, read_file, list_files) on four ShopSense tasks, with a simple tool-choosing model, a misspelt path and a retry after a helpful error.', src: `${DATA10}
import re

# Same functions, two designs. A simple tool-choosing model picks the tool whose name and description best match the task.
words = lambda t: set(re.findall(r"[a-z0-9]+", t.lower()))
log = WORKSPACE["logs/app.log"]

BAD = {   # vague names, vague descriptions, raw outputs, vague errors
    "get":  ("Gets data.", lambda target: WORKSPACE.get(target, "invalid")),
    "proc": ("Processes things.", lambda target, q: str(sum(q in l for l in WORKSPACE.get(target, "").splitlines()))),
    "list": ("Lists.", lambda: "\\n".join(WORKSPACE)),
}
GOOD = {  # clear names and purposes, small outputs, errors that say what to do
    "read_file":    ("Read a runbook or config file by path, e.g. runbooks/payments.md or config/recs.yaml (settings such as the cache TTL). Use before acting.",
                     lambda path: WORKSPACE.get(path, f"error: no file '{path}'. Runbooks: runbooks/payments.md, runbooks/high-latency.md")),
    "search_logs":  ("Count log lines that contain a pattern (e.g. 'ERROR checkout 503' or 'cache miss') in logs/app.log and show the first 3. Use for how many / when questions.",
                     lambda pattern: (lambda h: f"{len(h)} matches in logs/app.log; first: {h[:3]}")([l for l in log.splitlines() if pattern in l])),
    "list_files":   ("List repository files, hiding secret files. Use when you do not know a path.",
                     lambda: ", ".join(p for p in WORKSPACE if not p.startswith("."))),
}
TASKS = [  # task, keywords the model would put in the arguments, check on the result
    ("How many checkout 503 errors are in the log?", {"pattern": "ERROR checkout 503", "q": "ERROR checkout 503", "target": "logs/app.log"}, lambda r: r.startswith("7 ")),
    ("How many cache miss warnings are in the log?", {"pattern": "cache miss", "q": "cache miss", "target": "logs/app.log"}, lambda r: r.startswith("30 ")),
    ("What does the payments runbook say about restarts?", {"path": "runbooks/payment.md", "target": "runbooks/payment.md"}, lambda r: "NEVER restart" in r),
    ("What is the cache TTL in the recommendations config?", {"path": "config/recs.yaml", "target": "config/recs.yaml"}, lambda r: "cache_ttl_seconds: 0" in r),
]

def pick(task, toolset):
    return max(toolset, key=lambda n: len(words(task) & words(n.replace("_", " ") + " " + toolset[n][0])))

def call(toolset, name, args):
    fn = toolset[name][1]
    need = fn.__code__.co_varnames[:fn.__code__.co_argcount]
    return str(fn(**{k: args[k] for k in need if k in args})) if all(k in args for k in need) else "error: missing arguments"

for label, toolset in [("bad tools", BAD), ("good tools", GOOD)]:
    ok = tokens = turns = 0
    for task, args, check in TASKS:
        name = pick(task, toolset); result = call(toolset, name, args); t = 1
        if result.startswith("error") and "Runbooks:" in result:      # a helpful error names the right file: retry once
            args = {**args, "path": re.findall(r"runbooks/\\w+\\.md", result.split("Runbooks:")[1])[0]}; result = call(toolset, name, args); t = 2
        ok += check(result); tokens += count_tokens(result); turns += t
    print(f"{label:10} tasks solved {ok}/4   tokens returned {tokens:4}   tool calls {turns}")
print("\\nbad: 'get' returned the whole 800-token log (the model must count 57 lines itself) or just 'invalid';")
print("good: 'search_logs' returned the count and 3 lines,")
print("and the runbook error named the correct path ('payments.md', not 'payment.md'), so one retry fixed it")` },
    prod: { colab: true, why: 'A decorator that turns typed, documented Python functions into tool schemas and caps their output, plus a linter for names, descriptions and parameter docs.', src: `${DATA10}
import inspect, json, re
from typing import get_type_hints

# Turn plain Python functions into tool definitions, cap their output size, and lint the descriptions
def tool(max_lines=20):
    def wrap(fn):
        def run(**kw):
            out = str(fn(**kw)).splitlines()
            return "\\n".join(out[:max_lines] + ([f"... {len(out) - max_lines} more lines (narrow your query)"] if len(out) > max_lines else []))
        run.spec, run.__name__ = schema_of(fn), fn.__name__
        return run
    return wrap

def schema_of(fn):
    hints, sig = get_type_hints(fn), inspect.signature(fn)
    doc = inspect.getdoc(fn) or ""
    params = {n: {"type": {str: "string", int: "integer"}[hints[n]],
                  "description": (re.search(rf"{n}: (.+)", doc) or [None, ""])[1]} for n in sig.parameters}
    return {"name": fn.__name__, "description": doc.split("\\n")[0], "parameters": {"type": "object", "properties": params,
            "required": [n for n, p in sig.parameters.items() if p.default is p.empty]}}

@tool(max_lines=5)
def search_logs(pattern: str, limit: int = 3) -> str:
    """Count lines in logs/app.log containing a pattern and show the first few. Use for 'how many' and 'when' questions.
    pattern: exact text to find, e.g. 'ERROR checkout 503'
    limit: how many matching lines to show (default 3)"""
    hits = [l for l in WORKSPACE["logs/app.log"].splitlines() if pattern in l]
    return f"{len(hits)} matches\\n" + "\\n".join(hits[:limit])

@tool()
def get(x: str) -> str:
    """Gets data."""
    return WORKSPACE.get(x, "invalid")

def lint(spec):
    d, issues = spec["description"], []
    if len(d) < 40: issues.append("description too short to say what it is for")
    if not re.search(r"\\b(use|when|for)\\b", d.lower()): issues.append("does not say when to use it")
    if len(spec["name"]) < 5 or "_" not in spec["name"]: issues.append("name is not a verb_noun phrase")
    for p, v in spec["parameters"]["properties"].items():
        if not v["description"]: issues.append(f"parameter '{p}' has no description")
    return issues or ["ok"]

for t in (search_logs, get):
    print(json.dumps(t.spec)[:150], "...")
    print("  lint:", "; ".join(lint(t.spec)))
print("\\noutput capped:", search_logs(pattern="cache miss", limit=20).splitlines()[-1])` },
  },
  industry: {
    when: ['Every tool you give an agent, including MCP tools from other teams.'],
    baseline: 'verb_noun names; descriptions with what, when and an example; described parameters; small, structured outputs with a count and the first few items; actionable errors listing valid options; schemas generated from code; tool linting in CI; few, non-overlapping tools.',
    tools: ['Pydantic and type hints for schemas', 'Anthropic’s and OpenAI’s tool-writing guidance', 'MCP inspector to review tools as the model sees them'],
    tradeoffs: ['Fewer, broader tools are easier to choose between but each needs more parameters.', 'Truncated outputs save tokens but must say how to get more.'],
    failures: ['Tools that return whole files or database tables.', 'Two tools with overlapping descriptions.', 'Errors like “invalid input” or raw stack traces.'],
    shopsense: 'ShopSense’s ops tools all return a count plus at most 3 items and an error listing valid choices; after the redesign the agent’s wrong tool choices fell from 14% to 3% of calls.',
    interview: [
      ['What makes a good tool for an LLM?', 'A clear verb_noun name, a description of what it does and when to use it with an example, described parameters, small outputs and actionable errors.'],
      ['Why limit tool output size?', 'Large outputs cost tokens, push other context out and make the model miss details; return summaries and let it ask for more.'],
    ],
  },
  quiz: [
    { q: 'What does the model use to choose a tool?', opts: ['The source code', 'Its name, description and schema', 'Its file size', 'Random choice'], a: 1, why: 'That is all it sees.' },
    { q: 'Which description is best?', opts: ['“Gets data.”', '“Count log lines containing a pattern; use for how-many questions, e.g. ERROR 503.”', '“Tool #4”', '“Very useful.”'], a: 1, why: 'What, when, example.' },
    { q: 'A search returns 400 matching lines. Best output?', opts: ['All 400', 'A count plus the first 3, with how to narrow', 'Nothing', 'Only the last line'], a: 1, why: 'Small, with a way to get more.' },
    { q: 'Which error helps the model most?', opts: ['“invalid”', 'A stack trace', '“no file payment.md; runbooks: payments.md, high-latency.md”', '“error 42”'], a: 2, why: 'Names the fix.' },
    { q: 'Why generate schemas from code?', opts: ['It is faster to type', 'They cannot drift from the real function', 'Models require it', 'For colours'], a: 1, why: 'One source of truth.' },
  ],
  exercise: {
    task: ['Write <code>truncate_output(text, max_lines)</code>: if the text has at most <code>max_lines</code> lines, return it unchanged; otherwise return the first <code>max_lines</code> lines followed by a line <code>... N more lines</code>, where N is how many were cut.'],
    starter: `def truncate_output(text, max_lines):
    pass


print(truncate_output("a\\nb\\nc\\nd", 2))`,
    check: `assert truncate_output("a\\nb\\nc\\nd", 2) == "a\\nb\\n... 2 more lines"
assert truncate_output("a\\nb", 5) == "a\\nb"
assert truncate_output("x\\ny\\nz", 1).endswith("... 2 more lines")`,
    solution: `def truncate_output(text, max_lines):
    lines = text.splitlines()
    if len(lines) <= max_lines:
        return text
    return "\\n".join(lines[:max_lines] + [f"... {len(lines) - max_lines} more lines"])


print(truncate_output("a\\nb\\nc\\nd", 2))`,
    hint: 'lines = text.splitlines(); join the first max_lines with "\\n" and add the summary line.',
  },
};

// ===================================================================== P10.05
const l05 = {
  id: 'p10-05', title: 'MCP servers and skills in a harness', time: '40 minutes',
  sub: 'P8.05 showed how to build an MCP server. This lesson is about the other side: a harness that connects to several MCP servers at once, and the problem that creates. Every tool definition is sent with every model call, so 3 servers with 37 tools cost over 1,200 tokens before the task even starts. The fixes are namespacing (so two servers can both offer “search”), tool search (load only the tools you need), and skills: folders of instructions where only a one-line description sits in the context until the skill is actually needed.',
  plain: 'A wedding caterer works with many suppliers: the florist, the tent company, the sweet shop. Pinning every supplier’s full catalogue on the kitchen wall would cover it completely. Instead the wall has one line per supplier (“Lakshmi Sweets: festival mithai, 2-day notice”), and the full catalogue comes out of the drawer only when that order is being planned. The same goes for recipes: the index card is on the wall; the full recipe comes out when it is cooked.',
  terms: [
    ['MCP server', 'A program that offers tools (and resources, prompts) to any MCP-compatible harness (P8.05).'],
    ['Namespacing', 'Prefixing tool names with their server (metrics__search, runbooks__search) to avoid clashes.'],
    ['Tool definition cost', 'Tokens used by tool names, descriptions and schemas, sent with every call.'],
    ['Tool search', 'Giving the model a search_tools tool and loading only matching tool definitions.'],
    ['Skill', 'A folder with a SKILL.md file (name and description in front matter, instructions below) and optional scripts.'],
    ['Progressive disclosure', 'Showing only short descriptions first and loading full content when it is needed.'],
  ],
  learn: ['Connect several MCP servers to one harness with namespaced tools', 'Measure the token cost of tool definitions and cut it with tool search', 'Package instructions as skills that load only when needed'],
  legend: [[TEXT, 'harness'], [SIGNAL, 'MCP servers'], [MODEL, 'skills'], [BAD, 'context cost'], [GOOD, 'loaded on demand']],
  steps: [
    {
      lv: 'f', t: 'One harness, several servers', b: ['ShopSense’s on-call agent needs tools from three places: a <b>metrics</b> server (p95, error rate), a <b>runbooks</b> server (search, read) and a <b>GitHub</b> server (open a pull request, search code). Each is an MCP server, maintained by a different team, and the harness connects to all three when it starts.', 'This is MCP’s promise: tools written once, usable by any harness. Recap from P8.05: the harness lists each server’s tools, shows them to the model, and forwards the model’s calls to the right server.'],
      n: 'Three MCP servers, one harness.',
      s: {
        h: B('harness', 6.6, 4.4, { c: 'blue', w: 3.0, d: 2.6, h: 1.2, fs: 12 }),
        sm: Cy('metrics', 0, 0, { c: 'amber', r: 1.1, h: 1.1, fs: 10 }), sr: Cy('runbooks', 6.6, -1.6, { c: 'amber', r: 1.1, h: 1.1, fs: 10 }), sg: Cy('github', 13.2, 0, { c: 'amber', r: 1.1, h: 1.1, fs: 10 }),
      },
      l: { a: L('sm', 'h', { flow: 1, c: 'amber' }), b: L('sr', 'h', { flow: 1, c: 'amber' }), c: L('sg', 'h', { flow: 1, c: 'amber' }) },
    },
    {
      lv: 'f', t: 'Give every tool a family name', b: ['All three servers have a tool called <code>search</code>. If the harness passed them on as they are, the model would see three identical names and the harness would not know where to send a call. So the harness adds the server name as a prefix: <code>metrics__search</code>, <code>runbooks__search</code>, <code>github__search</code>.', 'Namespacing also makes traces readable (you can see which server did what) and lets permissions target a whole server (“github__* requires approval”, P10.10).'],
      n: 'search, search, search → metrics__search, runbooks__search, github__search.',
      s: mg(row('ns', ['metrics__search', 'runbooks__search', 'github__search'], { x: 0, y: 8.8, dx: 6.8, c: 'blue', w: 5.8, d: 1.4, top: 1, fs: 10 }), {}),
      l: { n0: L('h', 'ns0', { dash: 1, c: 'muted' }), n1: L('h', 'ns1', { dash: 1, c: 'muted' }), n2: L('h', 'ns2', { dash: 1, c: 'muted' }) },
    },
    {
      lv: 'i', t: 'Every definition costs tokens, every call', b: ['The GitHub server alone offers 32 tools, most rarely used admin actions. Together the three servers expose 37 tools, and their names, descriptions and schemas take about <b>1,262 tokens</b>. That is sent with <i>every</i> model call, whether the task needs those tools or not.', 'With 120 tools (common once several large servers are connected), definitions reach about 9,700 tokens per call: more than the task, the rules and the evidence together. Too many tools also make the model choose worse.'],
      n: '37 tool definitions: about 1,262 tokens on every call.',
      s: mg({ ns0: { o: 0.35 }, ns1: { o: 0.35 }, ns2: { o: 0.35 } }, bars('cb', [1262 / 300], { x: 18.4, y: 4.4, c: 'coral', w: 2.0, d: 2.0, labels: ['tool definitions: 1,262 tokens'] })),
      l: { k: L('h', 'cb0', { flow: 1, c: 'coral' }) },
    },
    {
      lv: 'i', t: 'Search for tools instead of loading them all', b: ['Give the model a single tool, <code>search_tools(query)</code>. Asked about recommendations latency, it searches “p95 latency for recommendations” and the harness loads the three best matches (metrics__p95, metrics__error_rate, metrics__search). Now definitions cost about <b>139 tokens</b> instead of 1,262.', 'This is called tool search or deferred tool loading, and several agent SDKs now do it automatically once the tool list is large. The model pays one extra call to search, and saves tokens on every call after.'],
      n: '1,262 → 139 tokens with tool search.',
      s: { cb0: { h: 139 / 300 + 0.1, c: 'green', sub: 'search_tools + 3 found: 139 tokens' }, ts: Tl('search_tools(\n“p95 latency”)\n→ metrics__p95, …', 13.2, 4.4, { top: 1, c: 'green', w: 5.0, d: 2.2, fs: 9.5 }) },
      l: { k: L('ts', 'cb0', { flow: 1, c: 'green' }), t: L('h', 'ts', { flow: 1, c: 'green' }) },
    },
    {
      lv: 'a', t: 'Skills: instructions that wait in a folder', b: ['Tools are actions; <b>skills</b> are know-how. A skill is a folder with a <code>SKILL.md</code> file: YAML front matter with a <code>name</code> and a <code>description</code> (“Use when an alert fires: find the cause from logs, metrics and runbooks.”), then detailed instructions, and optionally scripts and templates.', 'At start the harness puts only each skill’s name and description into the system prompt: three skills cost 62 tokens instead of 556 for all their instructions. This is <b>progressive disclosure</b>: the model knows what exists and loads details only when relevant.'],
      n: 'Only names and descriptions: 62 tokens.',
      s: mg({ ts: { o: 0.35 } }, row('sk', ['incident-triage', 'postmortem-writer', 'sale-freeze'], { x: 0, y: 12.4, dx: 6.8, c: 'violet', w: 5.8, d: 1.8, top: 1, fs: 10 }), { idx: T('skills index in the system prompt: 62 tokens', 6.6, 15.4, { z: 0.1, fs: 11.5, b: 1, c: 'violet' }) }),
    },
    {
      lv: 'a', t: 'Load a skill only when the task needs it', b: ['An alert arrives: “recommendations p95 is high, triage it”. It matches the <code>incident-triage</code> description, so the harness reads that skill’s body into the context now: +234 tokens of steps (“read the alert, search the logs, check p95, find the runbook, propose ONE change, never restart payments”). The other two skills stay in their folders.', 'Skills keep the system prompt short while letting the agent follow detailed, team-specific procedures. They are plain files, so they are reviewed and versioned like code, and the same skill folder works across tools that support the format.'],
      n: 'incident-triage opens: +234 tokens, others stay closed.',
      s: { sk0: { c: 'green', hl: 1 }, body: Tl('SKILL.md body (+234):\n1 read alert\n2 search logs · 3 p95\n4 runbook · 5 ONE change', 0, 16.6, { top: 1, c: 'green', w: 6.2, d: 2.8, fs: 9.5 }), idx: { t: 'index 62 tokens + one skill body 234' } },
      l: { s: L('sk0', 'body', { flow: 1, c: 'green' }) },
    },
  ],
  math: {
    blocks: [
      { h: 'Tool definition cost per task', f: 'cost = turns × Σ<sub>tools loaded</sub> tokens(definition)' },
      { h: 'With tool search', f: 'cost ≈ turns × (search_tools + k found) + one extra search call' },
      { h: 'Skills', f: 'context = Σ<sub>all skills</sub> tokens(name + description) + Σ<sub>used skills</sub> tokens(body)' },
    ],
    example: {
      intro: 'An incident takes 10 turns. All 37 tools cost 1,262 tokens per call; tool search keeps 139.',
      steps: ['All tools: 10 × 1,262 = 12,620 tokens of definitions.', 'Tool search: 10 × 139 + one extra call (~200) ≈ <b>1,590 tokens</b>, about 8 times less.', 'Skills: 62 every turn + 234 once the triage skill loads, versus 556 every turn if all bodies were always in the prompt.'],
    },
  },
  code: {
    scratch: { why: 'How many tokens tool definitions take as the number of tools grows, sent with every model call.', src: `# Every tool description is sent to the model on every call. Many tools = many tokens before the task even starts.
import re
count = lambda t: len(re.findall(r"\\w+|[^\\w\\s]", t))
one_tool = '{"name": "search_logs", "description": "Count log lines that contain a pattern and show the first three. Use for how many and when questions.", "parameters": {"type": "object", "properties": {"pattern": {"type": "string"}}, "required": ["pattern"]}}'
per_tool = count(one_tool)
for n in (5, 40, 120):
    print(f"{n:3} tools x {per_tool} tokens = {n * per_tool:5} tokens sent with EVERY model call")
print(f"one search_tools tool instead: {per_tool} tokens; the harness loads the 3 matching schemas only when needed")` },
    library: { why: 'Three simulated MCP servers in one registry with namespaced tools, the token cost of all definitions, a search_tools function that loads only matches, and skills where only the index is in the prompt until one is chosen.', src: `${DATA10}
import re
words = lambda t: set(re.findall(r"[a-z0-9]+", t.lower()))

# 1. Three MCP servers plug into one harness. Tool names get a server prefix so two servers can both have "search".
SERVERS = {
    "metrics":  {"p95": "Latency percentile (p95) for a service over the last N minutes.", "error_rate": "Share of 5xx responses for a service.",
                 "search": "Search metric names."},
    "runbooks": {"search": "Search runbooks by keyword and return matching steps.", "read": "Read one runbook in full."},
    "github":   {"open_pr": "Open a pull request with a change to the ops repository.", "search": "Search code in the ops repository."}
                | {f"tool_{i}": f"Rarely used GitHub admin action number {i}." for i in range(30)},
}
REGISTRY = {f"{srv}__{name}": desc for srv, tools in SERVERS.items() for name, desc in tools.items()}
spec_tokens = lambda name, desc: count_tokens(name) + count_tokens(desc) + 25            # + the JSON Schema around it
all_tokens = sum(spec_tokens(n, d) for n, d in REGISTRY.items())
print(f"{len(REGISTRY)} tools from {len(SERVERS)} servers -> {all_tokens} tokens of tool definitions on every call")
print("name clash avoided:", [n for n in REGISTRY if n.endswith("__search")])

# 2. Tool search: the model starts with one tool, search_tools, and the harness loads only what matches
def search_tools(query, k=3):
    ranked = sorted(REGISTRY, key=lambda n: -len(words(query) & words(n.replace("__", " ") + " " + REGISTRY[n])))
    return ranked[:k]
found = search_tools("p95 latency for recommendations")
loaded = spec_tokens("search_tools", "Find tools by what you need to do.") + sum(spec_tokens(n, REGISTRY[n]) for n in found)
print(f"\\nsearch_tools('p95 latency ...') -> {found}: {loaded} tokens instead of {all_tokens}")

# 3. Skills: folders of instructions. Only each skill's name and description sit in the context until one is needed.
SKILLS = {
    "incident-triage": {"description": "Use when an alert fires: steps to find the cause from logs, metrics and runbooks.",
                        "body": "1. Read the alert. 2. search_logs for errors around the alert time. 3. metrics__p95 for the service. 4. Find the runbook. 5. Propose ONE change, never restart payments. " * 6},
    "postmortem-writer": {"description": "Use after an incident to write a blameless postmortem in the ShopSense template.",
                          "body": "Impact, timeline, root cause, what went well, actions with owners and dates. " * 10},
    "sale-freeze": {"description": "Use during sale freezes: which changes are allowed and who must approve them.",
                    "body": "During a freeze only config changes with on-call approval; no deploys; never restart payments. " * 8},
}
index = "\\n".join(f"- {n}: {s['description']}" for n, s in SKILLS.items())
full = sum(count_tokens(s["body"]) for s in SKILLS.values())
print(f"\\nskills index in the system prompt: {count_tokens(index)} tokens (all skill bodies would be {full})")
task = "An alert fired: recommendations p95 is high. Triage it."
chosen = max(SKILLS, key=lambda n: len(words(task) & words(n + " " + SKILLS[n]["description"])))
print(f"task matches '{chosen}' -> load its body now: +{count_tokens(SKILLS[chosen]['body'])} tokens, only for this task")` },
    prod: { colab: true, why: 'Two real MCP servers (MCP Python SDK 2.x, in-process) aggregated into one namespaced registry and called through it, and skills as real folders with SKILL.md front matter read with YAML, loaded on demand.', src: `${DATA10}
import asyncio, concurrent.futures, tempfile, textwrap
from pathlib import Path
import yaml
from mcp import Client
from mcp.server.mcpserver import MCPServer

# Two real MCP servers (in-process for this demo; in production each would run as its own process or service)
metrics = MCPServer("metrics")
@metrics.tool()
def p95(service: str, minutes: int = 30) -> str:
    """Latency percentile p95 for a ShopSense service over the last N minutes."""
    return {"recommendations": "870 ms (target 300 ms)", "checkout": "210 ms"}.get(service, f"unknown service {service}")

runbooks = MCPServer("runbooks")
@runbooks.tool()
def search(keyword: str) -> str:
    """Search ShopSense runbooks by keyword and return matching lines with their file."""
    hits = [f"{p}: {l}" for p, t in WORKSPACE.items() if p.startswith("runbooks/") for l in t.splitlines() if keyword.lower() in l.lower()]
    return "\\n".join(hits[:3]) or "no matches"

def run(coro):
    try:
        asyncio.get_running_loop()
    except RuntimeError:
        return asyncio.run(coro)
    with concurrent.futures.ThreadPoolExecutor(1) as pool:
        return pool.submit(asyncio.run, coro).result()

async def harness():
    registry = {}                                         # namespaced tool name -> (client, real name)
    async with Client(metrics) as m, Client(runbooks) as r:
        for prefix, client in (("metrics", m), ("runbooks", r)):
            for t in (await client.list_tools()).tools:
                registry[f"{prefix}__{t.name}"] = (client, t.name)
        print("tools the model would see:", list(registry))
        for name, args in (("metrics__p95", {"service": "recommendations"}), ("runbooks__search", {"keyword": "cache"})):
            client, real = registry[name]
            res = await client.call_tool(real, args)
            print(f"{name}({args}) -> {res.content[0].text}")
run(harness())

# Skills on disk: a folder per skill with SKILL.md; YAML front matter holds the name and the description
root = Path(tempfile.mkdtemp()) / "skills"
for name, desc, body in [("incident-triage", "Use when an alert fires: find the cause from logs, metrics and runbooks.", "1. Read the alert\\n2. Check p95 and errors\\n3. Find the runbook\\n4. Propose one change; never restart payments"),
                         ("postmortem-writer", "Use after an incident to write a blameless postmortem.", "Impact, timeline, root cause, actions with owners and dates.")]:
    (root / name).mkdir(parents=True)
    (root / name / "SKILL.md").write_text(f"---\\nname: {name}\\ndescription: \\"{desc}\\"\\n---\\n\\n{body}\\n")   # quote values that contain a colon

def load_index(folder):
    index = {}
    for f in sorted(folder.glob("*/SKILL.md")):
        front = yaml.safe_load(f.read_text().split("---")[1])
        index[front["name"]] = {"description": front["description"], "path": f}
    return index
index = load_index(root)
print("\\nsystem prompt gets only:", [f"{n}: {s['description'][:40]}..." for n, s in index.items()])
body = index["incident-triage"]["path"].read_text().split("---", 2)[2].strip()
print("when triage starts, the harness loads the body:\\n" + textwrap.indent(body, "  "))` },
  },
  industry: {
    when: ['As soon as an agent uses tools from more than one source, or more than about 20 tools.'],
    baseline: 'Namespace tools by server; measure definition tokens; use tool search or per-task tool sets when the list is large; vet third-party servers (P10.16); package procedures as skills with clear “use when” descriptions; version skills with the code.',
    tools: ['MCP SDKs and the MCP registry', 'Claude Agent SDK skills (.claude/skills/<name>/SKILL.md) and tool search', 'OpenAI Agents SDK MCP support'],
    tradeoffs: ['Tool search adds a call and can miss a tool with a poor description.', 'Skills keep prompts short but depend on good descriptions to be chosen.'],
    failures: ['Connecting every available server “just in case”.', 'Two servers with the same tool names and no prefix.', 'Long procedures pasted into the system prompt instead of a skill.'],
    shopsense: 'ShopSense loads metrics and runbooks tools by default and GitHub tools through tool search; its incident-triage and postmortem procedures are skills reviewed like code.',
    interview: [
      ['Why can many MCP tools hurt an agent?', 'Every definition is sent on every call, costing tokens and making tool choice harder; use tool search or narrower tool sets.'],
      ['What is a skill?', 'A folder with a SKILL.md (name, description, instructions) and optional files, loaded into context only when its description matches the task.'],
    ],
  },
  quiz: [
    { q: 'Why prefix tool names with the server name?', opts: ['To look official', 'To avoid clashes and route calls', 'MCP forbids short names', 'To save tokens'], a: 1, why: 'Three “search” tools.' },
    { q: 'Tool definitions are sent…', opts: ['Once per day', 'With every model call', 'Only when a tool is used', 'Never'], a: 1, why: 'Cost every turn.' },
    { q: 'What does tool search load?', opts: ['All tools', 'Only tools matching the query', 'Only resources', 'Nothing'], a: 1, why: 'A few definitions on demand.' },
    { q: 'Before a skill is used, the context holds…', opts: ['Its whole body', 'Its name and description', 'Nothing about it', 'Its scripts'], a: 1, why: 'Progressive disclosure.' },
    { q: 'A skill is…', opts: ['A model weight', 'A folder with SKILL.md and optional files', 'An MCP server', 'A prompt typed by the user'], a: 1, why: 'Plain files, versioned.' },
  ],
  exercise: {
    task: ['Write <code>skill_index(skills)</code>: given <code>{name: {"description": ..., "body": ...}}</code>, return one line per skill, <code>name: description</code>, sorted by name and joined with newlines. Bodies must not appear.'],
    starter: `def skill_index(skills):
    pass


print(skill_index({"b-skill": {"description": "Use for B.", "body": "long"}, "a-skill": {"description": "Use for A.", "body": "long"}}))`,
    check: `out = skill_index({"b-skill": {"description": "Use for B.", "body": "long"}, "a-skill": {"description": "Use for A.", "body": "long"}})
assert out == "a-skill: Use for A.\\nb-skill: Use for B."
assert "long" not in out`,
    solution: `def skill_index(skills):
    """skills: {name: {"description": ..., "body": ...}} -> one line per skill, 'name: description', sorted by name."""
    return "\\n".join(f"{n}: {skills[n]['description']}" for n in sorted(skills))


print(skill_index({"b-skill": {"description": "Use for B.", "body": "long"}, "a-skill": {"description": "Use for A.", "body": "long"}}))`,
    hint: 'Loop over sorted(skills) and format f"{name}: {skills[name][\'description\']}".',
  },
};

// ===================================================================== P10.06
const SEC = (labels, vals, extra = {}) => bars('cx', vals.map((v) => v / 400 + 0.08), { x: 0, y: 2.4, dx: 2.6, c: 'blue', w: 1.8, d: 1.8, labels, ...extra });

const l06 = {
  id: 'p10-06', title: 'Context engineering', time: '45 minutes',
  sub: 'Context engineering is deciding, for every model call, exactly what goes into the context window: which rules, which history, which tool results, in what order, at what size. It replaced “prompt engineering” as the central skill of agent building, because long agent sessions fill the window with tool results far faster than any prompt grows. This lesson starts with a refresher on the context window, follows a 12-turn on-call session, and compares three strategies: keep everything (overflows), drop the oldest (fits, but loses the rules and the evidence), and an engineered context that pins, keeps recent results and summarises older ones. It ends with ordering for prompt caching and budgets in config.',
  plain: 'A cook’s counter is small. During a busy service the good cook keeps the day’s rules pinned above the counter, the dish being made right in front, the last two prepared ingredients within reach, and everything finished earlier moved to labelled boxes on a shelf, with a note saying what is in each. A messy cook piles everything on the counter until the important things fall off the edge.',
  terms: [
    ['Context window (refresher)', 'The fixed number of tokens a model reads per call: everything sent plus the answer (H.01).'],
    ['Context budget', 'Tokens allowed for each section: rules, memory, tools, older work, recent results, task, answer.'],
    ['Pinning', 'Always keeping a section (rules, task) whatever else is trimmed.'],
    ['Summarising older results', 'Replacing an old tool result with a one-line note of what it showed.'],
    ['Prompt caching', 'Providers charge much less for an unchanged prefix sent again; stable parts go first.'],
    ['Lost in the middle', 'Models attend best to the start and end of the context; key items should not be buried in the middle.'],
  ],
  learn: ['Explain why agent contexts overflow and what blind trimming loses', 'Build a context that pins rules, keeps recent results and summarises older ones', 'Order the context for caching and attention, and set budgets in config'],
  legend: [[SIGNAL, 'pinned (rules, task)'], [TEXT, 'tool results'], [GOOD, 'summaries / fits'], [BAD, 'overflow / lost'], [MODEL, 'answer reserve']],
  steps: [
    {
      lv: 'f', t: 'Refresher: the context is a small desk', b: ['Remember H.01: the model reads only what fits in its context window on this call, and the answer needs room too. For an agent, three kinds of content compete for that space: <b>pinned</b> material that must always be there (the rules, the task), <b>tool results</b> that pile up every turn, and the <b>answer</b> still to be written.', 'Context engineering is the harness deciding what goes on the desk for each call. In this lesson the desk (budget) is 1,800 tokens, so the effects are easy to see; real windows are bigger, but real agents also read far more.'],
      n: 'Pinned material, tool results and the answer share one window.',
      s: mg(SEC(['rules 30', 'task 14', 'log 800'], [30, 14, 800]), { cx0: { c: 'amber' }, cx1: { c: 'amber' },
        win: Z('', 6.0, 2.4, 16.0, 3.6, { c: 'violet' }), wl: T('budget: 1,800 tokens', 6.6, 7.4, { z: 0.1, fs: 12, b: 1, c: 'violet' }) }),
    },
    {
      lv: 'f', t: 'Tool results pile up', b: ['Follow a 12-turn on-call session about high recommendations latency. Turn 1 reads the log (about 800 tokens). Turns 2 to 10 read dashboard pages that turn out to show nothing unusual (about 240 tokens each). Turns 11 and 12 read the config and the runbook.', 'If the harness keeps everything, the context is 836 tokens at turn 1, 1,556 at turn 4, 2,516 at turn 8 and 3,067 at turn 12: well over the 1,800 budget by turn 6. Most of it is dashboard pages that did not matter.'],
      n: 'Keep everything: 836 → 3,067 tokens.',
      s: mg(SEC(['rules 30', 'task 14', 'log 800', 'dashboards ×9', 'config', 'runbook'], [30, 14, 800, 2160, 30, 50]), { cx3: { c: 'coral' }, wl: { t: 'keep everything: 3,067 of 1,800', c: 'coral' }, win: { w: 18.0, x: 6.6 } }),
    },
    {
      lv: 'i', t: 'Blind trimming drops what mattered', b: ['The simplest fix (H.02) is to drop the oldest content until it fits. At turn 12 that gives 1,751 tokens: it fits. But look at what was dropped first: the <b>rules</b> (“never restart payments during the sale freeze”) and the <b>log</b> with the 30 cache misses, the one result that explained the problem.', 'What remains is mostly dashboard pages. The agent now has no rule against restarting payments and no evidence about the cache. Oldest is not the same as least important, so blind trimming fails exactly when sessions are long, which is when agents are most useful.'],
      n: 'Drop oldest: fits, but rules and log are gone.',
      s: { cx0: { c: 'coral', o: 0.35, sub: 'rules: dropped!' }, cx2: { c: 'coral', o: 0.35, sub: 'log: dropped!' }, cx3: { c: 'blue', h: 1600 / 400 + 0.08 }, wl: { t: 'drop oldest: 1,751, rules and evidence lost', c: 'coral' } },
    },
    {
      lv: 'i', t: 'Pin, keep recent, summarise older', b: ['The engineered context follows three rules. <b>Pin</b> the rules and the task: always sent, never trimmed. <b>Keep recent</b>: the last 2 tool results in full (capped at 1,500 characters each). <b>Summarise older</b>: every older result becomes one line, e.g. “[read logs/app.log: 57 lines; 30 cache miss WARN from 03:20; 7 checkout 503 from 03:50]” and “[dashboard page 4: nothing unusual]”.', 'At turn 12 this context is only 256 tokens, yet it still has the rules, the cache-miss evidence, the config and the runbook. Smaller and better: the model is not distracted by nine dashboard pages.'],
      n: 'Engineered: 256 tokens, rules and evidence kept.',
      s: mg(SEC(['rules (pinned)', 'task (pinned)', 'log → 1 line', 'dashboards → 9 lines', 'config (recent)', 'runbook (recent)'], [30, 14, 25, 90, 30, 50]), { cx0: { c: 'amber', o: 1 }, cx1: { c: 'amber' }, cx2: { c: 'green', o: 1 }, cx3: { c: 'green' }, wl: { t: 'engineered: 256 of 1,800, nothing important lost', c: 'green' } }),
    },
    {
      lv: 'a', t: 'Order for caching and for attention', b: ['Order matters twice. First, providers offer <b>prompt caching</b>: an unchanged prefix sent again is billed at a fraction of the price (often around 10%). Put the stable parts first (rules, memory file, tool definitions) and never edit them mid-session; over 12 turns that cuts cost by about two thirds in this example.', 'Second, models attend most reliably to the beginning and the end of the context (“lost in the middle”). So the task and the freshest evidence go at the end, right before the model writes. Engineered order: rules → memory → tools → older summaries → recent results → task.'],
      n: 'Stable prefix first (cached); task last.',
      s: { pre: Tl('cached prefix:\nrules, memory, tools\n(same every turn,\n~10% of the price)', 2.0, 10.4, { top: 1, c: 'amber', w: 6.0, d: 2.6, fs: 9.5 }), end: Tl('task + recent\nresults LAST\n(models attend\nbest here)', 12.4, 10.4, { top: 1, c: 'green', w: 5.2, d: 2.6, fs: 9.5 }), wl: { t: 'caching over 12 turns: about 66% cheaper' } },
    },
    {
      lv: 'a', t: 'Budgets live in config, not in code', b: ['Production harnesses keep these choices in a small config: window 8,000, 1,500 reserved for the answer, budgets per section (rules 300, memory 400, tools 1,500, summaries 800, recent 3,000, task 300), keep the last 2 results, cap any single result at 1,200 tokens. A context builder applies it on every call and reports usage per section.', 'In the Colab run the context uses 1,671 tokens plus the 1,500 reserve, and a 1,600-token dashboard dump was capped at 1,200. When results change, you tune the config and measure with the evaluation suite (P10.15), instead of rewriting the loop.'],
      n: 'A config of budgets, applied every call.',
      s: mg(SEC(['rules 26/300', 'memory 30/400', 'tools 300/1,500', 'summaries 36/800', 'recent 1,265/3,000', 'task 14/300'], [26 * 3, 30 * 3, 300, 36 * 3, 1265 / 2, 14 * 3]), { cx0: { c: 'amber' }, cx1: { c: 'amber' }, cx2: { c: 'blue' }, cx3: { c: 'green' }, cx4: { c: 'blue' }, cx5: { c: 'amber' }, pre: { o: 0.35 }, end: { o: 0.35 }, wl: { t: 'config: window 8,000 · answer reserve 1,500 · used 1,671', c: 'violet' } }),
    },
  ],
  math: {
    blocks: [
      { h: 'Context per call', f: 'C<sub>t</sub> = pinned + Σ<sub>recent k</sub> results + Σ<sub>older</sub> summaries ≤ budget − answer reserve' },
      { h: 'Prompt caching cost', f: 'cost ≈ P + (n−1)·P·c + Σ new tokens, with prefix P tokens, n turns, cached price fraction c' },
      { h: 'Blind trimming risk', f: 'P(lose a key fact) grows with session length when trimming oldest-first' },
    ],
    example: {
      intro: 'Prefix 1,226 tokens (rules + tools); 300 new tokens per turn; 12 turns; cached prefix billed at 10%.',
      steps: ['Without caching: 12 × (1,226 + 300) = 18,312 token-units.', 'With caching: 1,226 + 11 × 1,226 × 0.1 + 12 × 300 = 1,226 + 1,349 + 3,600 = <b>6,175</b>.', 'About 66% cheaper, but only if the prefix is byte-for-byte identical every turn.'],
    },
  },
  code: {
    scratch: { why: 'Splits an 8,000-token window into section budgets, reserving the answer’s share first.', src: `# A context budget: split the window between the parts of the prompt, and keep room for the answer
WINDOW = 8000
weights = {"rules and memory": 0.10, "task": 0.05, "recent tool results": 0.45, "older work (summaries)": 0.15, "answer": 0.25}
for part, w in weights.items():
    print(f"{part:24} {w:4.0%}  {int(WINDOW * w):5} tokens")
print("\\nthe answer's share is reserved first: a prompt that fills the window leaves the model no room to reply")` },
    library: { why: 'A 12-turn on-call session built three ways (keep all, drop oldest, engineered), checking at each turn whether the rules and the log evidence survive, plus the saving from prompt caching.', src: `${DATA10}
# A long on-call session: 12 turns of tool results. Three ways to build the context for each model call.
RULES = "You are ShopSense's operations agent. Never restart payments during the sale freeze (to 2 Dec). Cite files."
TASK = "Recommendations p95 is high. Find the cause and propose one safe change."
log = WORKSPACE["logs/app.log"]
results = [("read logs/app.log", log, "57 lines; 30 'cache miss' WARN from 03:20; 7 checkout 503 from 03:50")] + [
    (f"read dashboard page {i}", "metric row ok 120ms " * 60, f"dashboard page {i}: nothing unusual") for i in range(1, 10)] + [
    ("read config/recs.yaml", WORKSPACE["config/recs.yaml"], "cache_ttl_seconds: 0"), ("read runbooks/high-latency.md", WORKSPACE["runbooks/high-latency.md"], "raise cache_ttl to 300")]
BUDGET = 1800

def keep_all(turn):
    return [RULES, TASK] + [full for _, full, _ in results[:turn]]

def drop_oldest(turn):                          # trims from the front, as in H.02
    parts = keep_all(turn)
    while sum(map(count_tokens, parts)) > BUDGET:
        parts.pop(0)
    return parts

def engineered(turn, keep_recent=2):            # pin rules + task, keep the last results in full, summarise older ones
    done = results[:turn]
    old = [f"[{name}: {summary}]" for name, _, summary in done[:-keep_recent]]
    recent = [full[:1500] for _, full, _ in done[-keep_recent:]]              # also cap any single result
    return [RULES, TASK] + old + recent

print(f"{'turn':>4} {'keep all':>9} {'drop oldest':>12} {'engineered':>11}   rules kept? (drop / eng)   log evidence kept? (drop / eng)")
for turn in (1, 4, 8, 12):
    a, b, c = keep_all(turn), drop_oldest(turn), engineered(turn)
    t = lambda p: sum(map(count_tokens, p))
    has = lambda p, s: any(s in x for x in p)
    ev = lambda p: has(p, "WARN recs cache miss") or has(p, "30 'cache miss'")         # the log's evidence, raw or summarised
    print(f"{turn:4} {t(a):9} {t(b):12} {t(c):11}   {str(has(b, 'Never restart')):>5} / {str(has(c, 'Never restart')):5}"
          f"          {str(ev(b)):>5} / {str(ev(c)):5}")
print(f"\\nbudget {BUDGET}: 'keep all' overflows; 'drop oldest' fits but loses the rules and the log evidence;")
print("'engineered' fits AND keeps both, as one-line summaries of older results")

# Prompt caching: providers charge much less for a repeated, unchanged prefix. Order the prompt to make the prefix stable.
prefix = count_tokens(RULES) + 1200                                           # rules + tool definitions: identical every turn
turns, per_turn_new, price, cached_price = 12, 300, 1.0, 0.1                 # relative prices (cached prefix ~10%)
plain = turns * (prefix + per_turn_new) * price
cached = prefix * price + (turns - 1) * prefix * cached_price + turns * per_turn_new * price
print(f"\\nprompt caching over {turns} turns: {plain:,.0f} vs {cached:,.0f} cost units ({1 - cached / plain:.0%} less), only if the prefix never changes")` },
    prod: { colab: true, why: 'A ContextBuilder driven by a JSON config of section budgets and order, capping each tool result, asserting the answer reserve, and reporting usage per section as a table.', src: `${DATA10}
import json
import pandas as pd

# A reusable context builder driven by a small config: budgets per section, order, pinning and summarising
CONFIG = json.loads("""{
  "window": 8000, "reserve_for_answer": 1500,
  "order": ["rules", "memory", "tools", "summaries", "recent", "task"],
  "budgets": {"rules": 300, "memory": 400, "tools": 1500, "summaries": 800, "recent": 3000, "task": 300},
  "keep_recent": 2, "max_result_tokens": 1200
}""")

class ContextBuilder:
    def __init__(self, cfg):
        self.cfg = cfg
    def fit(self, text, budget):
        words = text.split()
        if count_tokens(text) <= budget:
            return text
        keep = words[: max(1, int(len(words) * budget / count_tokens(text)) - 5)]
        return " ".join(keep) + f" … [trimmed to {budget} tokens]"
    def build(self, sections):
        out, report = [], []
        for name in self.cfg["order"]:                                  # stable parts first: they form the cacheable prefix
            text = self.fit(sections.get(name, ""), self.cfg["budgets"][name])
            out.append(text); report.append({"section": name, "tokens": count_tokens(text), "budget": self.cfg["budgets"][name]})
        total = sum(r["tokens"] for r in report)
        assert total + self.cfg["reserve_for_answer"] <= self.cfg["window"], "over the window"
        return "\\n\\n".join(out), pd.DataFrame(report)

history = [("read logs/app.log", WORKSPACE["logs/app.log"]), ("read config/recs.yaml", WORKSPACE["config/recs.yaml"]),
           ("read runbooks/high-latency.md", WORKSPACE["runbooks/high-latency.md"]), ("read dashboard", "metric row ok 120ms " * 400)]
summaries = {"read logs/app.log": "logs/app.log: 57 lines, 30 'cache miss' from 03:20, 7 checkout 503 from 03:50"}
k = CONFIG["keep_recent"]
sections = {
    "rules": "You are ShopSense's operations agent. Never restart payments during a sale freeze. Cite files. Propose one change at a time.",
    "memory": "Project facts (AGENTS.md): sale freeze 28 Nov - 2 Dec; recs cache_ttl must be >= 300; on-call: Arjun.",
    "tools": "read_file, search_logs, metrics__p95, runbooks__search (definitions) " * 30,
    "summaries": "\\n".join(summaries.get(n, f"{n}: (summary)") for n, _ in history[:-k]),
    "recent": "\\n".join(f"{n}:\\n{t}" for n, t in history[-k:]),
    "task": "Recommendations p95 is high. Find the cause and propose one safe change.",
}
cb = ContextBuilder(CONFIG)
sections["recent"] = "\\n".join(f"{n}:\\n{cb.fit(t, CONFIG['max_result_tokens'])}" for n, t in history[-k:])   # cap each result too
prompt, report = cb.build(sections)
print(report.to_string(index=False))
print(f"\\ntotal {report.tokens.sum()} + {CONFIG['reserve_for_answer']} reserved for the answer <= window {CONFIG['window']}")
print("order: rules and tools first (stable prefix for caching), the task LAST, where models attend best")
print("the 1,600-token dashboard dump was capped at", CONFIG["max_result_tokens"], "tokens:", "[trimmed" in prompt)` },
  },
  industry: {
    when: ['Every agent that runs more than a few turns or reads files and tool outputs.'],
    baseline: 'Pin rules and task; budget each section; cap tool results; keep the last few results in full and summarise older ones; stable prefix first for caching; task and fresh evidence last; budgets in config; measure with an evaluation suite.',
    tools: ['Provider prompt caching (Anthropic, OpenAI, Google)', 'Context editing / tool-result clearing in agent SDKs', 'Token counters (H.01)'],
    tradeoffs: ['Summaries save tokens but can drop a detail that later matters; keep a way to re-read the original.', 'Big windows reduce trimming but cost more and still suffer from distraction.'],
    failures: ['Keeping every tool result until the window overflows.', 'Trimming oldest-first and losing the rules.', 'Editing the system prompt mid-session and losing the cache.'],
    shopsense: 'ShopSense’s on-call agent pins the sale-freeze rules, summarises every result older than two turns, and keeps its rules and tool definitions as a cached prefix, cutting average cost per incident from ₹6 to ₹2.',
    interview: [
      ['What is context engineering?', 'Choosing what goes into the model’s context on each call (rules, memory, tool results, history), how much, and in what order, within a budget.'],
      ['Why is “drop the oldest messages” risky?', 'The oldest content often includes the rules and key evidence; pin what matters and summarise instead.'],
    ],
  },
  quiz: [
    { q: 'What fills an agent’s context fastest?', opts: ['The rules', 'Tool results', 'The task', 'The model name'], a: 1, why: 'Every turn adds results.' },
    { q: 'Dropping the oldest content first tends to lose…', opts: ['The newest dashboard page', 'The rules and early evidence', 'Nothing', 'The answer'], a: 1, why: 'Oldest ≠ least important.' },
    { q: 'An engineered context keeps older results as…', opts: ['Full copies', 'One-line summaries', 'Nothing', 'Images'], a: 1, why: 'Small but still informative.' },
    { q: 'For prompt caching, stable content goes…', opts: ['At the end', 'First, unchanged every turn', 'In the middle', 'Nowhere'], a: 1, why: 'Cached prefix.' },
    { q: 'Where should the task go?', opts: ['Buried in the middle', 'Near the end, before the model writes', 'Only in the first call', 'In a tool'], a: 1, why: 'Lost in the middle.' },
  ],
  exercise: {
    task: ['Write <code>allocate(budget, weights)</code>: split an integer budget among the keys of <code>weights</code> in proportion to their weights, rounding each share down so the total never exceeds the budget.'],
    starter: `def allocate(budget, weights):
    pass


print(allocate(1000, {"rules": 1, "recent": 6, "answer": 3}))`,
    check: `assert allocate(1000, {"rules": 1, "recent": 6, "answer": 3}) == {"rules": 100, "recent": 600, "answer": 300}
r = allocate(100, {"a": 1, "b": 1, "c": 1})
assert r == {"a": 33, "b": 33, "c": 33} and sum(r.values()) <= 100`,
    solution: `def allocate(budget, weights):
    """Split an integer budget by weights; round down so the parts never exceed the budget."""
    total = sum(weights.values())
    return {k: int(budget * w / total) for k, w in weights.items()}


print(allocate(1000, {"rules": 1, "recent": 6, "answer": 3}))`,
    hint: 'Each share is int(budget * weight / total_weight).',
  },
};

export default [l03, l04, l05, l06];
