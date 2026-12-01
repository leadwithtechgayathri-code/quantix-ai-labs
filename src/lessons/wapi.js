import { B, Tl, T, L, Cy, row, bars, mg } from '../kit.js';

const DATA = '#c4cdfb', GOOD = '#c1e4b1', BAD = '#ffc4b1', SIGNAL = '#fddf98', MODEL = '#d9cafb';

// ===================================================================== A.01
const a01 = {
  id: 'a-01', title: 'How apps talk: requests, responses and JSON', time: '35 minutes',
  sub: 'Every LLM API, payment gateway and order system is reached the same way: your program sends an HTTP request and gets back a response with a status code and, usually, JSON. Understanding both sides, including building a small API yourself with FastAPI, makes every later lesson easier.',
  plain: 'Ordering at a restaurant counter: you say what you want in a set format ("one masala dosa, no onion"), the kitchen replies with your food or a reason it can’t ("sold out"). Apps do the same over the internet. The request says what you want; the response says whether it worked (a status code) and carries the result, usually written in JSON.',
  terms: [
    ['Client and server', 'The client sends a request (your app); the server answers it (OpenAI, the order system, your own API).'],
    ['HTTP request', 'A message with a method (GET to read, POST to send), a URL (the address), headers (extra details such as the API key) and an optional body.'],
    ['Status code', 'A three-digit result: 2xx worked, 4xx your request was wrong, 5xx the server had a problem.'],
    ['JSON', 'A text format for data: objects {"key": value}, lists [1, 2], text, numbers, true/false, null. It maps directly to Python dicts and lists.'],
    ['Endpoint', 'One address and method on a server that does one job, for example GET /orders/SS-1042.'],
    ['FastAPI', 'A Python library for building APIs: you write functions, it handles requests, validation and JSON.'],
  ],
  learn: ['Describe the parts of an HTTP request and response', 'Read status codes and decide what to do with each', 'Convert JSON to Python and back, and build a small API with FastAPI'],
  legend: [[DATA, 'request'], [GOOD, 'response'], [BAD, 'error'], [MODEL, 'server']],
  steps: [
    {
      lv: 'f', t: 'Ask, then get an answer', b: ['The ShopSense app (the <b>client</b>) asks the order system (the <b>server</b>): "What is the status of order SS-1042?"', 'The server looks it up and answers: "shipped, arriving Thursday". Every API call, including every LLM call, is this ask-and-answer pair.'],
      n: 'Blue: the request going out. Green: the response coming back.',
      s: { app: Tl('ShopSense app\n(client)', 0, 1.4, { top: 1, c: 'blue', w: 2.8, d: 1.8, fs: 11 }), srv: B('order system\n(server)', 7.2, 1.4, { c: 'violet', w: 2.4, d: 1.8, h: 1.0, fs: 10 }), rq: Tl('status of\nSS-1042?', 3.6, -1.6, { top: 1, c: 'blue', w: 2.0, d: 1.4, fs: 10.5 }), rs: Tl('shipped,\nThursday', 3.6, 4.4, { top: 1, c: 'green', w: 2.0, d: 1.4, fs: 10.5 }) },
      l: { a: L('app', 'srv', { flow: 1 }), b: L('srv', 'app', { flow: 1, c: 'green', dash: 1 }) },
    },
    {
      lv: 'f', t: 'What a request carries', b: ['<b>Method:</b> GET to read, POST to send data. <b>URL:</b> the address, such as /orders/SS-1042. <b>Headers:</b> extra details, such as "my data is JSON" and the API key. <b>Body:</b> the data itself, for POST requests.', 'An LLM call is a POST to the provider’s URL, with your key in a header and the messages in the body.'],
      n: 'Four parts, the same for every API.',
      clear: true,
      s: mg(row('r', ['method\nPOST', 'URL\n/v1/chat', 'headers\nkey, JSON', 'body\nmessages'], { x: 0, y: 0, dx: 2.6, c: 'blue', w: 2.2, d: 1.8, top: 1, fs: 11 }), {}),
    },
    {
      lv: 'i', t: 'Status codes tell you what happened', b: ['<b>200</b> OK. <b>400</b> your request was malformed. <b>401</b> wrong or missing key. <b>404</b> no such thing. <b>422</b> data failed validation. <b>429</b> too many requests. <b>500/503</b> the server had a problem.', '4xx means fix your request; 429 and 5xx are usually temporary, so wait and retry (P5.09).'],
      n: 'Green: success. Amber: wait and retry. Coral: fix the request.',
      clear: true,
      s: mg(row('c', ['200 OK', '400 bad\nrequest', '401 no key', '404 not\nfound', '429 too\nmany', '500 server\nerror'], { x: 0, y: 0, dx: 2.0, c: 'coral', w: 1.7, d: 1.6, top: 1, fs: 10.5 }), { c0: { c: 'green' }, c4: { c: 'amber' }, c5: { c: 'amber' } }),
    },
    {
      lv: 'i', t: 'JSON: data both sides understand', b: ['The response body is usually JSON: {"order_id": "SS-1042", "status": "shipped", "items": ["maroon silk saree"], "paid": true}.', 'In Python, <code>json.loads</code> turns it into a dict you can read; <code>json.dumps</code> turns a dict into JSON to send. Objects become dicts, arrays become lists, true becomes True, null becomes None.'],
      n: 'Amber: JSON text. Green: the Python dict you work with.',
      clear: true,
      s: { j: Tl('{"order_id": "SS-1042",\n "status": "shipped",\n "paid": true}', 0, 0, { top: 1, c: 'amber', w: 4.4, d: 2.2, fs: 10.5 }), py: Tl('order["status"]\n→ "shipped"', 6.2, 0, { top: 1, c: 'green', w: 3.0, d: 2.2, fs: 11 }) },
      l: { a: L('j', 'py', { flow: 1 }) },
    },
    {
      lv: 'a', t: 'Build the server side with FastAPI', b: ['With FastAPI, an endpoint is a Python function: <code>@app.get("/orders/{order_id}")</code>. FastAPI parses the URL, validates inputs with Pydantic, turns your return value into JSON and picks status codes (422 for bad input, 404 if you raise it).', 'It also generates interactive documentation at /docs. Phase 5 later wraps an LLM call in exactly such an endpoint (P5.15).'],
      n: 'One function per endpoint; validation and JSON come free.',
      clear: true,
      s: { rq: Tl('GET /orders/\nSS-1042', 0, 1.4, { top: 1, c: 'blue', w: 2.6, d: 1.8, fs: 11 }), rt: B('route', 3.8, 1.4, { c: 'violet', w: 1.6, d: 1.4, h: 0.7, fs: 10 }), va: B('validate', 6.2, 1.4, { c: 'teal', w: 1.6, d: 1.4, h: 0.7, fs: 10 }), fn: B('your\nfunction', 8.6, 1.4, { c: 'violet', w: 1.8, d: 1.4, h: 0.9, fs: 10 }), out: Tl('200 + JSON\nor 404 / 422', 11.4, 1.4, { top: 1, c: 'green', w: 2.6, d: 1.8, fs: 11 }) },
      l: { a: L('rq', 'rt', { flow: 1 }), b: L('rt', 'va', { flow: 1 }), c: L('va', 'fn', { flow: 1 }), d: L('fn', 'out', { flow: 1, c: 'green' }) },
    },
    {
      lv: 'a', t: 'What makes an API dependable', b: ['<b>Version</b> the URL (/v1/…) so changes do not break clients. Make POSTs <b>idempotent</b> where possible: sending the same request twice (after a retry) must not create two exchanges. Return a <b>request ID</b> and log it. Set <b>timeouts</b> on both sides.', 'You are the client of LLM providers and the server for your own app: you need these habits on both sides.'],
      n: 'Four habits that prevent most production surprises.',
      clear: true,
      s: mg(row('h', ['versioned\n/v1', 'idempotent\nretries', 'request IDs\nin logs', 'timeouts'], { x: 0, y: 0, dx: 0, dy: 2.2, c: 'green', w: 3.0, d: 1.6, top: 1, fs: 11 }), {}),
    },
  ],
  math: {
    blocks: [
      { h: 'Time for one call', f: 'time ≈ network round trip + server work + size / bandwidth' },
      { h: 'JSON size', f: 'bytes ≈ number of characters (plain English text, UTF-8)' },
    ],
    example: {
      intro: 'A 2,000-character JSON reply over a 1 MB/s mobile link, with an 80 ms round trip and 120 ms of server work.',
      steps: ['Transfer: 2,000 bytes / 1,000,000 bytes per second = 0.002 s = 2 ms.', 'Total: 80 + 120 + 2 = <b>202 ms</b>.', 'Size hardly matters here; round trips and server work dominate. An LLM call is slow because of the model’s work (seconds), not the data size.'],
    },
  },
  code: {
    scratch: { why: 'A request as plain data, JSON in and out, and a function that decides what to do for each status code.', src: `import json

request = {"method": "GET", "url": "https://api.shopsense.example/v1/orders/SS-1042",
           "headers": {"Accept": "application/json", "Authorization": "Bearer <your key>"}}
print("request:", request["method"], request["url"])

body = '{"order_id": "SS-1042", "status": "shipped", "items": ["maroon silk saree"], "paid": true, "note": null}'
order = json.loads(body)                       # JSON text -> Python dict
print("status:", order["status"], "| paid:", order["paid"], "| note:", order["note"])
print("back to JSON:", json.dumps({"order_id": order["order_id"], "eta": "Thursday"}))


def next_step(code):
    if 200 <= code < 300: return "use the result"
    if code in (429, 500, 502, 503, 504): return "wait and retry"
    if code == 401: return "check the API key"
    if code == 404: return "tell the user it was not found"
    return "fix the request"


for code in [200, 404, 401, 422, 429, 503]:
    print(code, "->", next_step(code))` },
    library: { why: 'Both sides in plain Python: a tiny server function with two endpoints, and a client that sends requests and handles every status code.', src: `import json

ORDERS = {"SS-1042": {"status": "shipped", "eta": "Thursday", "item": "maroon silk saree"}}


def server(method, path, body=None):
    """A pretend web server: returns (status code, JSON text)."""
    if method == "GET" and path.startswith("/v1/orders/"):
        oid = path.rsplit("/", 1)[-1]
        if oid not in ORDERS:
            return 404, json.dumps({"error": f"order {oid} not found"})
        return 200, json.dumps({"order_id": oid, **ORDERS[oid]})
    if method == "POST" and path == "/v1/exchanges":
        data = json.loads(body or "{}")
        if "order_id" not in data or "reason" not in data:
            return 422, json.dumps({"error": "order_id and reason are required"})
        return 201, json.dumps({"exchange_id": "EX-7", "status": "waiting for staff approval"})
    return 404, json.dumps({"error": "no such endpoint"})


def client(method, path, payload=None):
    code, text = server(method, path, json.dumps(payload) if payload else None)
    data = json.loads(text)
    verdict = "ok" if code < 300 else "fix the request" if code < 500 else "retry later"
    print(f"{method} {path} -> {code} ({verdict}): {data}")
    return data


client("GET", "/v1/orders/SS-1042")
client("GET", "/v1/orders/SS-9999")
client("POST", "/v1/exchanges", {"order_id": "SS-1042"})
client("POST", "/v1/exchanges", {"order_id": "SS-1042", "reason": "colour differs from photo"})` },
    prod: { colab: true, why: 'A real FastAPI app with a GET and a POST endpoint, Pydantic validation and proper status codes, tested with FastAPI’s TestClient (no server needed). Run uvicorn to serve it for real.', src: `from fastapi import FastAPI, HTTPException
from fastapi.testclient import TestClient
from pydantic import BaseModel, Field

app = FastAPI(title="ShopSense orders", version="1.0")
ORDERS = {"SS-1042": {"status": "shipped", "eta": "Thursday"}}


class ExchangeRequest(BaseModel):
    order_id: str = Field(pattern=r"^SS-\\d{4}$")
    reason: str = Field(min_length=5)


@app.get("/v1/orders/{order_id}")
def get_order(order_id: str):
    if order_id not in ORDERS:
        raise HTTPException(status_code=404, detail=f"order {order_id} not found")
    return {"order_id": order_id, **ORDERS[order_id]}


@app.post("/v1/exchanges", status_code=201)
def create_exchange(req: ExchangeRequest):
    return {"exchange_id": "EX-7", "order_id": req.order_id, "status": "waiting for staff approval"}


client = TestClient(app)
for method, url, body in [("get", "/v1/orders/SS-1042", None), ("get", "/v1/orders/SS-9999", None),
                          ("post", "/v1/exchanges", {"order_id": "1042", "reason": "x"}),
                          ("post", "/v1/exchanges", {"order_id": "SS-1042", "reason": "colour differs"})]:
    r = client.get(url) if method == "get" else client.post(url, json=body)
    print(method.upper(), url, "->", r.status_code, r.json() if r.status_code != 422 else [e["loc"][-1] for e in r.json()["detail"]])
print("interactive docs would be at /docs; serve with: uvicorn main:app --reload")` },
  },
  industry: {
    when: ['Every integration: LLM providers, payment gateways, order and inventory systems, your own microservices.'],
    baseline: 'JSON over HTTPS, versioned endpoints, Pydantic models for every request and response, clear status codes, request IDs in logs.',
    tools: ['FastAPI and Pydantic', 'httpx or requests (clients)', 'Postman or the /docs page for trying endpoints', 'OpenAPI specifications'],
    tradeoffs: ['Strict validation rejects more bad requests early but needs clear error messages for clients.', 'Synchronous HTTP is simple; slow jobs (bulk descriptions) may need a queue and a status endpoint instead.'],
    failures: ['Treating every non-200 the same: retrying 400s, giving up on 503s.', 'Changing a response shape without versioning: mobile apps break.', 'Non-idempotent POSTs plus retries: duplicate orders or exchanges.'],
    shopsense: 'Every ShopSense service, including the assistant, exposes versioned FastAPI endpoints with Pydantic models; a request ID travels from the app through the assistant to the LLM call, so one ID finds every log line for a customer’s question.',
    interview: [
      ['What do 4xx and 5xx status codes mean?', '4xx: the client’s request is wrong (bad data, no key, not found, too many requests). 5xx: the server failed; often temporary.'],
      ['What is idempotency and why does it matter with retries?', 'Repeating the same request has the same effect as sending it once, so automatic retries cannot create duplicates.'],
    ],
  },
  quiz: [
    { q: 'Which method sends data to create something?', opts: ['GET', 'POST', 'HEAD', 'None'], a: 1, why: 'POST carries a body.' },
    { q: '401 usually means…', opts: ['Server down', 'Missing or wrong key', 'Not found', 'Too many requests'], a: 1, why: 'Unauthorised.' },
    { q: 'json.loads turns…', opts: ['A dict into text', 'JSON text into a Python object', 'A file into a URL', 'Bytes into images'], a: 1, why: 'Parse.' },
    { q: 'A 503 from the LLM provider: best first action?', opts: ['Fix the prompt', 'Wait and retry', 'Change the key', 'Give up'], a: 1, why: 'Temporary server problem.' },
    { q: 'FastAPI returns 422 when…', opts: ['The server crashes', 'Input fails validation', 'The order is shipped', 'Too many requests'], a: 1, why: 'Pydantic validation.' },
  ],
  exercise: {
    task: ['Write <code>next_step(code)</code>: "use the result" for 2xx, "wait and retry" for 429 and 5xx, "check the API key" for 401, and "fix the request" for other 4xx. Then <code>order_status(json_text)</code> returning the "status" field.'],
    starter: `import json


def next_step(code):
    pass


def order_status(json_text):
    pass


print(next_step(201), next_step(429), next_step(404), order_status('{"status": "shipped"}'))`,
    check: `assert next_step(200) == "use the result" and next_step(201) == "use the result"
assert next_step(429) == "wait and retry" and next_step(503) == "wait and retry"
assert next_step(401) == "check the API key" and next_step(422) == "fix the request"
assert order_status('{"order_id": "SS-1", "status": "packed"}') == "packed"`,
    solution: `import json


def next_step(code):
    if 200 <= code < 300:
        return "use the result"
    if code == 429 or code >= 500:
        return "wait and retry"
    if code == 401:
        return "check the API key"
    return "fix the request"


def order_status(json_text):
    return json.loads(json_text)["status"]


print(next_step(201), next_step(429), next_step(404), order_status('{"status": "shipped"}'))`,
    hint: 'Check the success range first, then the retryable codes.',
  },
};

// ===================================================================== A.02
const a02 = {
  id: 'a-02', title: 'Keys and secrets: using an API safely', time: '30 minutes',
  sub: 'An API key proves who you are and decides who pays. Leaked keys are found by bots within minutes and can run up large bills. Keys belong in environment variables, secret stores and your backend, never in code, notebooks you share or the app itself.',
  plain: 'An API key is like the PIN for a shop’s bank account: whoever has it can spend. You would never write a PIN on a poster, print it on receipts or share a photo of it. Code pushed to GitHub, a shared notebook and a mobile app are all posters; anyone can read them.',
  terms: [
    ['API key', 'A long secret string sent with every request (usually in a header) to identify and bill your account.'],
    ['Environment variable', 'A named value set outside your code (OPENAI_API_KEY=…) that the program reads at run time.'],
    ['.env file', 'A local file of environment variables, listed in .gitignore so it is never committed.'],
    ['Secret manager', 'A service that stores and hands out secrets to running apps: Colab Secrets, AWS Secrets Manager, GCP Secret Manager, Vercel environment variables.'],
    ['Backend proxy', 'Your server holds the key and calls the LLM; the app calls your server, so the key never reaches users’ devices.'],
    ['Rotation', 'Replacing a key with a new one and revoking the old one, on a schedule or after a leak.'],
  ],
  learn: ['Explain why keys must never appear in code, notebooks or apps', 'Read keys from environment variables and secret stores', 'Limit the damage: backend proxies, spending limits, scoped keys and rotation'],
  legend: [[GOOD, 'safe'], [BAD, 'leaked'], [SIGNAL, 'cost'], [MODEL, 'service']],
  steps: [
    {
      lv: 'f', t: 'A key is a PIN for your account', b: ['Every request to the LLM provider carries your key. The provider uses it to know it is you, and to bill you for every token.', 'Anyone who copies the key can make requests that you pay for.'],
      n: 'Whoever holds the key can spend your money.',
      s: { app: Tl('your code', 0, 1.2, { top: 1, c: 'blue', w: 2.4, d: 1.6, fs: 11 }), key: Tl('API key', 3.4, 1.2, { top: 1, c: 'amber', w: 1.8, d: 1.4, fs: 11 }), api: B('LLM\nprovider', 6.4, 1.2, { c: 'violet', w: 2.0, d: 1.6, h: 1.0, fs: 10 }), bill: Tl('your bill', 6.4, 4.2, { top: 1, c: 'amber', w: 2.0, d: 1.4, fs: 11 }) },
      l: { a: L('app', 'key', { flow: 1 }), b: L('key', 'api', { flow: 1 }), c: L('api', 'bill', { dash: 1, c: 'muted' }) },
    },
    {
      lv: 'f', t: 'Where keys leak', b: ['Pasted into code and pushed to GitHub. Left in a notebook you share. Built into a mobile or web app (anyone can open the app’s files). Shown in a screenshot or a video.', 'Bots scan public GitHub continuously; a leaked LLM key can be abused within minutes.'],
      n: 'Coral: common leak paths.',
      clear: true,
      s: mg(row('k', ['code on\nGitHub', 'shared\nnotebook', 'inside the\napp', 'screenshot'], { x: 0, y: 0, dx: 2.6, c: 'coral', w: 2.2, d: 1.8, top: 1, fs: 11 }), {}),
    },
    {
      lv: 'i', t: 'Keep keys outside the code', b: ['Put the key in an <b>environment variable</b> and read it with <code>os.environ["OPENAI_API_KEY"]</code>. Locally, keep it in a <b>.env</b> file listed in .gitignore. In Colab, use the <b>Secrets</b> panel (key icon). In production, use the platform’s secret store.', 'The code is then safe to share; the key never is.'],
      n: 'Green: places a key may live.',
      clear: true,
      s: mg(row('s', ['environment\nvariable', '.env file\n(git-ignored)', 'Colab\nSecrets', 'cloud secret\nmanager'], { x: 0, y: 0, dx: 2.6, c: 'green', w: 2.2, d: 1.8, top: 1, fs: 11 }), {}),
    },
    {
      lv: 'i', t: 'Apps never hold the key', b: ['Priya’s phone must not contain the OpenAI key. The app calls <b>your backend</b> (with the user’s login); the backend holds the key, adds the rules, calls the LLM and returns the answer.', 'This also lets you add per-user limits, logging and checks in one place.'],
      n: 'The key lives on the server side only.',
      clear: true,
      s: { ph: Tl('Priya’s app\n(no key)', 0, 1.2, { top: 1, c: 'blue', w: 2.6, d: 1.8, fs: 11 }), be: B('ShopSense\nbackend', 3.8, 1.2, { c: 'teal', w: 2.2, d: 1.8, h: 1.0, fs: 10 }), key: Tl('key in\nsecret store', 3.8, 4.4, { top: 1, c: 'green', w: 2.4, d: 1.6, fs: 11 }), api: B('LLM\nprovider', 7.4, 1.2, { c: 'violet', w: 2.0, d: 1.6, h: 1.0, fs: 10 }) },
      l: { a: L('ph', 'be', { flow: 1 }), b: L('key', 'be', { flow: 1, c: 'green' }), c: L('be', 'api', { flow: 1 }) },
    },
    {
      lv: 'a', t: 'Limit the damage before it happens', b: ['Set a <b>monthly spending limit</b> and usage alerts. Use <b>separate keys</b> per project and environment (development, production), with the smallest permissions offered. Rotate keys on a schedule.', 'Then a leak costs a capped amount and affects one project, not everything.'],
      n: 'Bars: worst-case cost of a leaked key, with and without a spending cap (illustrative).',
      clear: true,
      s: mg(bars('c', [4.0, 0.5], { x: 0, y: 0, dx: 0, dy: -1.6, w: 0.9, d: 0.9, c: 'coral', labels: ['no cap: unlimited', 'cap ₹5,000'] }), { c1: { c: 'green' } }),
    },
    {
      lv: 'a', t: 'If a key leaks', b: ['<b>Revoke</b> it immediately and create a new one. <b>Check usage logs</b> for abuse. Remember that deleting the line from code is not enough: git history still has it, so treat it as public. Turn on <b>secret scanning</b> so pushes containing keys are blocked.', 'Practise this once, so it takes minutes when it happens.'],
      n: 'Revoke first, investigate second.',
      warn: true,
      clear: true,
      s: mg(row('r', ['revoke and\nreplace', 'check usage', 'history is\npublic', 'turn on\nscanning'], { x: 0, y: 0, dx: 2.6, c: 'amber', w: 2.2, d: 1.8, top: 1, fs: 11 }), { r0: { c: 'coral' } }),
      l: { a: L('r0', 'r1', { flow: 1 }), b: L('r1', 'r2', { flow: 1 }), c: L('r2', 'r3', { flow: 1 }) },
    },
  ],
  math: {
    blocks: [
      { h: 'Cost of a leak', f: 'cost ≈ requests per minute × cost per request × minutes until revoked' },
      { h: 'With a cap', f: 'cost ≤ spending limit for the period' },
    ],
    example: {
      intro: 'A bot sends 300 requests a minute, each costing about ₹2 on a large model, for 6 hours before anyone notices.',
      steps: ['300 × ₹2 = ₹600 a minute.', '6 hours = 360 minutes: 360 × ₹600 = <b>₹2,16,000</b>.', 'With a ₹5,000 monthly cap, the loss stops at <b>₹5,000</b>, and an alert at 50% would have fired after about 4 minutes.'],
    },
  },
  code: {
    scratch: { why: 'Read a key from the environment with a clear error, and mask it before it ever reaches a log.', src: `import os


def get_key(name="DEMO_API_KEY"):            # in real code: "OPENAI_API_KEY"
    key = os.environ.get(name)
    if not key:
        return None, f"{name} is not set: add it as an environment variable or a Colab secret, never in code"
    return key, "ok"


def mask(key):
    return key[:4] + "…" + key[-4:] if len(key) > 12 else "****"


key, msg = get_key()
print("without a key:", msg)
os.environ["DEMO_API_KEY"] = "sk-demo-1234567890abcdef"        # for this demo only; normally set outside the code
key, msg = get_key()
print("with a key:", msg, "| safe to log:", mask(key))
print("never log:", "the full key")` },
    library: { why: 'A tiny secret scanner: find key-like strings in code and notebooks before they are committed, the idea behind tools like gitleaks and GitHub secret scanning.', src: `import re

PATTERNS = {"OpenAI-style key": r"sk-[A-Za-z0-9_-]{16,}", "Google API key": r"AIza[0-9A-Za-z_-]{30,}",
            "generic secret assignment": r"(?i)(api_key|secret|token)\\s*=\\s*['\\"][^'\\"]{12,}['\\"]"}
files = {
    "app.py": 'import os\\nclient = OpenAI(api_key=os.environ["OPENAI_API_KEY"])\\n',
    "notebook.ipynb": 'client = OpenAI(api_key="sk-proj-AbCdEf1234567890XyZ")\\n',
    "config.js": 'const GEMINI = "AIzaSyD3m0K3yThisIsNotARealKey1234567";\\n',
    "settings.py": 'API_KEY = "not-a-real-secret-but-long"\\n',
}
found = 0
for name, text in files.items():
    for label, pat in PATTERNS.items():
        for m in re.finditer(pat, text):
            found += 1
            print(f"BLOCK {name}: {label} -> {m.group(0)[:10]}…")
print(f"{found} possible secrets found; app.py is clean because it reads the key from the environment")` },
    prod: { colab: true, why: 'The production pattern: the key comes from Colab Secrets or an environment variable, and only the backend uses it. A FastAPI backend holds the key, applies a per-user limit and returns answers; the app never sees the key.', src: `import os
import time

from fastapi import Depends, FastAPI, Header, HTTPException
from fastapi.testclient import TestClient


def load_key(name="OPENAI_API_KEY"):
    key = os.environ.get(name)
    if not key:
        try:
            from google.colab import userdata        # Colab: key icon on the left, "Secrets"
            key = userdata.get(name)
        except Exception:
            key = None
    return key


KEY = load_key() or "offline-demo-key"           # the real key stays on the server
app = FastAPI()
USAGE = {}


def user_id(x_user: str = Header(...)):
    window = int(time.time() // 60)
    count = USAGE.get((x_user, window), 0) + 1
    USAGE[(x_user, window)] = count
    if count > 3:                                 # per-user limit protects your bill
        raise HTTPException(status_code=429, detail="too many questions this minute")
    return x_user


@app.post("/v1/ask")
def ask(question: dict, user: str = Depends(user_id)):
    # here the backend would call the LLM with KEY (P5.08); the key is never returned
    return {"user": user, "answer": f"(answer to: {question['q']})"}


client = TestClient(app)
replies = []
for i in range(5):
    r = client.post("/v1/ask", json={"q": f"question {i + 1}"}, headers={"X-User": "priya"})
    replies.append(r.text)
    print(r.status_code, r.json())
print("key found in any reply to the app:", "yes" if any(KEY in t for t in replies) else "no")` },
  },
  industry: {
    when: ['From the first line of code that calls a paid API, and in every app, notebook and repository.'],
    baseline: 'Keys in environment variables or a secret manager, a backend proxy for apps, a spending limit and alerts, separate keys per environment, secret scanning on the repository.',
    tools: ['python-dotenv for local .env files', 'Colab Secrets, Vercel and cloud secret managers', 'GitHub secret scanning, gitleaks, trufflehog', 'Provider dashboards: usage, limits, key permissions'],
    tradeoffs: ['A backend proxy adds a hop of latency but is the only safe way for apps.', 'Frequent rotation is safer but needs automation so nothing breaks.'],
    failures: ['Keys in notebooks shared with a class or posted online.', 'One key for everything, with no limit.', 'Deleting a leaked key from the latest commit and assuming it is gone.'],
    shopsense: 'ShopSense keeps LLM keys only in the cloud secret manager; development and production use different keys with separate spending caps, and GitHub blocks any push containing a key-like string.',
    interview: [
      ['How do you use an LLM API from a mobile app safely?', 'Through your own backend: the app authenticates to your server, the server holds the key in a secret store and calls the provider, with per-user limits and logging.'],
      ['A key was committed to a public repo. What do you do?', 'Revoke and replace it immediately, check usage for abuse, and treat it as public even if the commit is removed, because history and forks keep it.'],
    ],
  },
  quiz: [
    { q: 'Where should an API key live for a Colab notebook?', opts: ['In the code cell', 'Colab Secrets', 'The notebook title', 'A comment'], a: 1, why: 'Secrets panel.' },
    { q: 'A mobile app should call the LLM provider…', opts: ['Directly with the key inside', 'Through your backend', 'Via email', 'Only offline'], a: 1, why: 'Key stays server-side.' },
    { q: 'Deleting a committed key in a new commit makes it safe.', opts: ['True', 'False'], a: 1, why: 'History keeps it.' },
    { q: '300 req/min × ₹2 × 60 min costs…', opts: ['₹600', '₹36,000', '₹3,600', '₹360'], a: 1, why: '600 × 60.' },
    { q: 'Best way to cap the damage of a leak?', opts: ['Longer keys', 'A spending limit and alerts', 'Hiding the repo name', 'Using GET'], a: 1, why: 'Bounded loss.' },
  ],
  exercise: {
    task: ['Write <code>mask(key)</code> showing the first 4 and last 4 characters with "…" between (or "****" if 12 characters or fewer), and <code>has_secret(text)</code> returning True if text contains "sk-" followed by at least 16 letters, digits, "_" or "-".'],
    starter: `import re


def mask(key):
    pass


def has_secret(text):
    pass


print(mask("sk-demo-1234567890abcdef"), has_secret('key = "sk-proj-AbCdEf1234567890XyZ"'))`,
    check: `assert mask("sk-demo-1234567890abcdef") == "sk-d…cdef" and mask("short") == "****"
assert has_secret('x = "sk-proj-AbCdEf1234567890XyZ"') and not has_secret('os.environ["OPENAI_API_KEY"]')`,
    solution: `import re


def mask(key):
    return key[:4] + "…" + key[-4:] if len(key) > 12 else "****"


def has_secret(text):
    return re.search(r"sk-[A-Za-z0-9_-]{16,}", text) is not None


print(mask("sk-demo-1234567890abcdef"), has_secret('key = "sk-proj-AbCdEf1234567890XyZ"'))`,
    hint: 'Slicing gives the ends; a regex finds the pattern.',
  },
};

// ===================================================================== A.03
const a03 = {
  id: 'a-03', title: 'Waiting well: timeouts and doing things at once', time: '40 minutes',
  sub: 'Network calls spend most of their time waiting. Making them one after another wastes that time; making them at the same time (concurrently) finishes much sooner. Timeouts stop one slow call from freezing everything, and a concurrency limit keeps you within rate limits.',
  plain: 'To check three shops for a saree, you could phone them one by one, waiting on hold each time. Or ask three friends to phone at the same moment, and have every answer in the time of the slowest call. If one shop never picks up, you hang up after a while instead of waiting forever. That is concurrency and a timeout.',
  terms: [
    ['Sequential', 'One call after another: total time is the sum of all call times.'],
    ['Concurrent', 'Several calls in flight at the same time: total time is close to the slowest call.'],
    ['Timeout', 'The longest you will wait for a call before giving up and handling it as a failure.'],
    ['async / await', 'Python syntax for code that waits for many things at once without threads (asyncio).'],
    ['Semaphore', 'A counter that allows only k tasks at once, for example to respect a rate limit.'],
    ['Tail latency', 'The slowest calls (for example p95); with many calls in parallel, the slowest one decides the total.'],
  ],
  learn: ['Compare sequential and concurrent total times', 'Use timeouts and handle a timed-out call', 'Limit concurrency and explain why the slowest call dominates'],
  legend: [[DATA, 'call'], [SIGNAL, 'waiting'], [GOOD, 'done'], [BAD, 'timed out']],
  steps: [
    {
      lv: 'f', t: 'One after another is slow', b: ['The assistant needs three things for Priya’s question: the order status (2 s), the policy text (1 s) and her past messages (1 s). One after another: 2 + 1 + 1 = <b>4 seconds</b>.', 'Most of that time the program does nothing but wait for the network.'],
      n: 'Bars: the three calls, one after another.',
      s: mg(bars('q', [2, 1, 1].map((v) => v * 1.2), { x: 0, y: 0, dx: 0, dy: -1.6, w: 0.9, d: 0.9, c: 'blue', labels: ['order 2 s', 'policy 1 s', 'history 1 s'] }), { tot: T('total 4 s', 1.6, -5.6, { z: 2.6, fs: 14, b: 1, c: 'coral' }) }),
    },
    {
      lv: 'f', t: 'All at once is fast', b: ['Start all three at the same moment and wait for all of them. Total = the slowest call = <b>2 seconds</b>.', 'Nothing about each call changed; we simply stopped waiting for one before starting the next.'],
      n: 'Same calls, overlapped: total is the slowest one.',
      s: { tot: { t: 'total 2 s', c: 'green' }, q0: { c: 'green' }, q1: { c: 'green' }, q2: { c: 'green' } },
    },
    {
      lv: 'i', t: 'Never wait forever: timeouts', b: ['Sometimes a call hangs: the order system is overloaded and never answers. Without a timeout, Priya waits forever. With a 3-second timeout, the call is cancelled and the assistant replies with what it has ("I could not check your order just now").', 'Every network call needs a timeout; choose it from how long users can reasonably wait.'],
      n: 'Coral: a call cut off by the timeout.',
      clear: true,
      s: mg(row('t', ['policy\n1 s ✓', 'history\n1 s ✓', 'order\nno reply'], { x: 0, y: 0, dx: 2.8, c: 'green', w: 2.4, d: 1.8, top: 1, fs: 11 }), { t2: { c: 'coral' }, lim: T('timeout at 3 s → answer without it', 2.8, 4.2, { z: 0, fs: 13, b: 1, c: 'coral' }) }),
    },
    {
      lv: 'i', t: 'async and await in Python', b: ['With <code>asyncio</code>, each call is an <code>async def</code> function. <code>await asyncio.gather(a(), b(), c())</code> runs them concurrently and returns all results. <code>asyncio.wait_for(call(), timeout=3)</code> adds a timeout.', 'The OpenAI and Gemini SDKs have async clients (<code>AsyncOpenAI</code>), and FastAPI endpoints can be async too.'],
      n: 'Three tasks started together, results collected together.',
      clear: true,
      s: { g: B('asyncio.gather', 0, 1.6, { c: 'violet', w: 2.6, d: 1.6, h: 0.9, fs: 10 }), a: Tl('get_order()', 4.2, 0, { top: 1, c: 'blue', w: 2.4, d: 1.2, fs: 11 }), b2: Tl('get_policy()', 4.2, 1.6, { top: 1, c: 'blue', w: 2.4, d: 1.2, fs: 11 }), c: Tl('get_history()', 4.2, 3.2, { top: 1, c: 'blue', w: 2.4, d: 1.2, fs: 11 }), r: Tl('all three\nresults', 8.0, 1.6, { top: 1, c: 'green', w: 2.4, d: 1.6, fs: 11 }) },
      l: { a: L('g', 'a', { flow: 1 }), b: L('g', 'b2', { flow: 1 }), c: L('g', 'c', { flow: 1 }), d: L('a', 'r', { flow: 1, c: 'green' }), e: L('b2', 'r', { flow: 1, c: 'green' }), f: L('c', 'r', { flow: 1, c: 'green' }) },
    },
    {
      lv: 'a', t: 'Limit how many at once', b: ['Writing 1,000 overnight replies with 1,000 simultaneous calls would hit the provider’s rate limit at once. A <b>semaphore</b> allows, say, 20 calls in flight; the rest wait their turn.', 'Time ≈ (number of calls / limit) × time per call: fast, but within limits.'],
      n: 'Bars: total time for 1,000 calls of 2 s each, by concurrency limit.',
      clear: true,
      s: mg(bars('k', [2000, 200, 100, 40].map((v) => Math.log10(v) * 1.2), { x: 0, y: 0, dx: 0, dy: -1.6, w: 0.9, d: 0.9, c: 'amber', labels: ['1 at a time: 2,000 s', '10: 200 s', '20: 100 s', '50: 40 s'] }), { k0: { c: 'coral' }, k2: { c: 'green' } }),
    },
    {
      lv: 'a', t: 'The slowest call decides', b: ['If each call is slow (over 2 s) 5% of the time, a request that makes 10 calls in parallel hits at least one slow call 1 − 0.95¹⁰ = <b>40%</b> of the time.', 'So: set a total time budget, use timeouts per call, return partial answers when one call is late, and watch p95 latency, not just the average.'],
      n: 'More parallel calls per request make slow tails far more common.',
      warn: true,
      clear: true,
      s: mg(bars('p', [0.05, 0.23, 0.40, 0.64].map((v) => v * 5), { x: 0, y: 0, dx: 0, dy: -1.6, w: 0.9, d: 0.9, c: 'coral', labels: ['1 call 5%', '5 calls 23%', '10 calls 40%', '20 calls 64%'] }), {}),
    },
  ],
  math: {
    blocks: [
      { h: 'Total time', f: 'sequential: T = t₁ + t₂ + … + tₙ\nconcurrent: T = max(t₁, …, tₙ)\nwith limit k (equal times t): T ≈ ⌈n / k⌉ × t' },
      { h: 'Tail risk', f: 'P(at least one slow call among n) = 1 − (1 − p)ⁿ' },
    ],
    example: {
      intro: 'Calls take 2 s, 1 s and 1 s; separately, 1,000 calls of 2 s with a limit of 20; and p = 0.05 slow calls.',
      steps: ['Sequential: 2 + 1 + 1 = 4 s. Concurrent: max = <b>2 s</b>.', '1,000 calls, 20 at a time: ⌈1,000 / 20⌉ × 2 = 50 × 2 = <b>100 s</b>.', '10 parallel calls: 1 − 0.95¹⁰ = 1 − 0.599 = <b>0.40</b>.'],
    },
  },
  code: {
    scratch: { why: 'Total time for sequential, fully concurrent and limited-concurrency plans, computed from call durations.', src: `from math import ceil

calls = {"order status": 2.0, "policy text": 1.0, "chat history": 1.0}
print(f"one after another: {sum(calls.values()):.1f} s")
print(f"all at once:       {max(calls.values()):.1f} s")


def limited(n, each, k):
    return ceil(n / k) * each


for k in [1, 10, 20, 50]:
    print(f"1,000 calls of 2 s, {k:2d} at a time: {limited(1000, 2.0, k):6.0f} s")
for n in [1, 5, 10, 20]:
    print(f"{n:2d} parallel calls: chance at least one is slow = {1 - 0.95 ** n:.0%}")` },
    library: { why: 'A simulated schedule for 40 calls with random durations: sequential, unlimited and limited concurrency (greedy scheduling to the first free slot), plus the effect of a timeout on the total.', src: `import heapq
import random

random.seed(0)
durations = [random.choice([0.8, 1.0, 1.2, 1.5]) if random.random() > 0.05 else 9.0 for _ in range(40)]   # 5% hang


def schedule(times, k, timeout=None):
    slots = [0.0] * k                          # when each slot becomes free
    heapq.heapify(slots)
    finished, timed_out = 0.0, 0
    for t in times:
        if timeout is not None and t > timeout:
            t, timed_out = timeout, timed_out + 1
        start = heapq.heappop(slots)
        heapq.heappush(slots, start + t)
        finished = max(finished, start + t)
    return finished, timed_out


print(f"sequential:            {sum(durations):5.1f} s")
for k in [5, 10, 40]:
    total, _ = schedule(durations, k)
    print(f"{k:2d} at a time:          {total:5.1f} s")
total, cut = schedule(durations, 10, timeout=3.0)
print(f"10 at a time, 3 s timeout: {total:5.1f} s ({cut} hung calls cut off and handled as failures)")` },
    prod: { colab: true, why: 'Real asyncio with an async HTTP client: three calls sequentially and concurrently, a timeout on a call that hangs, and a semaphore limiting concurrency. A mock transport stands in for slow services, so timings are real but no network is needed.', src: `import asyncio
import time

import httpx

DELAYS = {"/order": 2.0, "/policy": 1.0, "/history": 1.0, "/stuck": 30.0}


async def handler(request):
    await asyncio.sleep(DELAYS[request.url.path])                  # a slow service
    return httpx.Response(200, json={"path": request.url.path})


async def main():
    async with httpx.AsyncClient(transport=httpx.MockTransport(handler), base_url="https://svc.example") as client:
        t0 = time.perf_counter()
        for p in ["/order", "/policy", "/history"]:
            await client.get(p)
        print(f"sequential: {time.perf_counter() - t0:.1f} s")

        t0 = time.perf_counter()
        results = await asyncio.gather(*(client.get(p) for p in ["/order", "/policy", "/history"]))
        print(f"concurrent: {time.perf_counter() - t0:.1f} s, got {[r.json()['path'] for r in results]}")

        t0 = time.perf_counter()
        try:
            await asyncio.wait_for(client.get("/stuck"), timeout=1.5)
        except asyncio.TimeoutError:
            print(f"timeout: gave up on /stuck after {time.perf_counter() - t0:.1f} s, answered without it")

        sem = asyncio.Semaphore(4)
        async def limited(p):
            async with sem:                                        # at most 4 calls in flight
                return await client.get(p)
        t0 = time.perf_counter()
        await asyncio.gather(*(limited("/policy") for _ in range(12)))
        print(f"12 calls of 1 s, 4 at a time: {time.perf_counter() - t0:.1f} s")


def run(coro):
    """asyncio.run in a script; in Colab/Jupyter (which already runs an event loop) use a helper thread."""
    try:
        asyncio.get_running_loop()
    except RuntimeError:
        return asyncio.run(coro)
    from concurrent.futures import ThreadPoolExecutor
    with ThreadPoolExecutor(1) as pool:
        return pool.submit(asyncio.run, coro).result()


run(main())` },
  },
  industry: {
    when: ['Any request that needs several services (order, policy, history), batch jobs of many LLM calls, and servers handling many users at once.'],
    baseline: 'Async clients (AsyncOpenAI, httpx.AsyncClient), a timeout on every call, a semaphore matched to the provider’s rate limit, and a total time budget per user request.',
    tools: ['asyncio', 'httpx.AsyncClient', 'AsyncOpenAI and the async Gemini client', 'FastAPI async endpoints', 'Queues for very large batches'],
    tradeoffs: ['Concurrency speeds up waiting-heavy work but not CPU-heavy work.', 'Higher limits finish batches sooner but risk 429 errors; tune to your RPM and TPM (P5.09).'],
    failures: ['No timeouts: one stuck service freezes requests and exhausts workers.', 'Unlimited gather over thousands of calls: instant rate-limit errors.', 'Calling blocking libraries inside async code, so nothing actually overlaps.'],
    shopsense: 'The assistant fetches order status, policy text and chat history concurrently with a 3-second timeout each; median response time fell from 3.9 s to 2.1 s, and when the order system is slow the assistant still answers the policy part.',
    interview: [
      ['Why use async for LLM applications?', 'Most time is spent waiting on network calls; async lets one process have many calls in flight, cutting total time and serving more users.'],
      ['Why does fan-out increase tail latency?', 'A request waiting on n parallel calls is as slow as the slowest; the chance that at least one is slow grows as 1 − (1 − p)ⁿ.'],
    ],
  },
  quiz: [
    { q: 'Calls of 2 s, 1 s and 1 s run concurrently take about…', opts: ['4 s', '2 s', '1 s', '1.3 s'], a: 1, why: 'The slowest.' },
    { q: '1,000 calls of 2 s with 20 at a time take about…', opts: ['2,000 s', '100 s', '20 s', '40 s'], a: 1, why: '50 waves × 2 s.' },
    { q: 'A semaphore is used to…', opts: ['Encrypt calls', 'Limit how many run at once', 'Retry errors', 'Parse JSON'], a: 1, why: 'Concurrency limit.' },
    { q: '10 parallel calls, each slow 5% of the time: chance at least one is slow ≈', opts: ['5%', '40%', '50%', '95%'], a: 1, why: '1 − 0.95¹⁰.' },
    { q: 'Without a timeout, a hung call…', opts: ['Fails fast', 'Can freeze the whole request', 'Retries itself', 'Is cheaper'], a: 1, why: 'Waits forever.' },
  ],
  exercise: {
    task: ['Write <code>plan_times(durations, k)</code> returning a tuple (sequential, concurrent, limited) where limited assigns each call, in order, to the slot that frees up first, with k slots.'],
    starter: `import heapq


def plan_times(durations, k):
    pass


print(plan_times([2, 1, 1, 2, 1], 2))`,
    check: `assert plan_times([2, 1, 1], 3) == (4, 2, 2)
assert plan_times([2, 1, 1, 2, 1], 2) == (7, 2, 4)
assert plan_times([1, 1, 1, 1], 1) == (4, 1, 4)`,
    solution: `import heapq


def plan_times(durations, k):
    slots = [0] * k
    finish = 0
    for t in durations:
        start = heapq.heappop(slots)
        heapq.heappush(slots, start + t)
        finish = max(finish, start + t)
    return sum(durations), max(durations), finish


print(plan_times([2, 1, 1, 2, 1], 2))`,
    hint: 'A min-heap of "free at" times gives the earliest free slot.',
  },
};

export default [a01, a02, a03];
