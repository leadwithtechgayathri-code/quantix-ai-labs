import { B, Tl, T, L, Cy, row, bars, mg } from '../kit.js';

const DATA = '#c4cdfb', GOOD = '#c1e4b1', BAD = '#ffc4b1', SIGNAL = '#fddf98', MODEL = '#d9cafb';

// ===================================================================== S.01
const s01 = {
  id: 's-01', title: 'Loops, state and decisions: how a program follows a process', time: '35 minutes',
  sub: 'Before an AI can follow a process, a program has to. This bridge lesson shows how software walks through the steps of a ShopSense order: it remembers where it is (state), allows only the moves that make sense (transitions), and keeps going after timeouts and crashes (retries and saved state). Agents in Phase 8 are built on exactly these ideas.',
  plain: 'Think of a courier’s job card for one parcel: placed, packed, shipped, delivered. The card always shows the current stage, nobody can mark a parcel “delivered” before it is “shipped”, and if the courier’s phone dies, the card still says where the parcel is. A program that follows a process is that job card, written in code.',
  terms: [
    ['Process', 'A fixed series of steps with a start and an end, such as handling one order.'],
    ['State', 'Where the process is right now, stored somewhere, for example “packed”.'],
    ['Transition', 'An allowed move from one state to another, triggered by an event such as “ship”.'],
    ['State machine', 'A list of states plus the transitions allowed between them.'],
    ['Retry with backoff', 'Trying a failed call again after waiting longer each time.'],
    ['Resume', 'Restarting from the last saved state after a crash, without redoing finished steps.'],
  ],
  learn: ['Describe an order as states and the events that move it between them', 'Refuse moves that do not make sense from the current state', 'Retry a slow service with backoff, and resume a process from saved state after a crash'],
  legend: [[SIGNAL, 'event'], [DATA, 'state'], [GOOD, 'allowed'], [BAD, 'refused or failed'], [MODEL, 'saved record']],
  steps: [
    {
      lv: 'f', t: 'An order is a series of steps', b: ['Every ShopSense order goes through the same stages: placed, packed, shipped, delivered. Each stage is a <b>state</b>. Writing them down is the first step to automating a process.', 'At any moment the order is in exactly one state.'],
      n: 'Four states of one order, left to right.',
      s: mg(row('s', ['placed', 'packed', 'shipped', 'delivered'], { x: 0, y: 0, dx: 3.0, c: 'blue', w: 2.2, d: 1.6, top: 1, fs: 11 }), {}),
      l: { a: L('s0', 's1', { flow: 1 }), b: L('s1', 's2', { flow: 1 }), c: L('s2', 's3', { flow: 1 }) },
    },
    {
      lv: 'f', t: 'Events move the order forward', b: ['An <b>event</b> such as “pack” or “ship” moves the order to the next state. The rules are a small table: from <i>placed</i>, “pack” leads to <i>packed</i>; from <i>packed</i>, “ship” leads to <i>shipped</i>.', 'This table of states and allowed moves is called a <b>state machine</b>.'],
      n: 'Amber: the events written on each arrow.',
      s: {
        e0: T('pack', 1.5, -0.9, { z: 0.1, fs: 11, b: 1, c: 'amber' }), e1: T('ship', 4.5, -0.9, { z: 0.1, fs: 11, b: 1, c: 'amber' }), e2: T('deliver', 7.5, -0.9, { z: 0.1, fs: 11, b: 1, c: 'amber' }),
      },
    },
    {
      lv: 'i', t: 'Refuse moves that make no sense', b: ['A customer clicks “cancel” on an order that has already shipped. There is no row for (shipped, cancel) in the table, so the program <b>refuses</b> instead of creating a confused order.', 'Checking the current state before acting prevents a whole class of bugs, and later stops an AI agent from doing impossible things.'],
      n: 'Coral: “cancel” is not allowed from shipped.',
      warn: true,
      s: {
        x: Tl('cancel?\nrefused', 6.0, 2.6, { top: 1, c: 'coral', w: 2.2, d: 1.4, fs: 10 }),
      },
      l: { d: L('s2', 'x', { dash: 1, c: 'coral' }) },
    },
    {
      lv: 'i', t: 'Store “where am I” outside the program', b: ['After every step, the program writes the state to a database row: <code>SS-4400 · shipped · step 2</code>. The program itself can stop at any time; the row remembers.', 'This is the difference between a script that runs once and a process that can last days.'],
      n: 'Violet: the saved record for this order.',
      s: { db: Cy('saved:\nshipped,\nstep 2', 9.6, 3.8, { c: 'violet', r: 1.1, h: 1.2, fs: 10 }) },
      l: { e: L('s2', 'db', { dash: 1, c: 'violet' }) },
    },
    {
      lv: 'a', t: 'Slow services: retry with backoff', b: ['Booking the courier sometimes times out. Retrying at once, again and again, makes an overloaded service worse. Instead wait 0.5 s, then 1 s, then 2 s: <b>exponential backoff</b>. After a few tries, stop and hand the order to a person.', 'In the code, the courier answers on the third try.'],
      n: 'Bars: wait before each retry, doubling each time.',
      clear: true,
      s: mg(bars('w', [0.5, 1, 2, 4].map((v) => v * 0.8 + 0.2), { x: 0, y: 0, dx: 1.4, c: 'amber', w: 0.9, d: 0.9, labels: ['0.5 s', '1 s', '2 s', '4 s'] }), {
        ok: Tl('try 3:\npickup booked', 7.0, 0, { top: 1, c: 'green', w: 2.6, d: 1.6, fs: 10 }),
        stop: Tl('still failing\nafter 4 tries:\nhand off', 7.0, 2.4, { top: 1, c: 'coral', w: 2.6, d: 1.8, fs: 10 }),
      }),
    },
    {
      lv: 'a', t: 'Crash in the middle? Resume', b: ['The worker crashes after “ship”. On restart it reads the saved row (shipped, step 2) and continues with “deliver”, without packing or shipping again.', 'Saving after each step, inside a database transaction, makes the process safe to restart. Agent frameworks call this a <b>checkpoint</b> (P8.09).'],
      n: 'Done steps are skipped; work resumes from the saved step.',
      clear: true,
      s: mg(row('r', ['pack\ndone', 'ship\ndone', 'crash', 'deliver\nresumed'], { x: 0, y: 0, dx: 3.0, c: 'green', w: 2.2, d: 1.6, top: 1, fs: 10.5 }), { r2: { c: 'coral' }, r3: { c: 'blue' } }, {
        db: Cy('saved:\nstep 2', 4.5, 3.2, { c: 'violet', r: 0.9, h: 1.0, fs: 10 }),
      }),
      l: { a: L('r0', 'r1', { flow: 1 }), b: L('r1', 'r2', { flow: 1, c: 'coral' }), c: L('db', 'r3', { flow: 1, c: 'violet' }) },
    },
  ],
  math: {
    blocks: [
      { h: 'Backoff wait', f: 'wait(n) = base × 2ⁿ        n = 0, 1, 2…  (often plus a little random “jitter”)' },
      { h: 'Total wait before giving up', f: 'base × (2ᴺ − 1)        for N retries' },
      { h: 'Chance that all tries fail', f: 'pᴺ        if each try fails independently with probability p' },
    ],
    example: {
      intro: 'The courier API times out on 20% of calls (p = 0.2). ShopSense retries up to N = 4 times with base 0.5 s.',
      steps: ['Waits: 0.5, 1, 2, 4 s; worst case total 0.5 × (2⁴ − 1) = <b>7.5 s</b>.', 'All four fail: 0.2⁴ = 0.0016, about <b>1 in 625</b> orders needs a person.', 'Without retries, 1 in 5 orders would need a person. (Real failures are often not independent: when the courier is down, every try fails; that is why we also stop and alert.)'],
    },
  },
  code: {
    scratch: { why: 'A state machine in a dictionary: allowed (state, event) pairs move the order forward; anything else is refused.', src: `# An order as a process: states, and the events allowed to move between them
TRANSITIONS = {
    ("placed", "pack"): "packed", ("packed", "ship"): "shipped", ("shipped", "deliver"): "delivered",
    ("delivered", "request_exchange"): "exchange_requested", ("placed", "cancel"): "cancelled",
}
state = "placed"
for event in ["pack", "ship", "cancel", "deliver", "request_exchange"]:
    nxt = TRANSITIONS.get((state, event))
    if nxt is None:
        print(f"{state:20} + {event:16} -> refused (not allowed from {state})")
        continue
    print(f"{state:20} + {event:16} -> {nxt}")
    state = nxt` },
    library: { why: 'Retries with exponential backoff, then a crash in the middle of the process and a resume from the saved state.', src: `import json, random

TRANSITIONS = {("placed", "pack"): "packed", ("packed", "ship"): "shipped", ("shipped", "deliver"): "delivered"}
saved = {}                                                        # stands in for a database row


def save(order_id, state, step):
    saved[order_id] = json.dumps({"state": state, "step": step})  # write after every step


def call_courier(attempt, fail_first=2):
    if attempt < fail_first:
        raise TimeoutError("courier API did not answer in 2 s")
    return "pickup booked"


def ship_with_retries(max_tries=4):
    for attempt in range(max_tries):
        try:
            return call_courier(attempt), attempt + 1
        except TimeoutError as e:
            wait = 0.5 * 2 ** attempt                              # exponential backoff: 0.5 s, 1 s, 2 s...
            print(f"   try {attempt + 1}: {e}; wait {wait:.1f} s and retry")
    raise RuntimeError("courier still down: hand off to a person")


result, tries = ship_with_retries()
print(f"courier: {result} after {tries} tries")

# a crash in the middle: the saved state tells us where to resume
plan = ["pack", "ship", "deliver"]
state = "placed"
for i, ev in enumerate(plan):
    if i == 2 and "crashed" not in saved:
        saved["crashed"] = True
        print("   ...worker crashed before 'deliver'")
        break
    state = TRANSITIONS[(state, ev)]; save("SS-4400", state, i + 1)
row = json.loads(saved["SS-4400"])
print("restart reads saved state:", row)
for ev in plan[row["step"]:]:
    row["state"] = TRANSITIONS[(row["state"], ev)]
print("resumed and finished in state:", row["state"])` },
    prod: { colab: true, why: 'The production pattern: each workflow’s state lives in a database table (SQLite here), written in one transaction per step, so a restart resumes exactly where the last run stopped and running again does nothing twice.', src: `import sqlite3, json

db = sqlite3.connect(":memory:")                                 # a real database table holds each workflow's state
db.execute("CREATE TABLE workflow (id TEXT PRIMARY KEY, state TEXT, step INTEGER, history TEXT)")
STEPS = [("pack", "packed"), ("ship", "shipped"), ("deliver", "delivered")]


def run(order_id, crash_at=None):
    row = db.execute("SELECT state, step, history FROM workflow WHERE id = ?", (order_id,)).fetchone()
    state, step, hist = row if row else ("placed", 0, "[]")
    hist = json.loads(hist)
    for i in range(step, len(STEPS)):
        if i == crash_at:
            raise SystemExit(f"crash before step {i + 1}")
        event, state = STEPS[i]
        hist.append(event)
        with db:                                                  # one transaction per step: all or nothing
            db.execute("INSERT OR REPLACE INTO workflow VALUES (?, ?, ?, ?)", (order_id, state, i + 1, json.dumps(hist)))
    return state, hist


try:
    run("SS-4400", crash_at=2)
except SystemExit as e:
    print("first run:", e, "| saved:", db.execute("SELECT * FROM workflow").fetchone())
print("second run resumes:", run("SS-4400"))
print("third run does nothing new:", run("SS-4400"))` },
  },
  industry: {
    when: ['Any process that takes more than one step or lasts longer than one request: orders, payments, exchanges, onboarding.', 'Anything that calls slow or unreliable services.'],
    baseline: 'Write the states and allowed transitions as a table, store the current state in a database, save after every step, retry slow calls with backoff and a limit, and hand off to a person when retries run out.',
    tools: ['A database table for workflow state (PostgreSQL, SQLite)', 'Workflow engines: Temporal, AWS Step Functions', 'Retry helpers: tenacity (Python)'],
    tradeoffs: ['Saving after every step is slower, but makes crashes harmless.', 'More retries rescue more requests but make the customer wait longer.'],
    failures: ['Keeping state only in memory, so a restart loses every order in progress.', 'Retrying forever and overloading a service that is already struggling.', 'Allowing impossible moves, such as cancelling a delivered order.'],
    shopsense: 'ShopSense’s exchange process is a state machine stored in PostgreSQL; the sale-night worker crash in 2025 lost no exchanges because every step was saved.',
    interview: [
      ['What is a state machine and why use one?', 'A set of states and allowed transitions. It makes the current position explicit and blocks invalid moves.'],
      ['Why exponential backoff instead of immediate retries?', 'Immediate retries pile more load onto a failing service; waiting longer each time gives it room to recover.'],
    ],
  },
  quiz: [
    { q: 'What is the “state” of an order?', opts: ['Its price', 'Where it is in the process right now', 'The customer’s city', 'The courier’s name'], a: 1, why: 'For example “packed”.' },
    { q: 'A shipped order receives “cancel”, and the table has no such row. What should happen?', opts: ['Cancel anyway', 'Refuse the move', 'Mark it delivered', 'Crash'], a: 1, why: 'Only allowed transitions run.' },
    { q: 'Why save the state in a database after every step?', opts: ['To make the program faster', 'So a restart can resume where it stopped', 'Databases need data', 'To save memory'], a: 1, why: 'The program can die; the row remembers.' },
    { q: 'Backoff waits with base 1 s for the first three retries are…', opts: ['1, 1, 1 s', '1, 2, 4 s', '1, 3, 5 s', '3, 2, 1 s'], a: 1, why: 'Doubling each time.' },
    { q: 'After all retries fail, the best action is…', opts: ['Retry forever', 'Hand off to a person and alert', 'Delete the order', 'Mark it done'], a: 1, why: 'Stop and escalate.' },
  ],
  exercise: {
    task: ['Write <code>next_state(state, event, transitions)</code>: return the new state if <code>(state, event)</code> is in <code>transitions</code>; otherwise raise <code>ValueError</code>.'],
    starter: `def next_state(state, event, transitions):
    pass


T = {("placed", "pack"): "packed", ("packed", "ship"): "shipped"}
print(next_state("placed", "pack", T))`,
    check: `T = {("placed", "pack"): "packed", ("packed", "ship"): "shipped"}
assert next_state("placed", "pack", T) == "packed"
assert next_state("packed", "ship", T) == "shipped"
try:
    next_state("placed", "ship", T)
    raise AssertionError("should refuse")
except ValueError:
    pass`,
    solution: `def next_state(state, event, transitions):
    if (state, event) not in transitions:
        raise ValueError(f"{event} not allowed from {state}")
    return transitions[(state, event)]


T = {("placed", "pack"): "packed", ("packed", "ship"): "shipped"}
print(next_state("placed", "pack", T))`,
    hint: 'Look up the pair in the dictionary; raise if it is missing.',
  },
};

// ===================================================================== S.02
const s02 = {
  id: 's-02', title: 'Calling other systems safely: tools, JSON and errors', time: '35 minutes',
  sub: 'An agent acts by calling functions and APIs, which Phase 8 calls tools. This recap brings together what Bridge A and P5.12–P5.13 taught: a tool has clear inputs and outputs, its arguments are checked before anything happens, errors come back as useful data, and an action that changes something must be safe to retry.',
  plain: 'A good shop counter has a form: order number, amount, reason. The clerk checks the form before doing anything, explains clearly what is wrong (“the order number is missing”), and stamps a receipt number so the same request is never paid twice, even if the customer hands it over again.',
  terms: [
    ['Tool', 'A function or API an agent can call, with a name, inputs and an output.'],
    ['JSON schema', 'A description of the fields a call needs and their types.'],
    ['Validation', 'Checking the arguments before running the tool.'],
    ['Actionable error', 'An error that says what went wrong and what to do next.'],
    ['Read vs write', 'Reading changes nothing; writing changes data, sends messages or moves money.'],
    ['Idempotency key', 'A unique id sent with a write so that repeating it does the work only once.'],
    ['Recap', 'HTTP and JSON (A.01), structured outputs (P5.12), function calling (P5.13).'],
  ],
  learn: ['Write a tool that returns results and errors as data', 'Validate arguments against a schema before calling anything', 'Make a write safe to retry with an idempotency key'],
  legend: [[SIGNAL, 'request'], [DATA, 'tool'], [GOOD, 'success'], [BAD, 'error'], [MODEL, 'check']],
  steps: [
    {
      lv: 'f', t: 'A tool is a function with a clear job', b: ['<code>change_address(order_id, address)</code> does one thing. It takes two inputs and returns a small result: <code>{"ok": true, "message": …}</code>.', 'An agent will choose and call such tools by name, so each one needs a clear name, inputs and output.'],
      n: 'Inputs in, a small JSON result out.',
      s: {
        i: Tl('order_id\naddress', 0, 1.0, { top: 1, c: 'amber', w: 2.4, d: 1.6, fs: 10.5 }),
        t: B('change_address', 4.0, 1.0, { c: 'blue', w: 3.0, d: 1.6, h: 0.9, fs: 10 }),
        o: Tl('{"ok": true,\n"message": …}', 8.6, 1.0, { top: 1, c: 'green', w: 2.8, d: 1.6, fs: 10 }),
      },
      l: { a: L('i', 't', { flow: 1 }), b: L('t', 'o', { flow: 1 }) },
    },
    {
      lv: 'f', t: 'Errors are answers too', b: ['When the order has already shipped, the tool does not crash. It returns <code>{"ok": false, "error": "already_shipped", "hint": "ask the courier to redirect"}</code>.', 'An error with a reason and a hint lets the caller, a person or an agent, decide what to do next.'],
      n: 'Coral: an error that explains itself.',
      s: { e: Tl('{"ok": false,\n"error":\n"already_shipped",\n"hint": …}', 8.6, 3.4, { top: 1, c: 'coral', w: 3.4, d: 2.4, fs: 9.5 }) },
      l: { c: L('t', 'e', { flow: 1, c: 'coral' }) },
    },
    {
      lv: 'i', t: 'Check the arguments first', b: ['A schema says: <code>order_id</code> is a required string, <code>amount</code> a required integer. Before anything runs, the call is checked: <code>"amount": "6400"</code> (text, not a number) and a missing <code>order_id</code> are rejected with clear messages.', 'Models sometimes produce wrong arguments; validation catches them before damage is done.'],
      n: 'Violet: the check stands between request and tool.',
      clear: true,
      s: {
        r: Tl('{"amount": "6400"}', 0, 1.0, { top: 1, c: 'amber', w: 2.8, d: 1.4, fs: 10 }),
        v: B('schema\ncheck', 4.2, 1.0, { c: 'violet', w: 2.2, d: 1.6, h: 0.9, fs: 10 }),
        x: Tl('missing order_id;\namount must be int', 8.0, 1.0, { top: 1, c: 'coral', w: 3.2, d: 1.6, fs: 9.5 }),
        t: B('refund tool\n(not called)', 4.2, 4.0, { c: 'slate', w: 2.4, d: 1.6, h: 0.9, fs: 9.5 }),
      },
      l: { a: L('r', 'v', { flow: 1 }), b: L('v', 'x', { flow: 1, c: 'coral' }), c: L('v', 't', { dash: 1, c: 'muted' }) },
    },
    {
      lv: 'i', t: 'Reading is safe; writing is not', b: ['<b>Read</b> tools (get an order, search a policy) change nothing; calling them twice is harmless. <b>Write</b> tools (change an address, start an exchange, refund) change the world.', 'Label every tool as read or write. Phase 8 will give write tools extra checks and, for money, a human approval.'],
      n: 'Green: reads. Coral: writes.',
      clear: true,
      s: mg(row('r', ['get_order', 'search_policy'], { x: 0, y: 0, dx: 3.0, c: 'green', w: 2.6, d: 1.4, top: 1, fs: 10 }), row('w', ['change_address', 'start_exchange', 'refund'], { x: 0, y: 2.6, dx: 3.0, c: 'coral', w: 2.6, d: 1.4, top: 1, fs: 10 }), {
        tr: T('read: safe to repeat', 7.2, 0.6, { z: 0.1, fs: 11, b: 1, c: 'green' }), tw: T('write: changes things', 10.0, 3.2, { z: 0.1, fs: 11, b: 1, c: 'coral' }),
      }),
    },
    {
      lv: 'a', t: 'A lost reply, a second payment?', b: ['ShopSense sends a refund. The payment server makes it, but the reply is lost on the network. The caller sees a timeout and retries. Without protection, the customer is refunded twice.', 'Timeouts do not tell you whether the work happened.'],
      n: 'The refund happened; only the reply was lost.',
      warn: true,
      clear: true,
      s: {
        c: B('ShopSense', 0, 1.0, { c: 'blue', w: 2.4, d: 1.6, h: 0.9, fs: 10 }),
        p: B('payment\nserver', 6.0, 1.0, { c: 'slate', w: 2.4, d: 1.6, h: 0.9, fs: 10 }),
        r1: Tl('refund #1\nmade', 10.2, 0.2, { top: 1, c: 'green', w: 2.2, d: 1.4, fs: 10 }),
        r2: Tl('refund #2\nmade again', 10.2, 2.4, { top: 1, c: 'coral', w: 2.2, d: 1.4, fs: 10 }),
        tm: T('timeout → retry', 3.4, -0.6, { z: 0.1, fs: 11, b: 1, c: 'coral' }),
      },
      l: { a: L('c', 'p', { flow: 1 }), b: L('p', 'r1', { flow: 1 }), d: L('p', 'r2', { flow: 1, c: 'coral' }) },
    },
    {
      lv: 'a', t: 'Idempotency keys: do it once', b: ['Send a unique key with the write: <code>Idempotency-Key: SS-2210-refund-1</code>. The server remembers keys it has seen; a retry with the same key returns the first result instead of paying again.', 'Payment APIs support this header. Every write tool an agent can retry should accept such a key.'],
      n: 'Same key on retry: the server returns the first refund.',
      s: {
        r2: Tl('same key:\n"already done"\nR001', 10.2, 2.4, { top: 1, c: 'green', w: 2.4, d: 1.8, fs: 10 }),
        tm: T('retry with the same key', 3.4, -0.6, { z: 0.1, fs: 11, b: 1, c: 'green' }),
      },
      l: { d: L('p', 'r2', { flow: 1, c: 'green' }) },
    },
  ],
  math: {
    blocks: [
      { h: 'Duplicates without a key', f: 'expected duplicates ≈ writes × P(reply lost) × P(retry)' },
      { h: 'With an idempotency key', f: 'duplicates = 0        (the server stores each key with its result)' },
    ],
    example: {
      intro: 'ShopSense issues 4,000 refunds on sale weekend. 0.5% of replies are lost, and the client always retries.',
      steps: ['4,000 × 0.005 × 1 = <b>20 double refunds</b>.', 'Average refund ₹2,500: about <b>₹50,000</b> paid out twice.', 'With idempotency keys: <b>0</b> duplicates, for one extra header and one stored key per refund.'],
    },
  },
  code: {
    scratch: { why: 'A tool that returns success and errors as data, with a reason and a hint, so the caller can decide what to do next.', src: `# A tool is a function with clear inputs and outputs; errors come back as data the caller can act on
ORDERS = {"SS-4400": {"status": "packed"}, "SS-5120": {"status": "shipped"}}


def change_address(order_id, address):
    if order_id not in ORDERS:
        return {"ok": False, "error": "order_not_found", "hint": "check the order number"}
    if ORDERS[order_id]["status"] != "packed":
        return {"ok": False, "error": "already_shipped", "hint": "ask the courier to redirect instead"}
    return {"ok": True, "message": f"address changed to {address}"}


for args in [{"order_id": "SS-4400", "address": "Adyar"}, {"order_id": "SS-5120", "address": "Adyar"}, {"order_id": "SS-9999", "address": "Adyar"}]:
    print(args["order_id"], "->", change_address(**args))` },
    library: { why: 'A small schema check (required fields, types, unknown fields) and a refund that is safe to retry because it remembers idempotency keys.', src: `import json

SCHEMA = {"order_id": (str, True), "amount": (int, True), "reason": (str, False)}


def validate(args, schema):
    errors = [f"missing '{k}'" for k, (t, req) in schema.items() if req and k not in args]
    errors += [f"'{k}' must be {schema[k][0].__name__}, got {type(v).__name__}" for k, v in args.items() if k in schema and not isinstance(v, schema[k][0])]
    errors += [f"unknown field '{k}'" for k in args if k not in schema]
    return errors


for raw in ['{"order_id": "SS-2210", "amount": 6400}', '{"order_id": "SS-2210", "amount": "6400"}', '{"amount": 6400, "note": "urgent"}']:
    print(raw, "->", validate(json.loads(raw), SCHEMA) or "valid")

# idempotency: a retried request must not pay twice
paid = {}


def refund(order_id, amount, idempotency_key):
    if idempotency_key in paid:
        return {"ok": True, "message": "already done", "refund_id": paid[idempotency_key]}
    paid[idempotency_key] = f"R{len(paid) + 1:03d}"
    return {"ok": True, "message": f"refunded Rs {amount}", "refund_id": paid[idempotency_key]}


key = "SS-2210-refund-1"
print(refund("SS-2210", 6400, key))
print(refund("SS-2210", 6400, key), "<- the network timed out and the call was retried")
print("refunds actually issued:", len(paid))` },
    prod: { colab: true, why: 'The production tools: Pydantic validates arguments before any call, and an HTTP client retries a timed-out refund with the same Idempotency-Key header, so the payment server pays once (a mock server stands in; no network needed).', src: `import httpx
from pydantic import BaseModel, Field, ValidationError


class RefundArgs(BaseModel):
    order_id: str = Field(pattern=r"^SS-\\d{4}$")
    amount: int = Field(gt=0, le=50_000)


try:
    RefundArgs(order_id="2210", amount=-5)
except ValidationError as e:
    print("rejected before calling anything:", [err["msg"] for err in e.errors()])

issued, calls = {}, {"n": 0}


def payments_api(request):                                       # a payment server that sometimes times out
    calls["n"] += 1
    key = request.headers["Idempotency-Key"]
    if key not in issued:
        issued[key] = f"R{len(issued) + 1:03d}"
    if calls["n"] == 1:
        raise httpx.ReadTimeout("no answer", request=request)   # the refund WAS made, but the reply was lost
    return httpx.Response(200, json={"refund_id": issued[key]})


client = httpx.Client(transport=httpx.MockTransport(payments_api), base_url="https://pay.example")
args = RefundArgs(order_id="SS-2210", amount=6400)
for attempt in range(3):
    try:
        r = client.post("/refunds", json=args.model_dump(), headers={"Idempotency-Key": f"{args.order_id}-refund-1"}, timeout=2)
        print(f"attempt {attempt + 1}: {r.json()}"); break
    except httpx.ReadTimeout:
        print(f"attempt {attempt + 1}: timeout, retrying with the same idempotency key")
print("refunds issued by the server:", len(issued))` },
  },
  industry: {
    when: ['Any code, or any AI, that calls another system.', 'Every write that might be retried: payments, messages, bookings.'],
    baseline: 'Give each tool a clear name and schema, validate arguments, return errors with a reason and a hint, label tools read or write, and send an idempotency key with every write.',
    tools: ['Pydantic for schemas and validation', 'JSON Schema (used by function calling, P5.13)', 'Idempotency-Key headers on payment APIs (for example Stripe, Razorpay)'],
    tradeoffs: ['Strict validation rejects some calls a looser check would accept, but it fails safely.', 'Storing idempotency keys costs a little storage and a lookup per write.'],
    failures: ['Throwing raw exceptions with stack traces at the caller instead of a clear error.', 'Retrying writes without a key and paying or messaging twice.', 'Treating a timeout as “it failed” when the work may have happened.'],
    shopsense: 'ShopSense’s refund service rejects any write without an idempotency key; sale-night double refunds dropped to zero after this change.',
    interview: [
      ['What is idempotency and why does it matter for retries?', 'Doing an operation several times has the same effect as doing it once. It makes retries after timeouts safe.'],
      ['How should a tool report an error to an agent?', 'As structured data with a short code, a readable reason and a suggested next step, not a stack trace.'],
    ],
  },
  quiz: [
    { q: 'Which is a write tool?', opts: ['get_order', 'search_policy', 'refund', 'list_products'], a: 2, why: 'Money leaves ShopSense.' },
    { q: 'Why validate arguments before calling a tool?', opts: ['To make it faster', 'To catch wrong or missing inputs before anything happens', 'Because JSON needs it', 'To log the call'], a: 1, why: 'Fail safely, early.' },
    { q: 'A good tool error contains…', opts: ['A stack trace', 'A reason and a hint for what to do next', 'Nothing', 'The whole database'], a: 1, why: 'Actionable.' },
    { q: 'A refund call times out. What do you know?', opts: ['It failed', 'It succeeded', 'You do not know whether it happened', 'The server is down'], a: 2, why: 'Only the reply is missing.' },
    { q: 'An idempotency key makes a retried write…', opts: ['Happen twice', 'Happen only once', 'Faster', 'Free'], a: 1, why: 'The server returns the first result.' },
  ],
  exercise: {
    task: ['Write <code>validate(args, schema)</code>: <code>schema</code> maps a field to <code>(type, required)</code>. Return a list of messages: <code>missing \'x\'</code> for each required field not in <code>args</code>, and <code>\'x\' must be int</code> (using the type’s name) for each field with the wrong type. Return an empty list when valid.'],
    starter: `def validate(args, schema):
    pass


print(validate({"amount": "5"}, {"order_id": (str, True), "amount": (int, True)}))`,
    check: `S = {"order_id": (str, True), "amount": (int, True), "note": (str, False)}
assert validate({"order_id": "SS-1", "amount": 5}, S) == []
r = validate({"amount": "5"}, S)
assert "missing 'order_id'" in r and "'amount' must be int" in r and len(r) == 2
assert validate({"order_id": "SS-1", "amount": 5, "note": 3}, S) == ["'note' must be str"]`,
    solution: `def validate(args, schema):
    errors = [f"missing '{k}'" for k, (t, req) in schema.items() if req and k not in args]
    errors += [f"'{k}' must be {schema[k][0].__name__}" for k, v in args.items() if k in schema and not isinstance(v, schema[k][0])]
    return errors


print(validate({"amount": "5"}, {"order_id": (str, True), "amount": (int, True)}))`,
    hint: 'Two list comprehensions: one for missing required fields, one for wrong types; <code>t.__name__</code> gives "int".',
  },
};

// ===================================================================== S.03
const s03 = {
  id: 's-03', title: 'Systems in boxes and arrows: client, API, database, cache and queue', time: '40 minutes',
  sub: 'System design starts with a simple drawing: boxes for the parts, arrows for who talks to whom. This lesson names the five boxes almost every product uses, shows them on ShopSense’s checkout, and asks two questions you will reuse for agents: should this answer now or in the background, and what breaks if one box fails?',
  plain: 'A busy restaurant: customers (clients) order from a waiter (the API), the kitchen keeps ingredients in a store room (the database), popular dishes are kept warm at the counter (the cache), and big catering orders go on a ticket rail for the kitchen to work through (the queue). If there is only one chef, everything stops when the chef is ill.',
  terms: [
    ['Client', 'The app or website the customer uses.'],
    ['API server', 'The backend that receives requests, applies rules and replies.'],
    ['Database', 'Where lasting data lives: orders, customers, stock.'],
    ['Cache', 'A fast copy of frequently read data, kept in memory.'],
    ['Queue', 'A waiting line of jobs that background workers process one by one.'],
    ['Bottleneck', 'The slowest part, which limits the whole system.'],
    ['Single point of failure', 'A part whose failure stops everything.'],
  ],
  learn: ['Name the client, API, database, cache and queue, and what each does', 'Decide whether work should answer now or run as a background job', 'Find the bottleneck and the single points of failure in a diagram'],
  legend: [[SIGNAL, 'request'], [DATA, 'service'], [MODEL, 'storage'], [GOOD, 'fast path'], [BAD, 'risk']],
  steps: [
    {
      lv: 'f', t: 'Client, API, database', b: ['Priya taps “check order status” in the ShopSense app (<b>client</b>). The app sends a request to the <b>API server</b>, which reads the order from the <b>database</b> and replies.', 'Three boxes, two arrows: the most common system in the world.'],
      n: 'The basic request path.',
      s: {
        c: Tl('app\n(client)', 0, 1.2, { top: 1, c: 'amber', w: 2.4, d: 1.6, fs: 10.5 }),
        a: B('API\nserver', 4.2, 1.2, { c: 'blue', w: 2.4, d: 1.6, h: 1.0, fs: 10.5 }),
        d: Cy('database:\norders', 8.8, 1.6, { c: 'violet', r: 1.0, h: 1.2, fs: 10 }),
      },
      l: { a: L('c', 'a', { flow: 1 }), b: L('a', 'd', { flow: 1 }) },
    },
    {
      lv: 'f', t: 'A cache for repeated questions', b: ['On sale night, thousands of customers check the same few orders again and again. A <b>cache</b> keeps recent answers in memory: the API looks there first and goes to the database only on a miss.', 'In the code, 50 status checks cause one database read.'],
      n: 'Green: answers served from the cache.',
      s: { k: Cy('cache\n(memory)', 4.6, 4.4, { c: 'green', r: 0.9, h: 1.0, fs: 10 }) },
      l: { c: L('a', 'k', { flow: 1, c: 'green' }) },
    },
    {
      lv: 'i', t: 'Answer now, or in the background?', b: ['Booking a courier pickup takes about 4 seconds. If the API waits for it, customers stare at a spinner and requests pile up. Instead the API puts a job on a <b>queue</b>, replies at once “request received, job #8c39”, and <b>workers</b> do the slow part.', 'Rule of thumb: answer now if it is fast and the customer needs the result; otherwise accept the job and work in the background.'],
      n: 'Amber: the queue; workers take jobs from it.',
      clear: true,
      s: {
        c: Tl('app', 0, 1.2, { top: 1, c: 'amber', w: 2.0, d: 1.4, fs: 10.5 }),
        a: B('API', 3.6, 1.2, { c: 'blue', w: 2.0, d: 1.4, h: 1.0, fs: 10.5 }),
        q: Tl('queue\njob · job · job', 7.2, 1.2, { top: 1, c: 'amber', w: 3.0, d: 1.4, fs: 10 }),
        w: B('workers', 11.8, 1.2, { c: 'teal', w: 2.2, d: 1.4, h: 1.0, fs: 10.5 }),
        r: T('202: job #8c39', 2.6, 3.6, { z: 0.1, fs: 11, b: 1, c: 'green' }),
      },
      l: { a: L('c', 'a', { flow: 1 }), b: L('a', 'q', { flow: 1 }), c: L('q', 'w', { flow: 1 }), d: L('a', 'c', { dash: 1, c: 'green' }) },
    },
    {
      lv: 'i', t: 'More workers, shorter waits', b: ['Twenty exchange requests arrive in 10 seconds, each needing 4 seconds of work. One worker finishes the last job after about 70 seconds; four workers after 12 seconds; eight workers keep up completely.', 'A queue lets you add workers without changing the API.'],
      n: 'Bars: worst finishing time with 1, 4 and 8 workers.',
      clear: true,
      s: mg(bars('b', [70.5, 12, 4].map((v) => v / 18 + 0.2), { x: 0, y: 0, dx: 1.8, c: 'teal', w: 1.1, d: 1.1, labels: ['1: 70 s', '4: 12 s', '8: 4 s'] }), {}),
    },
    {
      lv: 'a', t: 'Find the bottleneck', b: ['The whole checkout is only as fast as its slowest box. If workers can book 120 pickups a minute but the courier API accepts only 60, the courier API is the <b>bottleneck</b>: more workers will not help.', 'Measure each box’s capacity; fix the smallest first.'],
      n: 'Capacity per minute; coral marks the limit.',
      clear: true,
      s: mg(bars('c', [600, 300, 120, 60].map((v) => v / 160 + 0.2), { x: 0, y: 0, dx: 1.8, c: 'blue', w: 1.1, d: 1.1, labels: ['API 600', 'DB 300', 'workers 120', 'courier 60'] }), { c3: { c: 'coral' } }),
    },
    {
      lv: 'a', t: 'Single points of failure', b: ['If the only courier API is down, every pickup job fails; if the only database server dies, nothing works. Each is a <b>single point of failure</b>.', 'Common fixes: retries and a second courier, a database replica, alerts when a queue grows. Phase 8 applies the same questions to agents: what if the model, a tool or the approver is unavailable?'],
      n: 'Coral: boxes with no backup.',
      warn: true,
      clear: true,
      s: {
        a: B('API ×3', 0, 1.2, { c: 'green', w: 2.4, d: 1.6, h: 1.0, fs: 10.5 }),
        d: Cy('one\ndatabase', 1.4, 5.0, { c: 'coral', r: 1.0, h: 1.2, fs: 10 }),
        k: B('one courier\nAPI', 5.6, 1.2, { c: 'coral', w: 2.6, d: 1.6, h: 1.0, fs: 10 }),
        f: T('fix: replica · second courier · alerts', 6.4, 5.4, { z: 0.1, fs: 11, b: 1, c: 'green' }),
      },
      l: { a: L('a', 'd', { flow: 1 }), b: L('a', 'k', { flow: 1, c: 'coral' }) },
    },
  ],
  math: {
    blocks: [
      { h: 'Throughput of a chain', f: 'throughput = min(capacity of each box)' },
      { h: 'Queue growth', f: 'jobs waiting after t minutes ≈ (arrival rate − service rate) × t        when arrivals are faster' },
      { h: 'Workers needed', f: 'workers ≥ arrival rate × time per job' },
    ],
    example: {
      intro: 'Sale night: 30 exchange requests a minute. Each takes 4 s of work; 1 worker handles 15 a minute.',
      steps: ['Workers needed: 30 per minute × (4/60) minute = <b>2 workers</b> to keep up.', 'With 1 worker: (30 − 15) × 10 = <b>150 jobs waiting</b> after 10 minutes.', 'With 3 workers (45 a minute) the queue stays empty, unless the courier API (60 a minute) becomes the bottleneck.'],
    },
  },
  code: {
    scratch: { why: 'A cache in front of the database: count how many database reads six requests cause with and without it.', src: `# Boxes and arrows: the app asks the API, the API checks a cache before the database
db_reads = 0
cache = {}
DATABASE = {"SS-4400": "packed", "SS-5120": "shipped"}


def api_get_status(order_id, use_cache):
    global db_reads
    if use_cache and order_id in cache:
        return cache[order_id]
    db_reads += 1
    cache[order_id] = DATABASE[order_id]
    return cache[order_id]


requests = ["SS-4400", "SS-5120", "SS-4400", "SS-4400", "SS-5120", "SS-4400"]
for use_cache in (False, True):
    db_reads, cache = 0, {}
    for r in requests:
        api_get_status(r, use_cache)
    print(f"cache {'on ' if use_cache else 'off'}: {len(requests)} requests -> {db_reads} database reads")` },
    library: { why: 'Answer now vs background jobs: simulate twenty slow requests with 1, 4 and 8 workers and compare waiting times.', src: `# Answer now, or accept the job and do it in the background?
PROCESS_S = 4.0                                                 # booking a courier pickup takes ~4 s
arrivals = [i * 0.5 for i in range(20)]                         # an exchange request every 0.5 s

sync_wait = [PROCESS_S * (i + 1) - t for i, t in enumerate(arrivals)]   # one worker, customers wait for the result
print(f"answer now: the last customer waits {max(sync_wait):.0f} s for a reply")
print("background: every customer gets 'request received, job #id' in ~0.1 s; workers process the queue")

for workers in (1, 4, 8):
    free = [0.0] * workers
    done = []
    for t in arrivals:
        w = min(range(workers), key=lambda i: free[i])
        start = max(t, free[w]); free[w] = start + PROCESS_S; done.append(free[w] - t)
    print(f"  {workers} worker(s): job finished within {max(done):5.1f} s at worst")

print("single point of failure: if the only courier API is down, every job waits; add retries, a second courier, alerts")` },
    prod: { colab: true, why: 'A FastAPI service with a background task (202 Accepted plus a job id to check later) and a cached order lookup, tested with TestClient.', src: `import time
from fastapi import FastAPI, BackgroundTasks
from fastapi.testclient import TestClient

app = FastAPI()
JOBS, CACHE, DB = {}, {}, {"SS-4400": "packed", "SS-5120": "shipped"}
STATS = {"db_reads": 0}


def book_pickup(job_id, order_id):                               # slow work runs after the response is sent
    time.sleep(0.2)
    JOBS[job_id] = {"status": "done", "order_id": order_id, "pickup": "within 3 days"}


@app.post("/exchanges", status_code=202)
def create_exchange(order_id: str, tasks: BackgroundTasks):
    job_id = f"job-{len(JOBS) + 1:03d}"
    JOBS[job_id] = {"status": "queued", "order_id": order_id}
    tasks.add_task(book_pickup, job_id, order_id)
    return {"job_id": job_id, "status": "queued"}


@app.get("/jobs/{job_id}")
def job(job_id: str):
    return JOBS[job_id]


@app.get("/orders/{order_id}")
def order(order_id: str):
    if order_id not in CACHE:
        STATS["db_reads"] += 1
        CACHE[order_id] = DB[order_id]
    return {"order_id": order_id, "status": CACHE[order_id]}


c = TestClient(app)
t = time.perf_counter(); r = c.post("/exchanges", params={"order_id": "SS-2210"})
print("POST /exchanges ->", r.status_code, r.json())
print("GET /jobs ->", c.get(f"/jobs/{r.json()['job_id']}").json())
for _ in range(50):
    c.get("/orders/SS-4400")
print("50 status checks ->", STATS["db_reads"], "database read(s), the rest from the cache")` },
  },
  industry: {
    when: ['Any time you design, explain or debug a system, including agent systems (P8.11).'],
    baseline: 'Draw the client, API, database, cache and queue; mark which calls answer now and which become background jobs; note each box’s capacity and what happens if it fails.',
    tools: ['Diagrams: whiteboards, Excalidraw, draw.io', 'Caches: Redis', 'Queues: Redis queues, RabbitMQ, Amazon SQS, Celery'],
    tradeoffs: ['A cache is fast but can show slightly old data.', 'Background jobs keep the app responsive but the customer gets the result later, so you need a status page or notification.'],
    failures: ['Doing slow work inside the request, so timeouts spread under load.', 'Adding workers when the real bottleneck is a downstream API.', 'No alert on queue length, so a backlog grows unnoticed.'],
    shopsense: 'ShopSense moved courier booking to a queue in 2025; checkout replies in under a second, and a queue-length alert pages the on-call engineer.',
    interview: [
      ['When would you use a queue?', 'For slow or unreliable work the user does not need to wait for, to smooth traffic spikes and to scale workers independently.'],
      ['What limits the throughput of a pipeline?', 'Its slowest stage, the bottleneck.'],
    ],
  },
  quiz: [
    { q: 'Where do orders live permanently?', opts: ['Cache', 'Client', 'Database', 'Queue'], a: 2, why: 'Lasting data.' },
    { q: 'What does a cache do?', opts: ['Stores jobs', 'Keeps a fast copy of often-read data', 'Sends emails', 'Validates JSON'], a: 1, why: 'Fewer database reads.' },
    { q: 'Booking a courier takes 4 s. Best design?', opts: ['Make the customer wait', 'Queue it and reply with a job id', 'Skip booking', 'Cache it'], a: 1, why: 'Background work.' },
    { q: 'Boxes can handle 600, 300, 120 and 60 per minute. The system handles…', opts: ['1,080', '600', '270', '60'], a: 3, why: 'The bottleneck sets the pace.' },
    { q: 'A single point of failure is…', opts: ['The fastest box', 'A part whose failure stops everything', 'A test', 'A cache miss'], a: 1, why: 'No backup.' },
  ],
  exercise: {
    task: ['Write <code>jobs_waiting(arrivals_per_min, handled_per_min, minutes)</code>: return how many jobs are waiting after <code>minutes</code> if arrivals are faster than handling, and <code>0</code> otherwise.'],
    starter: `def jobs_waiting(arrivals_per_min, handled_per_min, minutes):
    pass


print(jobs_waiting(30, 20, 10), jobs_waiting(10, 20, 10))`,
    check: `assert jobs_waiting(30, 20, 10) == 100
assert jobs_waiting(10, 20, 10) == 0
assert jobs_waiting(45, 15, 2) == 60`,
    solution: `def jobs_waiting(arrivals_per_min, handled_per_min, minutes):
    return max(0, (arrivals_per_min - handled_per_min) * minutes)


print(jobs_waiting(30, 20, 10), jobs_waiting(10, 20, 10))`,
    hint: 'The difference times the minutes, never below zero: <code>max(0, …)</code>.',
  },
};

export default [s01, s02, s03];
