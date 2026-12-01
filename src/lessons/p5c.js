import { B, Tl, T, L, Cy, row, bars, mg } from '../kit.js';
import { SIM, OFFLINE } from './p5shared.js';

const DATA = '#c4cdfb', GOOD = '#c1e4b1', BAD = '#ffc4b1', SIGNAL = '#fddf98', MODEL = '#d9cafb';

const ORDERS_PY = `ORDERS = {"SS-1042": {"status": "shipped Monday", "eta": "Thursday", "item": "maroon silk saree"},
          "SS-2210": {"status": "packed", "eta": "Saturday", "item": "green cotton saree"}}`;

// ===================================================================== P5.13
const l13 = {
  id: 'p5-13', title: 'Letting the model use tools: function calling', time: '45 minutes',
  sub: 'An LLM cannot look up an order or check stock on its own. With function calling, the app describes tools (name, purpose, arguments); the model replies with a request to call one; the app runs it and sends back the result; the model then answers. This is how assistants use live data, and the first step towards agents.',
  plain: 'Think of a shop assistant who cannot leave the counter but can ask a colleague to check the stockroom. They write a note: "Check order SS-1042". The colleague checks and writes back "shipped Monday, arriving Thursday". The assistant then tells the customer. The model writes the note (a tool call); your code is the colleague who actually does the checking.',
  terms: [
    ['Tool (function)', 'Something your code can do, described to the model with a name, a description and a JSON schema for its arguments.'],
    ['Tool call', 'The model’s reply asking your app to run a tool with specific arguments, for example get_order_status(order_id="SS-1042").'],
    ['Tool result', 'What your code returns, sent back to the model as a "tool" message.'],
    ['tool_choice', 'A setting: let the model decide (auto), force a specific tool, or forbid tools.'],
    ['Read vs write tools', 'Read tools fetch information (order status); write tools change things (create an exchange) and need stricter checks.'],
  ],
  learn: ['Describe a tool with a name, description and argument schema', 'Run the call → execute → return → answer loop', 'Validate arguments and keep risky actions behind confirmation'],
  legend: [[DATA, 'message'], [MODEL, 'model'], [SIGNAL, 'tool call'], [GOOD, 'result']],
  steps: [
    {
      lv: 'f', t: 'The model cannot check orders', b: ['Priya asks "Where is SS-1042?". The model has never seen ShopSense’s order system, so on its own it can only guess.', 'Function calling lets it ask your code to look it up instead.'],
      n: 'Coral: a guess. The fix: give the model a tool to call.',
      s: { q: Tl('"Where is\nSS-1042?"', 0, 1.4, { top: 1, c: 'blue', w: 2.6, d: 1.8, fs: 11 }), m: B('LLM', 3.8, 1.4, { c: 'violet', w: 1.8, d: 1.6, h: 1.0, fs: 10 }), g: Tl('"probably\ntomorrow"', 6.8, 1.4, { top: 1, c: 'coral', w: 2.6, d: 1.8, fs: 11 }) },
      l: { a: L('q', 'm', { flow: 1 }), b: L('m', 'g', { flow: 1, c: 'coral' }) },
    },
    {
      lv: 'f', t: 'Give it a menu of tools', b: ['With the question, the app sends a list of tools: <b>get_order_status(order_id)</b>: "Look up an order’s status and delivery date"; <b>get_policy(topic)</b>: "Return the policy text for a topic".', 'The model reads the descriptions and decides whether a tool would help.'],
      n: 'Amber: tool descriptions sent with the question.',
      clear: true,
      s: { q: Tl('question', 0, 1.6, { top: 1, c: 'blue', w: 2.2, d: 1.4, fs: 11 }), t1: Tl('get_order_status\n(order_id)', 0, 3.8, { top: 1, c: 'amber', w: 3.0, d: 1.6, fs: 10.5 }), t2: Tl('get_policy\n(topic)', 0, -0.8, { top: 1, c: 'amber', w: 2.6, d: 1.6, fs: 10.5 }), m: B('LLM', 4.6, 1.6, { c: 'violet', w: 1.8, d: 1.6, h: 1.0, fs: 10 }) },
      l: { a: L('q', 'm', { flow: 1 }), b: L('t1', 'm', { flow: 1 }), c: L('t2', 'm', { flow: 1 }) },
    },
    {
      lv: 'i', t: 'Call, run, return, answer', b: ['① The model replies not with text but with a <b>tool call</b>: get_order_status({"order_id": "SS-1042"}). ② Your code runs the real function. ③ It sends the result back as a tool message. ④ The model writes the answer from that result.', 'The model never touches the database; your code does, with your rules.'],
      n: 'Four moves; only your code touches real systems.',
      clear: true,
      s: { m: B('LLM', 0, 1.6, { c: 'violet', w: 1.8, d: 1.6, h: 1.0, fs: 10 }), c: Tl('① tool call\nget_order_status', 3.4, 0, { top: 1, c: 'amber', w: 3.0, d: 1.6, fs: 10.5 }), app: B('② your code\nruns it', 7.4, 1.6, { c: 'teal', w: 2.2, d: 1.6, h: 0.9, fs: 10 }), db: Cy('orders', 10.6, 1.6, { c: 'amber', r: 0.6, h: 0.8, fs: 10 }), r: Tl('③ result:\nshipped, Thursday', 3.4, 3.4, { top: 1, c: 'green', w: 3.0, d: 1.6, fs: 10.5 }), a: Tl('④ answer', 0, 4.6, { top: 1, c: 'green', w: 2.0, d: 1.4, fs: 11 }) },
      l: { a: L('m', 'c', { flow: 1 }), b: L('c', 'app', { flow: 1 }), c: L('app', 'db', { flow: 1 }), d: L('app', 'r', { flow: 1, c: 'green' }), e: L('r', 'm', { flow: 1, c: 'green' }), f: L('m', 'a', { flow: 1, c: 'green' }) },
    },
    {
      lv: 'i', t: 'Tools are described with JSON schemas', b: ['Each tool has a name, a clear description ("use when the customer gives an order number") and a JSON schema for its arguments: order_id is a string matching SS-1234, required.', 'Good descriptions decide whether the model picks the right tool; the schema decides whether its arguments are usable. Pydantic can generate the schema (P5.12).'],
      n: 'A tool definition: name, when to use it, arguments.',
      clear: true,
      s: { d: Tl('name: get_order_status\nwhen: customer gives\nan order number\nargs: order_id (SS-1234)', 0, 0, { top: 1, c: 'amber', w: 5.0, d: 2.6, fs: 10.5 }) },
    },
    {
      lv: 'a', t: 'Several tools, several steps', b: ['A question like "Where is SS-1042, and can I exchange it?" may need two tools: order status and the silk policy. Models can request several calls at once (parallel tool calls) or one after another, using each result.', 'Cap the number of rounds (say 5) so a confused model cannot loop forever. This loop is the core of agents (Phase 8).'],
      n: 'Two tools for one question; a round limit keeps it safe.',
      clear: true,
      s: { m: B('LLM', 0, 1.6, { c: 'violet', w: 1.8, d: 1.6, h: 1.0, fs: 10 }), t1: Tl('order\nstatus', 4.0, 0, { top: 1, c: 'amber', w: 2.6, d: 1.6, fs: 11 }), t2: Tl('silk\npolicy', 4.0, 3.0, { top: 1, c: 'amber', w: 2.6, d: 1.6, fs: 11 }), a: Tl('one answer\nfrom both', 8.4, 1.6, { top: 1, c: 'green', w: 2.6, d: 1.6, fs: 11 }) },
      l: { a: L('m', 't1', { flow: 1 }), b: L('m', 't2', { flow: 1 }), c: L('t1', 'a', { flow: 1, c: 'green' }), d: L('t2', 'a', { flow: 1, c: 'green' }) },
    },
    {
      lv: 'a', t: 'Safety: validate and confirm', b: ['Treat tool calls as untrusted input: validate arguments, check the customer may see that order, and return errors as tool results the model can explain.', '<b>Read tools</b> can run automatically. <b>Write tools</b> (create an exchange, issue a refund) need limits and confirmation: by the customer, and above a threshold by staff. The model proposes; your rules decide.'],
      n: 'Green: runs automatically. Amber: needs confirmation.',
      warn: true,
      clear: true,
      s: mg(row('r', ['get_order_status', 'get_policy'], { x: 0, y: 0, dx: 0, dy: 2.0, c: 'green', w: 3.2, d: 1.4, top: 1, fs: 11 }), row('w', ['create_exchange', 'issue_refund'], { x: 4.6, y: 0, dx: 0, dy: 2.0, c: 'amber', w: 3.2, d: 1.4, top: 1, fs: 11 }), { w1: { c: 'coral' } }),
    },
  ],
  math: {
    blocks: [
      { h: 'Calls per question', f: 'API calls = 1 + number of tool rounds        (each round sends the conversation again)' },
      { h: 'Tokens grow with results', f: 'prompt tokens in round k ≈ base prompt + tool definitions + Σ earlier tool calls and results' },
    ],
    example: {
      intro: 'Base prompt 400 tokens, tool definitions 250 tokens, each tool result 120 tokens, answer 60 tokens. Two tool rounds.',
      steps: ['Call 1: 650 in → tool call (30 out). Call 2: 650 + 30 + 120 = 800 in → second tool call (30 out). Call 3: 800 + 30 + 120 = 950 in → answer (60 out).', 'Total input: 650 + 800 + 950 = <b>2,400 tokens</b> over <b>3 calls</b>.', 'Tool definitions are paid on every call: keep descriptions clear but short, and send only the tools a request needs.'],
    },
  },
  code: {
    scratch: { why: 'A tool registry and dispatcher in plain Python: validate the arguments of a tool call, run the function, and return a result or an error the model can explain.', src: `import json
import re

${ORDERS_PY}


def get_order_status(order_id):
    if order_id not in ORDERS:
        return {"error": f"order {order_id} not found"}
    return {"order_id": order_id, **ORDERS[order_id]}


TOOLS = {"get_order_status": {"fn": get_order_status, "args": {"order_id": r"^SS-\\d{4}$"}, "writes": False}}


def run_tool_call(call):
    tool = TOOLS.get(call["name"])
    if tool is None:
        return {"error": f"unknown tool {call['name']}"}
    try:
        args = json.loads(call["arguments"])
    except json.JSONDecodeError:
        return {"error": "arguments were not valid JSON"}
    for name, pattern in tool["args"].items():
        if name not in args or not re.fullmatch(pattern, str(args[name])):
            return {"error": f"argument {name} is missing or malformed"}
    return tool["fn"](**args)


for call in [{"name": "get_order_status", "arguments": '{"order_id": "SS-1042"}'},
             {"name": "get_order_status", "arguments": '{"order_id": "1042"}'},
             {"name": "issue_refund", "arguments": '{"amount": 99999}'}]:
    print(call["name"], call["arguments"], "->", run_tool_call(call))` },
    library: { why: 'The whole loop with a simulated model that emits tool calls: question → tool call → your code runs it → result back → final answer, with a round limit and messages shaped like the real API.', src: `import json
import re

${ORDERS_PY}
POLICY = {"silk": "Silk sarees can be exchanged within 7 days of delivery if unworn, with tags.",
          "cotton": "Cotton sarees can be exchanged within 15 days of delivery."}


def get_order_status(order_id):
    return {"order_id": order_id, **ORDERS[order_id]} if order_id in ORDERS else {"error": f"order {order_id} not found"}


def get_policy(topic):
    return {"topic": topic, "text": POLICY.get(topic, "no policy found")}


FUNCS = {"get_order_status": get_order_status, "get_policy": get_policy}


def fake_model(messages):
    """Stands in for an LLM with tools: asks for the tools it needs, then answers from the results."""
    q = next(m["content"] for m in messages if m["role"] == "user")
    done = {m["name"] for m in messages if m["role"] == "tool"}
    order = re.search(r"SS-\\d{4}", q)
    if order and "get_order_status" not in done:
        return {"tool_call": {"name": "get_order_status", "arguments": json.dumps({"order_id": order.group(0)})}}
    if "exchange" in q.lower() and order and "get_policy" not in done:
        item = json.loads(next(m["content"] for m in messages if m.get("name") == "get_order_status")).get("item", "silk")
        return {"tool_call": {"name": "get_policy", "arguments": json.dumps({"topic": "silk" if "silk" in item else "cotton"})}}
    facts = [json.loads(m["content"]) for m in messages if m["role"] == "tool"]
    parts = [f"{f['item']} {f['status']}, arriving {f['eta']}" for f in facts if "eta" in f] + [f["text"] for f in facts if "text" in f]
    return {"content": " ".join(parts) or "Please share your order number."}


def ask(question, max_rounds=5):
    messages = [{"role": "user", "content": question}]
    for round_ in range(max_rounds):
        reply = fake_model(messages)
        if "content" in reply:
            return reply["content"], round_
        call = reply["tool_call"]
        result = FUNCS[call["name"]](**json.loads(call["arguments"]))
        print(f"   tool call: {call['name']}({call['arguments']}) -> {result}")
        messages.append({"role": "tool", "name": call["name"], "content": json.dumps(result)})
    return "Sorry, I could not finish that.", max_rounds


for q in ["Where is SS-1042?", "Where is SS-1042, and can I exchange it?", "Can I exchange my saree?"]:
    answer, rounds = ask(q)
    print(f"{q} -> {answer} ({rounds} tool rounds)")` },
    prod: { colab: true, why: 'Function calling with the OpenAI library: tools defined from a Pydantic model, the model’s tool call executed by your code, the result sent back as a "tool" message, and the final answer. Without a key the offline stand-in plays the model.', src: `${OFFLINE}

import json

from pydantic import BaseModel, Field, ValidationError


class OrderLookup(BaseModel):
    order_id: str = Field(pattern=r"^SS-\\d{4}$", description="ShopSense order number, like SS-1042")


def get_order_status(order_id: str) -> dict:
    return {"order_id": order_id, **ORDERS[order_id]} if order_id in ORDERS else {"error": f"order {order_id} not found"}


TOOLS = [{"type": "function", "function": {"name": "get_order_status", "description": "Look up an order's status and delivery date. Use when the customer gives an order number.",
                                           "parameters": OrderLookup.model_json_schema()}}]
client = make_client()


def ask(question, max_rounds=4):
    messages = [{"role": "system", "content": "You are ShopSense support. Use tools for order details; never guess them."},
                {"role": "user", "content": question}]
    for _ in range(max_rounds):
        r = client.chat.completions.create(model=MODEL, messages=messages, tools=TOOLS, tool_choice="auto", temperature=0)
        msg = r.choices[0].message
        if not msg.tool_calls:
            return msg.content
        messages.append(msg.model_dump(exclude_none=True))
        for call in msg.tool_calls:
            try:
                args = OrderLookup.model_validate_json(call.function.arguments)        # never trust arguments blindly
                result = get_order_status(args.order_id)
            except ValidationError as e:
                result = {"error": f"invalid arguments: {e.errors()[0]['msg']}"}
            print(f"   ran {call.function.name}({call.function.arguments}) -> {result}")
            messages.append({"role": "tool", "tool_call_id": call.id, "content": json.dumps(result)})
    return "Sorry, I could not complete that."


for q in ["Where is my order SS-1042?", "Where is SS-9999?", "Where is my order?"]:
    print(q, "->", ask(q))` },
  },
  industry: {
    when: ['Any answer that needs live or private data: orders, stock, accounts, calendars.', 'Actions: creating tickets, starting exchanges, booking slots (with confirmation).', 'Exact computation: dates, totals, eligibility.'],
    baseline: 'A few well-described read tools with Pydantic schemas, argument validation, errors returned as tool results, a round limit, and confirmation for every write action.',
    tools: ['OpenAI and Gemini function calling', 'Pydantic for schemas', 'MCP to expose tools to many apps (Phase 8)', 'Agent frameworks (LangGraph and others) built on this loop'],
    tradeoffs: ['More tools give more ability but more confusion and more tokens per call; group or filter tools per request.', 'Automatic write actions save staff time but raise the stakes of a wrong call.'],
    failures: ['Vague tool descriptions: the model calls the wrong tool or none.', 'Executing arguments without validation or permission checks.', 'Letting the model issue refunds directly.', 'No round limit: loops that burn tokens.'],
    shopsense: 'The ShopSense assistant has three read tools (order status, policy, delivery estimate) and one write tool (create exchange request) that only drafts the request; a staff member approves anything above ₹2,000. Order-status questions now get exact answers instead of guesses.',
    interview: [
      ['How does function calling work?', 'The app sends tool definitions; the model returns a structured call with arguments; the app executes it and sends the result back; the model uses the result to answer.'],
      ['How do you make tool use safe?', 'Validate arguments, check permissions, return errors to the model, limit rounds, and require confirmation or approval for actions that change data or money.'],
    ],
  },
  quiz: [
    { q: 'Who actually runs a tool?', opts: ['The model', 'Your application code', 'The user', 'The tokenizer'], a: 1, why: 'The model only requests it.' },
    { q: 'The model’s tool call contains…', opts: ['The tool’s source code', 'A tool name and JSON arguments', 'The database', 'An image'], a: 1, why: 'Structured request.' },
    { q: 'A tool result is sent back as a message with role…', opts: ['system', 'tool', 'assistant', 'admin'], a: 1, why: 'Tool message.' },
    { q: 'issue_refund should…', opts: ['Run whenever the model asks', 'Require confirmation and limits', 'Be hidden in the prompt', 'Be removed from logs'], a: 1, why: 'Write action with money.' },
    { q: 'Why cap tool rounds?', opts: ['To save GPU memory', 'To stop loops and runaway cost', 'Required by JSON', 'To improve grammar'], a: 1, why: 'Safety and cost.' },
  ],
  exercise: {
    task: ['Write <code>dispatch(call, tools)</code>: call is {"name", "arguments" (JSON text)}; tools maps name → function. Return the function’s result, or {"error": "unknown tool"} or {"error": "bad arguments"} when the name is unknown or the JSON is invalid.'],
    starter: `import json


def dispatch(call, tools):
    pass


tools = {"add": lambda a, b: {"sum": a + b}}
print(dispatch({"name": "add", "arguments": '{"a": 2, "b": 3}'}, tools), dispatch({"name": "x", "arguments": "{}"}, tools))`,
    check: `tools = {"add": lambda a, b: {"sum": a + b}}
assert dispatch({"name": "add", "arguments": '{"a": 2, "b": 3}'}, tools) == {"sum": 5}
assert dispatch({"name": "nope", "arguments": "{}"}, tools) == {"error": "unknown tool"}
assert dispatch({"name": "add", "arguments": "{not json"}, tools) == {"error": "bad arguments"}`,
    solution: `import json


def dispatch(call, tools):
    if call["name"] not in tools:
        return {"error": "unknown tool"}
    try:
        args = json.loads(call["arguments"])
    except json.JSONDecodeError:
        return {"error": "bad arguments"}
    return tools[call["name"]](**args)


tools = {"add": lambda a, b: {"sum": a + b}}
print(dispatch({"name": "add", "arguments": '{"a": 2, "b": 3}'}, tools), dispatch({"name": "x", "arguments": "{}"}, tools))`,
    hint: 'Check the name first, then parse the JSON inside try/except.',
  },
};

// ===================================================================== P5.14
const l14 = {
  id: 'p5-14', title: 'Managing context and conversation memory', time: '40 minutes',
  sub: 'Because the API remembers nothing, the app decides what the model sees on every turn. Sending the whole chat makes cost and delay grow with every message and eventually overflows the context window. Good assistants keep a token budget: recent turns in full, older turns summarised, key facts pinned, and long-term preferences stored separately with consent.',
  plain: 'A good support agent taking over a long chat does not reread every message. They glance at a short note ("Priya, order SS-1042, maroon silk, worried about Friday, prefers Tamil") and read the last few messages carefully. Managing context is writing and updating that note, so the model gets what matters without the whole pile.',
  terms: [
    ['Conversation history', 'The earlier user and assistant messages the app resends each turn (P5.08).'],
    ['Token budget', 'A planned limit for each part of the prompt: rules, pinned facts, summary, recent turns, room for the answer.'],
    ['Sliding window', 'Keeping only the last N turns in full.'],
    ['Summarisation', 'Replacing older turns with a short summary written by the model or code.'],
    ['Pinned facts', 'Key details always kept (order number, language preference), extracted as structured data.'],
    ['Long-term memory', 'Facts saved across conversations (with consent), retrieved when relevant.'],
  ],
  learn: ['Measure how tokens and cost grow over a conversation', 'Apply sliding windows, summaries and pinned facts within a token budget', 'Decide what long-term memory to keep, and what never to store'],
  legend: [[DATA, 'recent turns'], [SIGNAL, 'summary and facts'], [BAD, 'dropped'], [GOOD, 'room to answer']],
  steps: [
    {
      lv: 'f', t: 'Every turn resends the chat', b: ['Turn 1 sends the rules and Priya’s first question. Turn 2 sends that plus the reply plus her new question. By turn 10 the prompt carries the whole conversation.', 'Cost and time to first token grow with every message.'],
      n: 'Bars: prompt tokens per turn when sending everything.',
      s: mg(bars('t', [400, 700, 1000, 1300, 1600, 1900].map((v) => v / 400), { x: 0, y: 0, dx: 0, dy: -1.4, w: 0.8, d: 0.8, c: 'blue', labels: ['1', '2', '3', '4', '5', '6'] }), { t5: { c: 'amber' } }),
    },
    {
      lv: 'f', t: 'Sooner or later it does not fit', b: ['Long chats, pasted documents or tool results can exceed the context window. Then the request fails, or older text is cut, sometimes including the rules or the order number mentioned at the start.', 'The app must decide what to keep, not leave it to chance.'],
      n: 'Coral: text that would fall out of the window.',
      clear: true,
      s: mg(row('w', ['rules', 'turns 1–5', 'turns 6–10', 'new question'], { x: 0, y: 0, dx: 0, dy: 1.9, c: 'blue', w: 3.2, d: 1.4, top: 1, fs: 11 }), { w1: { c: 'coral' }, cut: Tl('over the\nlimit', 4.6, 1.9, { top: 1, c: 'coral', w: 2.2, d: 1.6, fs: 11 }) }),
    },
    {
      lv: 'i', t: 'Window, summary and pinned facts', b: ['Keep the <b>last 4 turns</b> in full. Replace older turns with a <b>summary</b> ("Priya asked about delivery of SS-1042 for a Saturday wedding; told Thursday"). <b>Pin</b> facts as structured data: order_id = SS-1042, language = Tamil.', 'The prompt stays small, and nothing important is lost.'],
      n: 'The managed prompt: rules, pinned facts, summary, recent turns.',
      clear: true,
      s: mg(row('m', ['rules', 'pinned facts', 'summary of\nolder turns', 'last 4 turns', 'room to answer'], { x: 0, y: 0, dx: 0, dy: 1.8, c: 'blue', w: 3.2, d: 1.3, top: 1, fs: 11 }), { m1: { c: 'amber' }, m2: { c: 'amber' }, m4: { c: 'green' } }),
    },
    {
      lv: 'i', t: 'A budget for every part', b: ['Decide limits in tokens: rules 400, pinned facts 100, summary 200, recent turns 1,200, tool results 600, answer 300. When a part would exceed its budget, summarise or trim that part.', 'Count with the model’s tokenizer; re-summarise every few turns rather than every turn, to save calls.'],
      n: 'Bars: token budget by part (illustrative).',
      clear: true,
      s: mg(bars('b', [400, 100, 200, 1200, 600, 300].map((v) => v / 300), { x: 0, y: 0, dx: 0, dy: -1.4, w: 0.8, d: 0.8, c: 'amber', labels: ['rules', 'facts', 'summary', 'recent', 'tools', 'answer'] }), { b3: { c: 'blue' }, b5: { c: 'green' } }),
    },
    {
      lv: 'a', t: 'Long-term memory, with care', b: ['Some facts help across conversations: preferred language, usual size, past orders (already in your database). Store them as structured fields with consent, and fetch only what the current question needs.', 'Never store what you would not want shown back: payment details, health or other sensitive information mentioned in passing. Let customers see and delete what is kept.'],
      n: 'Green: useful to remember. Coral: never store.',
      warn: true,
      clear: true,
      s: mg(row('k', ['language:\nTamil', 'blouse size', 'past orders\n(database)'], { x: 0, y: 0, dx: 0, dy: 2.2, c: 'green', w: 3.0, d: 1.6, top: 1, fs: 11 }), row('n', ['card numbers', 'health details', 'passwords'], { x: 4.4, y: 0, dx: 0, dy: 2.2, c: 'coral', w: 3.0, d: 1.6, top: 1, fs: 11 })),
    },
    {
      lv: 'a', t: 'Cost per conversation', b: ['With the numbers in the maths, a managed 12-turn chat uses 23% fewer prompt tokens than sending everything, and a 30-turn chat 58% fewer: the gap widens with length. Put stable parts first so provider prompt caching can reuse them (P5.10).', 'Measure tokens and cost per conversation, not just per call: that is the number that drives the bill.'],
      n: 'Bars: total prompt tokens over a 30-turn chat.',
      clear: true,
      s: mg(bars('c', [81.75, 34.3].map((v) => v / 20), { x: 0, y: 0, dx: 0, dy: -1.6, w: 0.9, d: 0.9, c: 'coral', labels: ['send everything 81,750', 'managed 34,300'] }), { c1: { c: 'green' } }),
    },
  ],
  math: {
    blocks: [
      { h: 'Sending everything', f: 'prompt at turn k ≈ R + k × (u + a)        R: rules, u, a: tokens per user and assistant message\ntotal over n turns ≈ n R + (u + a) n(n + 1)/2        grows with n²' },
      { h: 'Window of w turns + summary s', f: 'prompt at turn k ≈ R + s + min(k, w) × (u + a)        total grows with n' },
    ],
    example: {
      intro: 'Rules R = 400 tokens; each exchange u + a = 150 tokens; 12 turns; window w = 4 with a 200-token summary.',
      steps: ['Everything: 12 × 400 + 150 × 12 × 13 / 2 = 4,800 + 11,700 = <b>16,500</b> prompt tokens.', 'Managed: turns 1–4 as before (400·4 + 150·10 = 3,100); turns 5–12: 8 × (400 + 200 + 600) = 9,600. Total <b>12,700</b>.', 'The saving grows with length: at 30 turns, 81,750 vs 34,300 (58% fewer).'],
    },
  },
  code: {
    scratch: { why: 'Prompt tokens per turn when sending everything versus a sliding window with a summary, using the formulas above.', src: `R, per_exchange, window, summary = 400, 150, 4, 200


def everything(k):
    return R + k * per_exchange


def managed(k):
    return R + (summary if k > window else 0) + min(k, window) * per_exchange


for n in [5, 12, 30]:
    a = sum(everything(k) for k in range(1, n + 1)); b = sum(managed(k) for k in range(1, n + 1))
    note = f"{1 - b / a:.0%} fewer" if b < a else "about the same: the summary costs a little until chats get long"
    print(f"{n:2d} turns: everything {a:6,} tokens, managed {b:6,} tokens ({note})")` },
    library: { why: 'A conversation manager in plain Python: pinned facts extracted from messages, a sliding window, an extractive summary of older turns, and a token budget, compared with sending everything.', src: `import re

turns = ["Hi, I ordered a maroon silk saree, order SS-1042.", "It is for my cousin's wedding on Saturday.",
         "Will it arrive by Friday?", "Okay. Also, can I exchange it if the colour is off?", "I prefer replies in Tamil if possible.",
         "What about the blouse piece, is it included?", "And how long would a refund take?", "Thanks. One more: is it dry clean only?",
         "Can I change the delivery address?", "Fine. Please confirm the arrival day again."]
tokens = lambda t: max(1, round(len(t.split()) * 4 / 3))
RULES = "You are ShopSense support. Answer only from the policy and order data given."


def pinned(history):
    text = " ".join(history)
    facts = {}
    if m := re.search(r"SS-\\d{4}", text): facts["order_id"] = m.group(0)
    if "tamil" in text.lower(): facts["language"] = "Tamil"
    if "wedding" in text.lower(): facts["deadline"] = "before Saturday's wedding"
    return facts


def summarise(old):                                    # keep sentences with key facts (a model can write better ones)
    keep = [t for t in old if re.search(r"SS-\\d{4}|wedding|exchange|refund|Tamil", t)]
    return "Earlier: " + " ".join(keep)[:300]


def build(history, window=4, reply_tokens=40):
    facts, recent, older = pinned(history), history[-window:], history[:-window]
    parts = [RULES, f"Facts: {facts}"] + ([summarise(older)] if older else []) + recent
    return sum(tokens(p) for p in parts) + reply_tokens * len(recent), facts


total_all = total_managed = 0
for k in range(1, len(turns) + 1):
    full = tokens(RULES) + sum(tokens(t) + 40 for t in turns[:k])
    managed, facts = build(turns[:k])
    total_all += full; total_managed += managed
print("pinned facts at the end:", facts)
print(f"10 turns: everything {total_all} prompt tokens, managed {total_managed} ({1 - total_managed / total_all:.0%} fewer)")
print("summary of older turns:", summarise(turns[:-4]))` },
    prod: { colab: true, why: 'A conversation memory class around the OpenAI library: recent turns in full, older ones summarised by the model (or the offline stand-in), pinned facts kept as structured data, and token use reported each turn.', src: `${OFFLINE}

import re


class Conversation:
    def __init__(self, system, window=4):
        self.system, self.window = system, window
        self.turns, self.summary, self.facts = [], "", {}

    def _tokens(self, msgs):
        return sum(max(1, round(len(m["content"].split()) * 4 / 3)) for m in msgs)

    def _refresh(self):
        old = self.turns[:-self.window]
        if len(old) >= 2 and len(old) % 2 == 0:                          # summarise every two turns that fall out
            r = client.chat.completions.create(model=MODEL, temperature=0, max_tokens=120, messages=[
                {"role": "system", "content": "Summarise the conversation so far in two sentences. Keep order numbers, deadlines and preferences."},
                {"role": "user", "content": "\\n".join(f"{m['role']}: {m['content']}" for m in old)}])
            self.summary = r.choices[0].message.content
        text = " ".join(m["content"] for m in self.turns)
        if m := re.search(r"SS-\\d{4}", text): self.facts["order_id"] = m.group(0)
        if "tamil" in text.lower(): self.facts["language"] = "Tamil"

    def messages(self, question):
        system = self.system + (f"\\nKnown facts: {self.facts}" if self.facts else "") + (f"\\n{self.summary}" if self.summary else "")
        return [{"role": "system", "content": system}, *self.turns[-self.window:], {"role": "user", "content": question}]

    def ask(self, question):
        msgs = self.messages(question)
        r = client.chat.completions.create(model=MODEL, temperature=0, max_tokens=150, messages=msgs)
        self.turns += [{"role": "user", "content": question}, {"role": "assistant", "content": r.choices[0].message.content}]
        self._refresh()
        return self._tokens(msgs)


client = make_client()
chat = Conversation("You are ShopSense support. Policy:\\n- Silk sarees can be exchanged within 7 days of delivery if unworn, with tags.\\n- Orders shipped by Monday reach Coimbatore by Thursday.")
for q in ["My order SS-1042 is a maroon silk saree.", "It is for a wedding on Saturday.", "Will it arrive by Friday?", "Can I exchange silk sarees?",
          "I prefer Tamil replies.", "Is the blouse included?", "Can I change the address?", "Remind me when it arrives?"]:
    used = chat.ask(q)
    print(f"prompt tokens {used:3d} | facts {chat.facts}")
print("summary kept:", chat.summary[:160])` },
  },
  industry: {
    when: ['Any multi-turn assistant, and any prompt that includes documents or tool results.'],
    baseline: 'A token budget per part, a sliding window of recent turns, a running summary refreshed every few turns, pinned structured facts, and per-conversation cost tracking.',
    tools: ['Tokenizers for counting', 'The LLM itself for summaries (a small model is enough)', 'A database or key-value store for pinned and long-term facts', 'Provider prompt caching'],
    tradeoffs: ['Summaries save tokens but can drop details; keep critical facts pinned as data, not only in prose.', 'Long-term memory personalises answers but raises privacy duties.'],
    failures: ['Sending the whole history forever: cost and delay balloon.', 'Trimming from the start and cutting the rules.', 'Storing sensitive details mentioned in passing.', 'Summaries that invent facts: check them like any model output.'],
    shopsense: 'ShopSense keeps the last 4 turns, a summary refreshed every 2 turns by a small model, and pinned order IDs and language preference in the session store; average prompt size per turn dropped by 45% on long chats.',
    interview: [
      ['How do you handle long conversations with an LLM?', 'Keep a token budget: recent turns in full, older turns summarised, key facts pinned as structured data, and long-term facts stored separately and retrieved when relevant.'],
      ['Why does sending the full history get expensive quickly?', 'Each turn resends all earlier turns, so total tokens over a conversation grow roughly with the square of its length.'],
    ],
  },
  quiz: [
    { q: 'Sending the full history, total tokens over n turns grow roughly with…', opts: ['n', 'n²', 'log n', 'constant'], a: 1, why: 'Each turn resends all before.' },
    { q: 'An order number mentioned at turn 1 is best kept as…', opts: ['Part of an old summary only', 'A pinned structured fact', 'Nothing', 'A system message to the user'], a: 1, why: 'Never lost.' },
    { q: 'A sliding window keeps…', opts: ['The first turns', 'The last N turns in full', 'Only the rules', 'Random turns'], a: 1, why: 'Recent context.' },
    { q: 'Which should never go into long-term memory?', opts: ['Preferred language', 'Card numbers', 'Blouse size', 'Past order IDs'], a: 1, why: 'Sensitive.' },
    { q: 'Prompt caching works best when…', opts: ['Stable parts come first', 'The question comes first', 'Every prompt is random', 'History is deleted'], a: 0, why: 'Reusable prefix.' },
  ],
  exercise: {
    task: ['Write <code>trim(history, window)</code> returning (older, recent) where recent is the last window items, and <code>budget_ok(parts, limits)</code> returning the names of parts whose token count exceeds its limit.'],
    starter: `def trim(history, window):
    pass


def budget_ok(parts, limits):
    pass


print(trim(["t1", "t2", "t3", "t4", "t5"], 2), budget_ok({"rules": 380, "recent": 1500}, {"rules": 400, "recent": 1200}))`,
    check: `assert trim(["a", "b", "c", "d"], 2) == (["a", "b"], ["c", "d"])
assert trim(["a"], 4) == ([], ["a"])
assert budget_ok({"rules": 380, "recent": 1500}, {"rules": 400, "recent": 1200}) == ["recent"]`,
    solution: `def trim(history, window):
    return history[:-window] if len(history) > window else [], history[-window:]


def budget_ok(parts, limits):
    return [name for name, n in parts.items() if n > limits.get(name, float("inf"))]


print(trim(["t1", "t2", "t3", "t4", "t5"], 2), budget_ok({"rules": 380, "recent": 1500}, {"rules": 400, "recent": 1200}))`,
    hint: 'Slicing with negative indices gives the last items.',
  },
};

// ===================================================================== P5.15
const l15 = {
  id: 'p5-15', title: 'Serving an LLM feature with FastAPI', time: '45 minutes',
  sub: 'An LLM feature becomes a product when it is an API your app can call: validated requests, structured responses, streaming for chat, timeouts and limits, caching for repeated questions, and logs that show cost and latency. FastAPI makes each of these a few lines of Python.',
  plain: 'So far the assistant lived in a notebook. Customers need it behind a counter that is always open: the ShopSense app sends Priya’s question to your server, the server checks it, asks the LLM with the right rules and data, and sends back the answer, quickly and safely, thousands of times an hour. That counter is a FastAPI service.',
  terms: [
    ['Endpoint', 'One address of your API, such as POST /v1/ask (A.01).'],
    ['Request and response models', 'Pydantic classes that define and validate what comes in and goes out (P5.12).'],
    ['Streaming response', 'Sending the answer in chunks as they arrive from the model, for example as server-sent events (P5.09).'],
    ['Cache', 'Stored answers for repeated questions, so the LLM is not called again.'],
    ['Health check', 'A simple endpoint (GET /health) that monitoring uses to see if the service is alive.'],
    ['Observability', 'Logs, metrics and traces: request IDs, latency, tokens and cost for every request.'],
  ],
  learn: ['Wrap an LLM call in a validated FastAPI endpoint', 'Add streaming, timeouts, a per-user limit and a cache', 'Log tokens, cost and latency per request, and test the service without a running server'],
  legend: [[DATA, 'request'], [MODEL, 'service'], [GOOD, 'response'], [SIGNAL, 'cache and logs']],
  steps: [
    {
      lv: 'f', t: 'From notebook to service', b: ['The ShopSense app sends Priya’s question to <b>POST /v1/ask</b> on your server. The server adds the rules, the policy and the order data, calls the LLM, and returns the answer as JSON.', 'The API key, rules and logic live only on the server (A.02).'],
      n: 'The app talks to your API; only your API talks to the LLM.',
      s: { app: Tl('ShopSense app', 0, 1.4, { top: 1, c: 'blue', w: 2.6, d: 1.6, fs: 11 }), api: B('FastAPI\n/v1/ask', 3.8, 1.4, { c: 'teal', w: 2.4, d: 1.8, h: 1.0, fs: 10 }), llm: B('LLM API', 7.6, 1.4, { c: 'violet', w: 2.0, d: 1.6, h: 1.0, fs: 10 }) },
      l: { a: L('app', 'api', { flow: 1 }), b: L('api', 'llm', { flow: 1 }), c: L('llm', 'api', { dash: 1, c: 'green' }), d: L('api', 'app', { dash: 1, c: 'green' }) },
    },
    {
      lv: 'f', t: 'Typed requests and responses', b: ['A Pydantic model defines the request: question (1–1,000 characters), optional order_id, user_id. Another defines the response: answer, sources, needs_human, request_id.', 'Bad requests are rejected with 422 before any money is spent on the LLM.'],
      n: 'Blue: what comes in. Green: what goes out.',
      clear: true,
      s: { rq: Tl('AskRequest\nquestion, order_id,\nuser_id', 0, 1.2, { top: 1, c: 'blue', w: 3.4, d: 2.0, fs: 10.5 }), ep: B('/v1/ask', 4.4, 1.2, { c: 'teal', w: 2.0, d: 1.6, h: 0.9, fs: 10 }), rs: Tl('AskResponse\nanswer, sources,\nneeds_human', 7.8, 1.2, { top: 1, c: 'green', w: 3.4, d: 2.0, fs: 10.5 }) },
      l: { a: L('rq', 'ep', { flow: 1 }), b: L('ep', 'rs', { flow: 1, c: 'green' }) },
    },
    {
      lv: 'i', t: 'Stream the answer', b: ['For chat, a second endpoint streams: FastAPI’s <code>StreamingResponse</code> forwards each chunk from the LLM to the app as it arrives (server-sent events). Priya sees words within half a second (P5.09).', 'Keep the non-streaming endpoint for app features that need the full JSON at once.'],
      n: 'Chunks flow straight through the server to the app.',
      clear: true,
      s: mg(row('c', ['Arriving', 'Thursday.', 'Silk:', '7 days,', 'unworn.'], { x: 0, y: 0, dx: 2.0, c: 'green', w: 1.7, d: 1.3, top: 1, fs: 11 }), {}),
      l: { a: L('c0', 'c1', { flow: 1 }), b: L('c1', 'c2', { flow: 1 }), c: L('c2', 'c3', { flow: 1 }), d: L('c3', 'c4', { flow: 1 }) },
    },
    {
      lv: 'i', t: 'Protect the service', b: ['A <b>timeout</b> on every LLM call (say 15 s) with a polite fallback. A <b>per-user limit</b> (say 10 questions a minute) so one user or bot cannot run up the bill. Async endpoints and a <b>concurrency limit</b> matched to the provider’s rate limit (A.03).', 'Return 429 with a clear message when a user is over their limit.'],
      n: 'Three guards in front of the LLM call.',
      clear: true,
      s: mg(row('g', ['timeout +\nfallback', 'per-user\nlimit', 'concurrency\nlimit'], { x: 0, y: 0, dx: 3.0, c: 'teal', w: 2.6, d: 1.8, top: 1, fs: 11 }), { llm: B('LLM call', 9.6, 0, { c: 'violet', w: 2.0, d: 1.6, h: 1.0, fs: 10 }) }),
      l: { a: L('g0', 'g1', { flow: 1 }), b: L('g1', 'g2', { flow: 1 }), c: L('g2', 'llm', { flow: 1 }) },
    },
    {
      lv: 'a', t: 'Cache repeated questions', b: ['Many questions repeat: "What is the return policy for silk?". Normalise the question (lower case, trim), combine it with the prompt version, and keep the answer for a while (say 1 hour). Personal questions (my order) are not cached across users.', 'If 30% of questions hit the cache, LLM cost and latency for those drop to almost zero.'],
      n: 'Amber: cache. Answers for general questions come straight back.',
      clear: true,
      s: { q: Tl('question', 0, 1.6, { top: 1, c: 'blue', w: 2.2, d: 1.4, fs: 11 }), c: Cy('cache', 3.6, 1.6, { c: 'amber', r: 0.7, h: 0.8, fs: 10 }), h: Tl('hit: answer\nin 5 ms', 7.0, 0, { top: 1, c: 'green', w: 2.6, d: 1.6, fs: 11 }), m: B('miss: call\nthe LLM', 7.0, 3.2, { c: 'violet', w: 2.4, d: 1.6, h: 0.9, fs: 10 }) },
      l: { a: L('q', 'c', { flow: 1 }), b: L('c', 'h', { flow: 1, c: 'green' }), c: L('c', 'm', { flow: 1 }) },
    },
    {
      lv: 'a', t: 'See what the service is doing', b: ['Log for every request: request ID, user, prompt version, model, tokens, cost, latency, cache hit, needs_human. Expose <b>GET /health</b> for monitoring. Dashboards show cost per day, p95 latency and the share handed to humans.', 'Run it with uvicorn; packaging with Docker, deployment and scaling come in Phase 9 (MLOps and LLMOps).'],
      n: 'Each field is logged with every request.',
      clear: true,
      s: mg(row('o', ['request ID', 'tokens +\ncost', 'latency', 'cache hit', 'needs_human'], { x: 0, y: 0, dx: 2.4, c: 'amber', w: 2.0, d: 1.6, top: 1, fs: 11 }), { hc: Tl('GET /health', 4.8, 2.6, { top: 1, c: 'green', w: 2.6, d: 1.4, fs: 11 }) }),
    },
  ],
  math: {
    blocks: [
      { h: 'Cost with a cache', f: 'cost per day = requests × (1 − hit rate) × LLM cost per request' },
      { h: 'Latency with a cache', f: 'average latency = hit rate × cache time + (1 − hit rate) × LLM time' },
    ],
    example: {
      intro: '20,000 questions a day, ₹0.006 per LLM answer, 2.2 s per LLM answer, 5 ms from the cache, 30% hit rate.',
      steps: ['Cost: 20,000 × 0.7 × ₹0.006 = <b>₹84</b> a day (₹120 without the cache).', 'Average latency: 0.3 × 0.005 + 0.7 × 2.2 = <b>1.54 s</b> (2.2 s without).', 'The cache pays off most for the most common questions; measure the hit rate before tuning anything else.'],
    },
  },
  code: {
    scratch: { why: 'A small cache with normalised keys and an expiry time, and the cost and latency effect of different hit rates.', src: `import time

CACHE = {}


def key(question, prompt_version="v3"):
    return prompt_version + "|" + " ".join(question.lower().split())


def cached_answer(question, ttl=3600, now=None):
    now = time.time() if now is None else now
    entry = CACHE.get(key(question))
    return entry["answer"] if entry and now - entry["at"] < ttl else None


def store(question, answer, now=None):
    CACHE[key(question)] = {"answer": answer, "at": time.time() if now is None else now}


store("What is the return policy for silk?", "Silk: exchange within 7 days if unworn.", now=0)
print("same question, different spacing:", cached_answer("what is the   return policy for SILK?", now=60))
print("after two hours (expired):", cached_answer("What is the return policy for silk?", now=7200))
for hit in [0.0, 0.3, 0.6]:
    print(f"hit rate {hit:.0%}: cost ₹{20_000 * (1 - hit) * 0.006:.0f}/day, average latency {hit * 0.005 + (1 - hit) * 2.2:.2f} s")` },
    library: { why: 'The service logic without a web framework: validate a request, check the per-user limit and the cache, call a simulated model, and log tokens, cost and latency for each request.', src: `${SIM}

import re
import time
import uuid

POLICY = "- Silk sarees can be exchanged within 7 days of delivery if unworn, with tags.\\n- Refunds go back to the original payment method within 5 to 7 working days."
client, CACHE, USAGE, LOG = FakeClient(), {}, {}, []


def handle(req):
    rid = uuid.uuid4().hex[:8]; t0 = time.perf_counter()
    q = req.get("question", "").strip()
    if not 1 <= len(q) <= 1000:
        return 422, {"error": "question must be 1-1000 characters", "request_id": rid}
    minute = int(time.time() // 60); n = USAGE.get((req["user_id"], minute), 0) + 1; USAGE[(req["user_id"], minute)] = n
    if n > 3:
        return 429, {"error": "too many questions this minute", "request_id": rid}
    k = " ".join(q.lower().split())
    personal = re.search(r"SS-\\d{4}", q) is not None
    if not personal and k in CACHE:
        LOG.append({"id": rid, "cache": True, "tokens": 0, "cost": 0.0, "ms": (time.perf_counter() - t0) * 1000})
        return 200, {"answer": CACHE[k], "request_id": rid, "cached": True}
    r = client.chat("gpt-4o-mini", [{"role": "system", "content": "Answer only from the policy. Cite."}, {"role": "user", "content": f"Policy:\\n{POLICY}\\n\\nQuestion: {q}"}])
    answer, u = r["choices"][0]["message"]["content"], r["usage"]
    cost = u["prompt_tokens"] * 0.013 / 1000 + u["completion_tokens"] * 0.05 / 1000
    if not personal:
        CACHE[k] = answer
    LOG.append({"id": rid, "cache": False, "tokens": u["prompt_tokens"] + u["completion_tokens"], "cost": cost, "ms": (time.perf_counter() - t0) * 1000})
    return 200, {"answer": answer, "request_id": rid, "cached": False}


for user, q in [("priya", "Can I exchange my silk saree?"), ("arun", "can i exchange my  silk saree?"), ("priya", ""),
                ("priya", "How long does a refund take?"), ("priya", "Refund time?"), ("priya", "Another one")]:
    code, body = handle({"user_id": user, "question": q})
    print(code, {k: v for k, v in body.items() if k != "request_id"})
print(f"log: {len(LOG)} LLM-or-cache answers, {sum(e['cache'] for e in LOG)} from cache, total cost ₹{sum(e['cost'] for e in LOG):.4f}")` },
    prod: { colab: true, why: 'A FastAPI service around the OpenAI library: Pydantic request and response models, a streaming endpoint, a per-user limit, a cache for general questions, a health check and per-request logging, all tested with TestClient (no server needed). Serve it with uvicorn.', src: `${OFFLINE}

import time
import uuid
from typing import Optional

from fastapi import FastAPI, HTTPException
from fastapi.responses import StreamingResponse
from fastapi.testclient import TestClient
from pydantic import BaseModel, Field

POLICY = "- Silk sarees can be exchanged within 7 days of delivery if unworn, with tags.\\n- Orders shipped by Monday reach Coimbatore by Thursday."
SYSTEM = "You are ShopSense support. Answer only from the policy given. Cite the policy."
llm, app = make_client(timeout=15, max_retries=2), FastAPI(title="ShopSense assistant", version="1.0")
CACHE, USAGE, LOG = {}, {}, []


class AskRequest(BaseModel):
    user_id: str
    question: str = Field(min_length=1, max_length=1000)
    order_id: Optional[str] = Field(default=None, pattern=r"^SS-\\d{4}$")


class AskResponse(BaseModel):
    answer: str
    request_id: str
    cached: bool
    needs_human: bool


def guard(user_id):
    key = (user_id, int(time.time() // 60)); USAGE[key] = USAGE.get(key, 0) + 1
    if USAGE[key] > 5:
        raise HTTPException(status_code=429, detail="too many questions this minute")


def messages(q):
    return [{"role": "system", "content": SYSTEM}, {"role": "user", "content": f"Policy:\\n{POLICY}\\n\\nQuestion: {q}"}]


@app.get("/health")
def health():
    return {"status": "ok"}


@app.post("/v1/ask", response_model=AskResponse)
def ask(req: AskRequest):
    guard(req.user_id); rid = uuid.uuid4().hex[:8]; t0 = time.perf_counter()
    key = "v3|" + " ".join(req.question.lower().split())
    if req.order_id is None and key in CACHE:
        LOG.append({"id": rid, "cache": True, "ms": 0}); return AskResponse(answer=CACHE[key], request_id=rid, cached=True, needs_human=False)
    r = llm.chat.completions.create(model=MODEL, messages=messages(req.question), temperature=0.2, max_tokens=200)
    answer = r.choices[0].message.content
    if req.order_id is None: CACHE[key] = answer
    LOG.append({"id": rid, "cache": False, "tokens": r.usage.total_tokens, "ms": round((time.perf_counter() - t0) * 1000, 1)})
    return AskResponse(answer=answer, request_id=rid, cached=False, needs_human="pass it to the team" in answer.lower())


@app.post("/v1/ask/stream")
def ask_stream(req: AskRequest):
    guard(req.user_id)
    def events():
        for chunk in llm.chat.completions.create(model=MODEL, messages=messages(req.question), temperature=0.2, stream=True):
            if chunk.choices and chunk.choices[0].delta.content:
                yield f"data: {chunk.choices[0].delta.content}\\n\\n"
        yield "data: [DONE]\\n\\n"
    return StreamingResponse(events(), media_type="text/event-stream")


client = TestClient(app)
print("health:", client.get("/health").json())
for body in [{"user_id": "priya", "question": "Can I exchange silk sarees?"}, {"user_id": "arun", "question": "can I exchange  SILK sarees?"},
             {"user_id": "priya", "question": ""}, {"user_id": "priya", "question": "When will my order reach Coimbatore?", "order_id": "SS-1042"}]:
    r = client.post("/v1/ask", json=body)
    print(r.status_code, r.json() if r.status_code == 200 else r.json()["detail"][0]["msg"] if r.status_code == 422 else r.json())
s = client.post("/v1/ask/stream", json={"user_id": "kavya", "question": "When do orders reach Coimbatore?"})
print("streamed events:", s.text.count("data:"), "| first:", s.text.split("\\n\\n")[0])
print("log:", LOG)
print("serve for real with: uvicorn main:app --reload  (then open /docs)")` },
  },
  industry: {
    when: ['Any LLM feature used by an app, website or another service.'],
    baseline: 'FastAPI with Pydantic models, a streaming endpoint for chat, timeouts and retries on the LLM client, a per-user limit, a cache for general questions, a health check, structured logs with request IDs, tokens, cost and latency.',
    tools: ['FastAPI, Pydantic, uvicorn', 'Redis for caching and rate limits', 'OpenTelemetry, Langfuse or similar for LLM tracing', 'Docker and a cloud platform (Phase 9)'],
    tradeoffs: ['Caching cuts cost and latency but can serve stale answers when policies change: include the prompt and policy version in the cache key.', 'Strict per-user limits protect cost but can frustrate heavy legitimate users; tune with data.'],
    failures: ['Calling the LLM from the mobile app directly.', 'No timeout: one slow provider call ties up a worker.', 'Caching personal answers and showing them to another user.', 'No logging of tokens and cost per request.'],
    shopsense: 'The ShopSense assistant runs as a FastAPI service: about 30% of questions are answered from a cache keyed by question and policy version, chat replies stream within 0.6 s, and every request logs tokens, cost and latency to a dashboard Kavya and David both watch.',
    interview: [
      ['How would you put an LLM feature into production?', 'Behind your own API (for example FastAPI) with typed requests and responses, the key on the server, timeouts, retries and fallbacks, rate limits, caching, streaming for chat, and logging of tokens, cost and latency per request.'],
      ['What should a cache key for LLM answers include?', 'The normalised question plus everything that changes the answer: prompt version, model, policy or data version; and never personal data shared across users.'],
    ],
  },
  quiz: [
    { q: 'Where should the LLM API key live in this design?', opts: ['In the mobile app', 'In the FastAPI service’s environment', 'In the request body', 'In the cache'], a: 1, why: 'Server side (A.02).' },
    { q: 'A request with an empty question gets…', opts: ['200', '422 from validation', '500', 'A cached answer'], a: 1, why: 'Pydantic rejects it.' },
    { q: '30% hit rate, 20,000 questions, ₹0.006 each: daily LLM cost ≈', opts: ['₹120', '₹84', '₹36', '₹6'], a: 1, why: '20,000 × 0.7 × 0.006.' },
    { q: 'Which should not be cached across users?', opts: ['Silk return policy', 'Refund timelines', '"Where is my order SS-1042?"', 'Store hours'], a: 2, why: 'Personal data.' },
    { q: 'GET /health is used for…', opts: ['Answering customers', 'Monitoring whether the service is alive', 'Streaming', 'Billing'], a: 1, why: 'Liveness checks.' },
  ],
  exercise: {
    task: ['Write <code>cache_key(question, version)</code> (lower case, collapse spaces, prefix "version|") and <code>daily_cost(requests, hit_rate, cost_per_call)</code>.'],
    starter: `def cache_key(question, version):
    pass


def daily_cost(requests, hit_rate, cost_per_call):
    pass


print(cache_key("  What is the RETURN   policy? ", "v3"), daily_cost(20000, 0.3, 0.006))`,
    check: `assert cache_key("  What is the RETURN   policy? ", "v3") == "v3|what is the return policy?"
assert abs(daily_cost(20000, 0.3, 0.006) - 84) < 1e-9 and daily_cost(100, 1.0, 1.0) == 0`,
    solution: `def cache_key(question, version):
    return version + "|" + " ".join(question.lower().split())


def daily_cost(requests, hit_rate, cost_per_call):
    return requests * (1 - hit_rate) * cost_per_call


print(cache_key("  What is the RETURN   policy? ", "v3"), daily_cost(20000, 0.3, 0.006))`,
    hint: 'str.split() with no argument collapses any run of spaces.',
  },
};

export default [l13, l14, l15];
