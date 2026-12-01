import { B, Tl, T, L, Cy, row, bars, mg } from '../kit.js';
import { DATA9 } from './p9shared.js';

const DATA = '#c4cdfb', GOOD = '#c1e4b1', BAD = '#ffc4b1', SIGNAL = '#fddf98', MODEL = '#d9cafb';

// ===================================================================== P9.09
const l09 = {
  id: 'p9-09', title: 'Batch, real-time and streaming predictions', time: '35 minutes',
  sub: 'Not every prediction needs a live API. Some are best computed overnight for millions of rows (batch), some must answer a request in milliseconds (real-time), and some must react to a flow of events within seconds (streaming). This lesson compares the three for ShopSense and builds each one: a chunked batch job writing Parquet, a real-time call, and a streaming consumer with a rolling window.',
  plain: 'A kitchen cooks some things ahead (rice and dal at dawn, served all day), some to order (a dosa when the customer asks), and watches some things continuously (the fryer temperature, adjusted the moment it drifts). Choosing wrongly wastes effort: cooking every dosa at dawn, or making dal to order at lunchtime rush.',
  terms: [
    ['Batch inference', 'Scoring many rows on a schedule and storing the results.'],
    ['Real-time (online) inference', 'Scoring one request when it arrives, with low latency.'],
    ['Streaming inference', 'Scoring or updating features continuously from an event stream.'],
    ['Freshness', 'How old the information behind a prediction may be.'],
    ['Event stream', 'An ordered flow of events (orders, clicks, returns) in Kafka, Pub/Sub or Kinesis.'],
    ['Rolling window', 'A feature over the last N minutes, e.g. the footwear return rate in the last 10 minutes.'],
  ],
  learn: ['Choose batch, real-time or streaming from freshness, volume and cost', 'Build a chunked batch scoring job and a real-time call', 'Process an event stream with a rolling-window feature and an alert'],
  legend: [[DATA, 'batch'], [SIGNAL, 'real-time'], [MODEL, 'stream'], [GOOD, 'right fit'], [BAD, 'wrong fit']],
  steps: [
    {
      lv: 'f', t: 'Cook ahead, cook to order, watch continuously', b: ['Batch: at 2 am score all of yesterday’s carts for a risky-cart email. Real-time: score this order while the checkout page waits. Streaming: notice within minutes that footwear returns are spiking.', 'Same model, three different ways to use it.'],
      n: 'Three ways to run the same model.',
      s: mg(row('m', ['batch:\n2 am job', 'real-time:\nper request', 'streaming:\nper event'], { x: 0, y: 0, dx: 3.6, c: 'blue', w: 3.0, d: 1.6, top: 1, fs: 10.5 }), { m1: { c: 'amber' }, m2: { c: 'violet' } }, {}),
    },
    {
      lv: 'f', t: 'How fresh must the answer be?', b: ['Ask two questions: how old may the information be, and how many predictions are needed? A daily email can use day-old scores; a checkout prompt needs this order’s details now; a broken size chart should be caught in minutes.', 'Freshness is a business requirement, not a technical preference.'],
      n: 'Freshness needed for each ShopSense use.',
      clear: true,
      s: mg(row('f', ['risky-cart\nemail: 24 h', 'size guide\nat checkout:\n< 100 ms', 'broken size\nchart:\nminutes'], { x: 0, y: 0, dx: 3.6, c: 'blue', w: 3.0, d: 1.8, top: 1, fs: 10 }), { f1: { c: 'amber' }, f2: { c: 'violet' } }, {}),
    },
    {
      lv: 'i', t: 'Batch: cheap and simple', b: ['A batch job reads a day’s orders, scores them in chunks (memory stays flat), and writes results with the model version to a Parquet file or table. Other systems read the stored answers.', 'Batch is the cheapest per prediction and easy to retry, but answers are as old as the last run.'],
      n: 'Read → score in chunks → store.',
      clear: true,
      s: {
        d: Cy('yesterday’s\norders', 0, 1.6, { c: 'blue', r: 1.0, h: 1.1, fs: 9.5 }),
        j: B('batch job\n4 chunks', 4.4, 1.2, { c: 'blue', w: 2.6, d: 1.6, h: 0.9, fs: 10 }),
        o: Cy('scores.parquet\n+ model version', 9.2, 1.6, { c: 'green', r: 1.2, h: 1.1, fs: 9.5 }),
      },
      l: { a: L('d', 'j', { flow: 1 }), b: L('j', 'o', { flow: 1 }) },
    },
    {
      lv: 'i', t: 'Real-time: fresh, with a latency budget', b: ['The checkout page calls the service from P9.06 and waits. Everything (features, model, response) must fit a budget, often under 100 ms, and the service must be up whenever customers shop.', 'Use real-time only where the answer depends on information that exists only at request time.'],
      n: 'The page waits; the budget is tight.',
      clear: true,
      s: {
        p: Tl('checkout\npage', 0, 1.2, { top: 1, c: 'amber', w: 2.4, d: 1.4, fs: 10.5 }),
        s: B('return-risk\nservice', 4.4, 1.2, { c: 'amber', w: 2.6, d: 1.6, h: 0.9, fs: 10 }),
        b: T('budget < 100 ms', 4.6, 3.8, { z: 0.1, fs: 11.5, b: 1, c: 'amber' }),
      },
      l: { a: L('p', 's', { flow: 1 }), b: L('s', 'p', { dash: 1, c: 'green' }) },
    },
    {
      lv: 'a', t: 'Streaming: react to events', b: ['Return events flow through a stream. A consumer keeps a rolling 10-minute window of footwear orders and returns; when the return rate stays above 60%, it raises an alert. In the simulation a size chart breaks at minute 30 and the alert fires at minute 36.', 'Streaming also keeps features fresh for real-time models (“returns in the last hour”).'],
      n: 'A rolling window over the event stream.',
      clear: true,
      s: mg(row('e', ['order', 'order', 'return', 'return', 'return', 'return'], { x: 0, y: 0, dx: 2.2, c: 'violet', w: 1.8, d: 1.2, top: 1, fs: 10 }), { e2: { c: 'coral' }, e3: { c: 'coral' }, e4: { c: 'coral' }, e5: { c: 'coral' } }, {
        w: Tl('last 10 min:\nreturn rate > 60%\n→ alert at min 36', 4.4, 2.6, { top: 1, c: 'amber', w: 3.6, d: 1.8, fs: 10 }),
      }),
    },
    {
      lv: 'a', t: 'Mix them deliberately', b: ['Real systems combine all three: nightly batch features (customer return history), streaming features (returns in the last hour), and a real-time model that reads both at checkout.', 'Start with batch where you can; add streaming only when minutes truly matter, since it is the most complex to operate.'],
      n: 'Batch and streaming features feed one real-time model.',
      clear: true,
      s: {
        b: Tl('batch features\n(nightly)', 0, 0, { top: 1, c: 'blue', w: 2.8, d: 1.4, fs: 10 }),
        s: Tl('streaming\nfeatures\n(last hour)', 0, 3.2, { top: 1, c: 'violet', w: 3.0, d: 1.8, fs: 10 }),
        r: B('real-time\nmodel', 5.4, 1.6, { c: 'amber', w: 2.6, d: 1.6, h: 0.9, fs: 10 }),
        c: Tl('checkout', 10.0, 1.6, { top: 1, c: 'green', w: 2.2, d: 1.2, fs: 10.5 }),
      },
      l: { a: L('b', 'r', { flow: 1 }), b: L('s', 'r', { flow: 1 }), c: L('r', 'c', { flow: 1 }) },
    },
  ],
  math: {
    blocks: [
      { h: 'Batch cost', f: 'cost ≈ rows × cost per row (batched, cheap) per run' },
      { h: 'Real-time cost', f: 'cost ≈ always-on capacity for peak traffic, whether or not requests come' },
      { h: 'Staleness of batch', f: 'average age ≈ half the interval between runs + run time' },
    ],
    example: {
      intro: 'Scores refreshed nightly (24 h interval, 1 h run).',
      steps: ['Average age of a score: 12 + 1 = <b>13 hours</b>; worst case about 25 hours.', 'Hourly runs: average age about 1.5 hours, at 24 times the batch compute.', 'If the business needs answers within seconds, no batch schedule is enough: use real-time or streaming.'],
    },
  },
  code: {
    scratch: { why: 'The same scores used three ways: stored by a batch job, looked up for one request, and updated as events arrive.', src: `# The same return-risk model, used three ways
orders_tonight = ["SS-5001", "SS-5002", "SS-5003"]
risk = {"SS-5001": 0.12, "SS-5002": 0.71, "SS-5003": 0.33, "SS-6001": 0.64}

# 1. batch: score everything on a schedule, store the answers
precomputed = {o: risk[o] for o in orders_tonight}
print("batch (2 am job): stored", precomputed)

# 2. real-time: score when the checkout page asks
print("real-time (checkout asks about SS-6001):", risk["SS-6001"])

# 3. streaming: react to each event as it arrives
for event in [("SS-5002", "size_chart_viewed"), ("SS-5002", "added_second_size")]:
    print(f"streaming event {event[1]:18} for {event[0]} -> update risk and nudge the size guide")` },
    library: { why: 'A real model scoring 3,000 orders in one batch call and one order per request, a streaming rolling window that detects a broken size chart, and the mode chosen for three ShopSense needs.', src: `${DATA9}
from collections import deque
import numpy as np
from sklearn.linear_model import LogisticRegression

X, y, _ = make_orders(4000, seed=0)
model = LogisticRegression(max_iter=3000).fit(X, y)

# Batch: score all yesterday's orders at once (fast per order, answers are hours old)
batch = X[:3000]
scores = model.predict_proba(batch)[:, 1]
print(f"batch: 3,000 orders scored in one call; share flagged {np.mean(scores > 0.5):.0%}")

# Real-time: one order per request (fresh, but every request pays the overhead)
one = model.predict_proba(batch[:1])[:, 1][0]
print(f"real-time: one order per request (risk {one:.2f}); fresh, but each request pays network and overhead")

# Streaming: a rolling 10-minute window of footwear returns, updated as events arrive
window, alerts = deque(), []
events = [(m, "return" if m % 3 == 0 or 30 <= m <= 40 else "order") for m in range(0, 60, 2)]
for minute, kind in events:
    window.append((minute, kind))
    while window and window[0][0] <= minute - 10:
        window.popleft()
    rate = sum(k == "return" for _, k in window) / len(window)
    if len(window) >= 4 and rate > 0.6 and (not alerts or minute - alerts[-1] > 10):
        alerts.append(minute)
print("streaming: footwear return rate spiked; alert raised at minute", alerts, "(a size chart broke at minute 30)")

for need, pick in [("weekly email of risky carts", "batch"), ("size guide at checkout", "real-time"),
                   ("spot a broken size chart within minutes", "streaming")]:
    print(f"   {need:42} -> {pick}")` },
    prod: { colab: true, why: 'A chunked batch job writing scores with the model version to Parquet, and a streaming consumer thread reading events from a queue (standing in for Kafka or Pub/Sub) and scoring each one as it arrives.', src: `${DATA9}
import os, queue, tempfile, threading, time
import numpy as np, pandas as pd
from sklearn.linear_model import LogisticRegression

X, y, cats = make_orders(5000, seed=0)
model = LogisticRegression(max_iter=3000).fit(X[:4000], y[:4000])

# 1. A batch job: read a day's orders, score in chunks, write results with the model version
day = pd.DataFrame(X[4000:], columns=FEATURES); day.insert(0, "order_id", [f"SS-{9000 + i}" for i in range(len(day))])
out = []
for idx in np.array_split(np.arange(len(day)), 4):                 # chunks keep memory flat on big days
    chunk = day.iloc[idx]
    out.append(chunk[["order_id"]].assign(return_risk=model.predict_proba(chunk[FEATURES].to_numpy())[:, 1].round(3), model="return-risk:2"))
result = pd.concat(out)
path = os.path.join(tempfile.mkdtemp(), "scores_2026-12-01.parquet")
result.to_parquet(path, index=False)
print("batch job wrote", len(result), "scores ->", os.path.basename(path), "| top risks:", result.nlargest(2, "return_risk")["order_id"].tolist())

# 2. A streaming consumer: events arrive on a queue (Kafka, Pub/Sub or Kinesis in production) and are scored one by one
events, scored = queue.Queue(), []


def consumer():
    while True:
        e = events.get()
        if e is None:
            break
        p = float(model.predict_proba(np.array([e["features"]]))[0, 1])
        scored.append((e["order_id"], round(p, 3), round((time.perf_counter() - e["t"]) * 1000, 1)))


worker = threading.Thread(target=consumer); worker.start()
for i in range(5):
    events.put({"order_id": f"SS-77{i}", "features": X[4000 + i].tolist(), "t": time.perf_counter()})
events.put(None); worker.join()
print("streaming consumer scored:", [(o, p) for o, p, _ in scored])
print("each event scored within milliseconds of arriving (event -> score), versus up to 24 h for the nightly batch")` },
  },
  industry: {
    when: ['Every time you design how a model’s predictions reach the business.'],
    baseline: 'Batch by default; real-time where request-time information matters and latency is budgeted; streaming for minute-level freshness or alerts; results always stored with the model version.',
    tools: ['Schedulers (Airflow, Dagster, cron), Spark or pandas for batch', 'Model services for real-time (P9.06)', 'Kafka, Pub/Sub, Kinesis, Flink for streaming'],
    tradeoffs: ['Batch is cheap but stale; real-time is fresh but always on; streaming is fresh and complex.'],
    failures: ['Real-time APIs for predictions that could be computed nightly.', 'Batch scores used for decisions that need current information.', 'Streaming jobs nobody monitors, silently stopped.'],
    shopsense: 'ShopSense computes customer return history nightly, streams last-hour return rates, and scores at checkout in real time; a streaming alert caught a broken footwear size chart in 6 minutes during the 2025 sale.',
    interview: [
      ['When would you choose batch over real-time inference?', 'When predictions can be computed ahead and slightly stale answers are acceptable; it is cheaper and simpler.'],
      ['What is streaming inference useful for?', 'Reacting to events within seconds or minutes and keeping fast-changing features fresh.'],
    ],
  },
  quiz: [
    { q: 'A weekly risky-cart email needs…', opts: ['Real-time', 'Batch', 'Streaming', 'A GPU'], a: 1, why: 'Day-old scores are fine.' },
    { q: 'The size guide at checkout needs…', opts: ['Batch', 'Real-time', 'Nothing', 'A weekly job'], a: 1, why: 'Depends on this order, now.' },
    { q: 'Spotting a broken size chart within minutes calls for…', opts: ['Batch', 'Streaming', 'Manual review', 'A registry'], a: 1, why: 'Events, rolling windows.' },
    { q: 'Nightly batch with a 1-hour run: average age of a score?', opts: ['1 h', '~13 h', '24 h', '0'], a: 1, why: 'Half the interval plus run time.' },
    { q: 'Which is most complex to operate?', opts: ['Batch', 'Real-time', 'Streaming', 'All equal'], a: 2, why: 'Always running, ordering, state.' },
  ],
  exercise: {
    task: ['Write <code>choose_mode(freshness_minutes, requests_per_day)</code>: return <code>"batch"</code> if freshness of a day or more (≥ 1440 minutes) is acceptable; <code>"real-time"</code> if freshness must be under 1 minute (≤ 1); otherwise <code>"streaming"</code>.'],
    starter: `def choose_mode(freshness_minutes, requests_per_day):
    pass


print(choose_mode(1440, 100000), choose_mode(0.01, 50000), choose_mode(5, 2000000))`,
    check: `assert choose_mode(1440, 100000) == "batch"
assert choose_mode(0.01, 50000) == "real-time"
assert choose_mode(5, 2000000) == "streaming"
assert choose_mode(1, 10) == "real-time"`,
    solution: `def choose_mode(freshness_minutes, requests_per_day):
    if freshness_minutes >= 24 * 60:
        return "batch"
    if freshness_minutes <= 1 and requests_per_day > 0:
        return "real-time"
    return "streaming"


print(choose_mode(1440, 100000), choose_mode(0.01, 50000), choose_mode(5, 2000000))`,
    hint: 'Check the batch case first, then real-time, else streaming.',
  },
};

// ===================================================================== P9.10
const l10 = {
  id: 'p9-10', title: 'Serving LLMs', time: '45 minutes',
  sub: 'LLMs are served differently from small models: they need GPUs, gigabytes of memory for weights and for every active conversation, and clever batching to be affordable. This lesson estimates GPU memory (weights and KV cache), shows how batching trades per-user speed for throughput, compares self-hosting with a hosted API, and builds a client with timeouts and a fallback provider. vLLM is used as the example server; running it needs a GPU machine.',
  plain: 'A tandoor is expensive and hot: it pays off only when it is full. Baking one naan at a time wastes it; filling it with twenty at once makes each naan barely slower and the batch far cheaper. And when the tandoor breaks on a busy night, the kitchen has a backup: buy naan from the shop next door rather than turn customers away.',
  terms: [
    ['GPU memory (VRAM)', 'Where the model weights and the running conversations must fit.'],
    ['Quantisation', 'Storing weights in fewer bits (int8, int4) to save memory, with a small quality cost (P5.07).'],
    ['KV cache', 'Keys and values stored for every token of every active request, so decoding does not recompute them.'],
    ['Continuous batching', 'Adding and removing requests from the GPU batch at every step, for high throughput.'],
    ['vLLM', 'A popular open-source LLM server with continuous batching and an OpenAI-compatible API.'],
    ['Fallback provider', 'A second model or provider used when the first is slow or down.'],
  ],
  learn: ['Estimate GPU memory for weights and KV cache, with and without quantisation', 'Explain batching’s throughput vs latency trade-off and when self-hosting pays off', 'Call an OpenAI-compatible server with timeouts and fall back to another provider'],
  legend: [[MODEL, 'weights'], [DATA, 'KV cache'], [SIGNAL, 'request'], [GOOD, 'fits / fast'], [BAD, 'does not fit / slow']],
  steps: [
    {
      lv: 'f', t: 'Hosted API or your own model?', b: ['P5 used hosted APIs: send text, pay per token, someone else runs the GPUs. Self-hosting an open-weights model means renting GPUs and running a server yourself.', 'Self-host when data must stay in-house, when traffic is steady and high enough to keep GPUs busy, or for a custom fine-tuned model.'],
      n: 'Two ways to get LLM answers.',
      s: {
        a: Tl('hosted API:\npay per token', 0, 1.0, { top: 1, c: 'blue', w: 3.0, d: 1.6, fs: 10.5 }),
        s: Tl('self-hosted:\nrent GPUs,\nrun the server', 5.6, 1.0, { top: 1, c: 'violet', w: 3.0, d: 1.8, fs: 10.5 }),
      },
    },
    {
      lv: 'f', t: 'Weights must fit in GPU memory', b: ['Memory for weights ≈ parameters × bytes per parameter. An 8B model in 16-bit takes 16 GB; in 4-bit about 4 GB. A 70B model needs 140 GB in 16-bit: several GPUs, or 4-bit on a big one.', 'Quantisation lets a model fit on a smaller GPU with a small loss in quality.'],
      n: 'Bars: 8B model weights at three precisions.',
      clear: true,
      s: mg(bars('w', [16, 8, 4].map((v) => v / 4 + 0.3), { x: 0, y: 0, dx: 2.2, c: 'violet', w: 1.3, d: 1.3, labels: ['16-bit 16 GB', '8-bit 8 GB', '4-bit 4 GB'] }), {}),
    },
    {
      lv: 'i', t: 'Every conversation needs memory too', b: ['While generating, the server keeps a KV cache for every token of every active request. For an 8B-class model: 0.5 GB for one 4,096-token request, 8.6 GB for 16 of them, 34 GB for 64.', 'So a 24 GB GPU running a 16 GB model can hold about eight long conversations at once. Shorter context limits and quantised caches allow more.'],
      n: 'Weights plus KV cache must fit together.',
      clear: true,
      s: mg(bars('k', [0.5, 8.6, 34.4].map((v) => Math.sqrt(v) * 0.7 + 0.2), { x: 0, y: 0, dx: 2.2, c: 'blue', w: 1.3, d: 1.3, labels: ['1 user 0.5 GB', '16 users 8.6 GB', '64 users 34 GB'] }), { k2: { c: 'coral' } }),
    },
    {
      lv: 'i', t: 'Batching: many users per step', b: ['Generating one token for 32 users at once takes 37 ms instead of 19 ms for one user: each user sees tokens a bit slower, but total throughput rises from 54 to 860 tokens a second.', 'Continuous batching (vLLM and similar servers) keeps the batch full as requests start and finish.'],
      n: 'Bars: total tokens per second by batch size.',
      clear: true,
      s: mg(bars('t', [54, 351, 860, 1135].map((v) => v / 260 + 0.2), { x: 0, y: 0, dx: 2.0, c: 'green', w: 1.2, d: 1.2, labels: ['batch 1', '8', '32', '64'] }), {}),
    },
    {
      lv: 'a', t: 'When does self-hosting pay?', b: ['A GPU costs the same per hour whether busy or idle. At full utilisation the illustrative self-hosted cost is about ₹45 per million tokens, the same as a small hosted model; at 30% utilisation it is ₹150; at 10%, ₹450.', 'Most teams start with hosted APIs and self-host specific, steady, high-volume or data-sensitive workloads.'],
      n: 'Cost per million tokens at three utilisation levels.',
      clear: true,
      s: mg(bars('c', [45.5, 151.5, 454.5].map((v) => Math.log10(v) * 1.6 - 1.8), { x: 0, y: 0, dx: 2.2, c: 'violet', w: 1.3, d: 1.3, labels: ['100%: ₹45', '30%: ₹152', '10%: ₹455'] }), { c2: { c: 'coral' } }, {
        api: Tl('hosted API:\n₹45', 7.6, 0.6, { top: 1, c: 'blue', w: 2.4, d: 1.4, fs: 10.5 }),
      }),
    },
    {
      lv: 'a', t: 'Timeouts and fallbacks', b: ['The self-hosted server is overloaded on sale night and answers in 9 seconds. The client gives it 3 seconds, then falls back to a hosted API that answers in 1.2 seconds. Customers get an answer; an alert tells the team.', 'vLLM exposes an OpenAI-compatible API, so the same client code talks to both: only the base URL and model name change.'],
      n: 'Self-hosted first; hosted API if it is too slow.',
      clear: true,
      s: {
        c: B('client', 0, 1.6, { c: 'slate', w: 2.2, d: 1.4, h: 0.8, fs: 10.5 }),
        s: Tl('self-hosted\nvLLM: 9 s >\n3 s timeout', 4.4, -0.2, { top: 1, c: 'coral', w: 3.4, d: 1.8, fs: 10 }),
        h: Tl('hosted API:\n1.2 s ✓', 4.4, 3.0, { top: 1, c: 'green', w: 3.0, d: 1.4, fs: 10 }),
      },
      l: { a: L('c', 's', { dash: 1, c: 'coral' }), b: L('c', 'h', { flow: 1, c: 'green' }) },
    },
  ],
  math: {
    blocks: [
      { h: 'Weights', f: 'GB ≈ parameters (billions) × bits ÷ 8' },
      { h: 'KV cache', f: 'bytes ≈ 2 × layers × KV heads × head size × tokens × requests × bytes per value' },
      { h: 'Self-hosted cost per million tokens', f: '₹ ≈ GPU price per hour ÷ (tokens per second × 3,600 × utilisation) × 10⁶' },
    ],
    example: {
      intro: 'An 8B model, 16-bit, on a 24 GB GPU; KV cache 0.54 GB per 4,096-token request; 10% headroom.',
      steps: ['Weights 16 GB; 8 users add 4.3 GB; total with headroom ≈ <b>22.3 GB</b>: fits.', '16 users: (16 + 8.6) × 1.1 ≈ <b>27 GB</b>: does not fit.', 'With 4-bit weights (4 GB) and 32 users (17.2 GB): (4 + 17.2) × 1.1 ≈ 23.3 GB: fits, four times the users.'],
    },
  },
  code: {
    scratch: { why: 'Weights memory for an 8B and a 70B model at 16, 8 and 4 bits, and what fits on a 24 GB GPU.', src: `# How much GPU memory does an LLM need? Weights first: parameters x bytes per parameter
BYTES = {"fp16/bf16": 2, "int8": 1, "int4": 0.5}
for name, params_b in [("8B model", 8), ("70B model", 70)]:
    sizes = ", ".join(f"{q}: {params_b * b:.0f} GB" for q, b in BYTES.items())
    print(f"{name:10} weights -> {sizes}")
print("a 24 GB GPU fits an 8B model in fp16 (16 GB) with room for the KV cache; a 70B model needs int4 or several GPUs")` },
    library: { why: 'KV-cache memory as conversations grow, throughput vs per-user speed at four batch sizes, and self-hosted vs API cost per million tokens at three utilisation levels (illustrative prices).', src: `import math

# 1. KV cache: every token in every active request keeps keys and values in GPU memory
def kv_cache_gb(layers, kv_heads, head_dim, tokens, requests, bytes_=2):
    return 2 * layers * kv_heads * head_dim * tokens * requests * bytes_ / 1e9

print("KV cache for an 8B-class model (32 layers, 8 KV heads, 128 dims):")
for reqs in (1, 16, 64):
    print(f"   {reqs:3} requests x 4,096 tokens -> {kv_cache_gb(32, 8, 128, 4096, reqs):5.1f} GB")

# 2. Batching: the GPU does many requests per step almost as fast as one
STEP_MS = lambda batch: 18 + 0.6 * batch                  # time per decoding step (illustrative)
print("\\nbatch  tokens/sec  ms per token for each user")
for b in (1, 8, 32, 64):
    print(f"{b:5}  {b * 1000 / STEP_MS(b):10.0f}  {STEP_MS(b):8.1f}")

# 3. Self-host or API? (illustrative prices)
gpu_per_hour, tokens_per_sec_at_load = 180.0, 1100            # Rs per hour for one GPU; realistic throughput with batching
self_cost = gpu_per_hour / (tokens_per_sec_at_load * 3600) * 1e6
api_cost = 45.0                                               # Rs per million output tokens for a small hosted model
for util in (1.0, 0.3, 0.1):
    print(f"self-hosted at {util:4.0%} utilisation: Rs {self_cost / util:6.1f} per million tokens   (API: Rs {api_cost})")
print("self-hosting pays off only with steady, high utilisation, or when data must stay in-house")` },
    prod: { colab: true, why: 'A GPU memory planner, the vLLM serve command for a GPU machine, and a client that calls an OpenAI-compatible server with a timeout and falls back to a hosted API (simulated here; set VLLM_URL to call a real server).', src: `import os, time

# 1. Plan the GPU: weights + KV cache + headroom
def plan(params_b, quant_bytes, ctx, concurrent, layers=32, kv_heads=8, head_dim=128, gpu_gb=24):
    weights = params_b * quant_bytes
    kv = 2 * layers * kv_heads * head_dim * ctx * concurrent * 2 / 1e9
    need = (weights + kv) * 1.1
    return f"{params_b}B x {quant_bytes} B/param, {concurrent} users x {ctx} tokens: {need:5.1f} GB of {gpu_gb} GB -> {'fits' if need <= gpu_gb else 'does NOT fit'}"

for args in [(8, 2, 4096, 8), (8, 2, 4096, 16), (8, 0.5, 4096, 32)]:
    print(plan(*args))

# 2. Serving with vLLM (needs a GPU machine): an OpenAI-compatible server with continuous batching
print("\\non a GPU machine:  vllm serve <model> --max-model-len 4096 --gpu-memory-utilization 0.9")

# 3. A client with timeouts and a fallback provider: self-hosted first, hosted API if it is slow or down
def call_provider(name, prompt, timeout_s):
    if name == "self-hosted" and os.environ.get("VLLM_URL"):
        from openai import OpenAI
        r = OpenAI(base_url=os.environ["VLLM_URL"], api_key="none", timeout=timeout_s).chat.completions.create(
            model=os.environ.get("VLLM_MODEL", "local"), messages=[{"role": "user", "content": prompt}])
        return r.choices[0].message.content
    simulated = {"self-hosted": 9.0, "hosted-api": 1.2}[name]           # stand-in latencies: the self-hosted GPU is overloaded
    if simulated > timeout_s:
        raise TimeoutError(f"{name} took longer than {timeout_s}s")
    return f"[{name}] Silk sarees can be exchanged within 7 days."


def answer(prompt, chain=(("self-hosted", 3.0), ("hosted-api", 5.0))):
    for name, timeout_s in chain:
        try:
            t = time.perf_counter(); text = call_provider(name, prompt, timeout_s)
            return text, name
        except Exception as e:
            print(f"   {name} failed: {e}; trying the next provider")
    return "Sorry, please try again in a minute.", "none"


print("\\n", answer("Can I exchange a silk saree?"))` },
  },
  industry: {
    when: ['Any application calling LLMs at scale; self-hosting decisions.'],
    baseline: 'Start with hosted APIs; self-host only for steady high volume, data residency or custom models; plan memory for weights and KV cache; use a server with continuous batching; set timeouts, retries and a fallback provider; monitor tokens, latency and cost per request.',
    tools: ['vLLM, SGLang, TensorRT-LLM, Hugging Face TGI', 'Managed endpoints on cloud platforms', 'OpenAI-compatible APIs and LLM gateways for routing and fallbacks'],
    tradeoffs: ['Bigger batches raise throughput and lower cost but slow each user’s tokens.', 'Quantisation saves memory and money with a small quality loss.'],
    failures: ['GPUs rented for peak traffic sitting idle most of the day.', 'No timeout, so a slow model freezes the chat.', 'Context limits set so high that only two users fit on a GPU.'],
    shopsense: 'ShopSense uses a hosted API for its assistant and self-hosts a small open model only for nightly bulk classification of reviews, where its GPUs run near full utilisation.',
    interview: [
      ['What limits how many concurrent requests an LLM server can handle?', 'GPU memory for the KV cache of active requests, plus compute; context length, batch size and quantisation decide it.'],
      ['When does self-hosting an LLM make sense?', 'With steady, high utilisation, data that must stay in-house, or a custom model; otherwise hosted APIs are usually cheaper and simpler.'],
    ],
  },
  quiz: [
    { q: 'An 8B model in 16-bit needs about…', opts: ['8 GB', '16 GB', '32 GB', '1 GB'], a: 1, why: '8 × 2 bytes.' },
    { q: 'The KV cache grows with…', opts: ['Model name', 'Tokens × active requests', 'Disk size', 'Temperature'], a: 1, why: 'Per token, per request.' },
    { q: 'Larger batches mainly…', opts: ['Lower throughput', 'Raise throughput, slightly slow each user', 'Remove the KV cache', 'Change answers'], a: 1, why: 'The trade-off.' },
    { q: 'A self-hosted GPU at 10% utilisation is…', opts: ['Cheapest', 'Expensive per token', 'Free', 'Faster'], a: 1, why: 'Idle time is paid for.' },
    { q: 'The self-hosted server takes 9 s; the timeout is 3 s. The client should…', opts: ['Wait forever', 'Fall back to another provider', 'Crash', 'Retry ten times'], a: 1, why: 'Answer the customer.' },
  ],
  exercise: {
    task: ['Write <code>weights_gb(params_billion, bits)</code>: memory for the weights in GB, i.e. parameters (billions) × bits ÷ 8.'],
    starter: `def weights_gb(params_billion, bits):
    pass


print(weights_gb(8, 16), weights_gb(70, 4))`,
    check: `assert weights_gb(8, 16) == 16
assert weights_gb(70, 4) == 35
assert weights_gb(8, 8) == 8`,
    solution: `def weights_gb(params_billion, bits):
    return params_billion * bits / 8


print(weights_gb(8, 16), weights_gb(70, 4))`,
    hint: 'One multiplication and one division.',
  },
};

// ===================================================================== P9.11
const l11 = {
  id: 'p9-11', title: 'CI/CD for ML', time: '40 minutes',
  sub: 'Continuous integration (CI) runs automatic checks on every change; continuous delivery (CD) builds and releases what passes. For ML the checks go beyond code tests: data checks, a training run, an evaluation gate against the champion (P8.12 did this for agents) and an image build. This lesson builds that pipeline step by step and writes a real GitHub Actions workflow whose tests catch the percent-vs-fraction bug from P9.04.',
  plain: 'Before any new dish reaches diners, the kitchen runs the same routine: check the ingredients delivered today, cook a test portion, taste it against the current dish, and only then add it to the menu. Nobody skips the routine because they are in a hurry, because the routine is automatic.',
  terms: [
    ['CI (continuous integration)', 'Automatic checks on every pull request: lint, tests, data checks, evaluation.'],
    ['CD (continuous delivery)', 'Automatically building, versioning and releasing what passed.'],
    ['Pipeline', 'An ordered set of steps; a failing step stops it (non-zero exit code, O.01).'],
    ['Data checks', 'Schema, missing values, ranges and distribution checks on training data.'],
    ['Evaluation gate', 'The new model must beat a threshold and not be worse than the champion.'],
    ['GitHub Actions', 'GitHub’s CI/CD service, configured with YAML workflow files.'],
  ],
  learn: ['Design an ML pipeline: lint, tests, data checks, train, evaluate, build', 'Stop bad data and weaker models automatically before they reach the registry', 'Write a GitHub Actions workflow and tests that run on every pull request'],
  legend: [[SIGNAL, 'step'], [DATA, 'data check'], [MODEL, 'evaluation'], [GOOD, 'pass'], [BAD, 'fail and stop']],
  steps: [
    {
      lv: 'f', t: 'Checks on every change', b: ['Every pull request triggers the same steps: lint, unit tests, data checks, evaluation gate, build image. Each step either passes or stops the pipeline.', 'Commit 8be0d14 passes everything; commit 91ac2e3 fails the data checks and nothing is deployed.'],
      n: 'Green until the first failure; then stop.',
      s: mg(row('p', ['lint', 'unit\ntests', 'data\nchecks', 'evaluation\ngate', 'build\nimage'], { x: 0, y: 0, dx: 3.2, c: 'green', w: 2.4, d: 1.6, top: 1, fs: 10 }), {}),
      l: { a: L('p0', 'p1', { flow: 1 }), b: L('p1', 'p2', { flow: 1 }), c: L('p2', 'p3', { flow: 1 }), d: L('p3', 'p4', { flow: 1 }) },
    },
    {
      lv: 'f', t: 'Tests catch the quiet bugs', b: ['A unit test says <code>discount(4800, 6400) == 0.25</code>. When someone changes the function to return a percent, the test fails, the pipeline exits with code 1, and the pull request cannot merge.', 'The training-serving skew from P9.04 is stopped by a two-line test.'],
      n: 'Coral: the test that blocks the bad change.',
      clear: true,
      s: {
        c: Tl('change:\nreturn … × 100', 0, 1.0, { top: 1, c: 'amber', w: 2.8, d: 1.6, fs: 10 }),
        t: B('pytest', 4.4, 1.0, { c: 'violet', w: 2.2, d: 1.4, h: 0.8, fs: 10.5 }),
        f: Tl('1 failed\nexit code 1\nPR blocked', 8.4, 1.0, { top: 1, c: 'coral', w: 2.8, d: 1.8, fs: 10 }),
      },
      l: { a: L('c', 't', { flow: 1 }), b: L('t', 'f', { flow: 1, c: 'coral' }) },
    },
    {
      lv: 'i', t: 'Check the data, not just the code', b: ['An upstream export broke 30 prices into missing values. Data checks (schema, missing values, ranges, return rate between 20% and 50%) stop the pipeline before training on bad data.', 'Many ML incidents start with data, not code.'],
      n: 'Bad data stops the pipeline at step 3.',
      clear: true,
      s: mg(row('d', ['schema:\n10 columns ✓', 'missing\nvalues: 30 ✗', 'ranges', 'return rate'], { x: 0, y: 0, dx: 3.0, c: 'green', w: 2.6, d: 1.6, top: 1, fs: 10 }), { d1: { c: 'coral' }, d2: { c: 'slate' }, d3: { c: 'slate' } }, {
        s: T('stopped: nothing trained', 3.0, 2.8, { z: 0.1, fs: 11, b: 1, c: 'coral' }),
      }),
    },
    {
      lv: 'i', t: 'An evaluation gate against the champion', b: ['CI trains the candidate on the versioned data and compares it with the champion (P9.05): commit c07d55b over-regularised the model, AUC 0.601 vs 0.736, so the gate fails.', 'Passing candidates are registered but wait for a person’s approval before becoming champion.'],
      n: 'Bars: candidate AUC vs champion.',
      clear: true,
      s: mg(bars('a', [0.736, 0.736, 0.601].map((v) => (v - 0.5) * 10), { x: 0, y: 0, dx: 2.4, c: 'green', w: 1.4, d: 1.4, labels: ['champion 0.736', '8be0d14 0.736', 'c07d55b 0.601'] }), { a0: { c: 'violet' }, a2: { c: 'coral' } }),
    },
    {
      lv: 'a', t: 'A GitHub Actions workflow', b: ['<code>.github/workflows/ml-ci.yml</code>: on every pull request, install from the lock file, run pytest, train and evaluate. On merges to main, a second job (which <code>needs</code> the first) builds and pushes the image tagged with the commit.', 'The same tests run locally with <code>pytest</code> before pushing.'],
      n: 'Two jobs: test-train-evaluate, then build-image.',
      clear: true,
      s: {
        a: B('test-train-\nevaluate', 0, 1.2, { c: 'blue', w: 3.0, d: 1.6, h: 0.9, fs: 10 }),
        b: B('build-image\n(main only)', 5.4, 1.2, { c: 'blue', w: 3.0, d: 1.6, h: 0.9, fs: 10 }),
        r: Cy('registry:\ngit-<sha>', 10.6, 1.6, { c: 'violet', r: 1.0, h: 1.1, fs: 9.5 }),
      },
      l: { a: L('a', 'b', { flow: 1 }), b: L('b', 'r', { flow: 1 }) },
    },
    {
      lv: 'a', t: 'Continuous training and delivery', b: ['Beyond code changes, pipelines can be triggered by new data or by drift (P9.14): retrain, run the same gates, register a candidate. Delivery then moves it through a safe release (P9.12) after approval.', 'Keep the pipeline fast (minutes for pull requests); run long training jobs on a schedule or on demand.'],
      n: 'Code, data or drift can start the pipeline.',
      clear: true,
      s: mg(row('t', ['trigger:\ncode · data ·\ndrift', 'train +\ngates', 'register\ncandidate', 'approve', 'safe release\n(P9.12)'], { x: 0, y: 0, dx: 3.2, c: 'blue', w: 2.4, d: 1.8, top: 1, fs: 9.5 }), { t0: { c: 'amber' }, t3: { c: 'violet' }, t4: { c: 'green' } }, {}),
      l: { a: L('t0', 't1', { flow: 1 }), b: L('t1', 't2', { flow: 1 }), c: L('t2', 't3', { flow: 1 }), d: L('t3', 't4', { flow: 1 }) },
    },
  ],
  math: {
    blocks: [
      { h: 'Cost of a bug by where it is caught', f: 'cost(stage) grows roughly 10× per stage: laptop → CI → staging → production' },
      { h: 'Gate', f: 'pass if AUC_candidate ≥ AUC_champion − tolerance and data checks pass' },
    ],
    example: {
      intro: 'A skew bug costs 10 minutes to fix in CI, about 2 hours in staging, and in production about ₹2,000 a minute until rolled back plus a day of clean-up.',
      steps: ['Caught by a unit test in CI: <b>10 minutes</b>.', 'Caught in production after 3 hours: 180 × ₹2,000 = <b>₹3,60,000</b> plus the clean-up.', 'The test took two minutes to write.'],
    },
  },
  code: {
    scratch: { why: 'A pipeline as an ordered list of checks where the first failure stops everything.', src: `# A pipeline is a list of checks run on every change; the first failure stops it
def run_pipeline(steps):
    for name, ok in steps:
        print(f"  {'PASS' if ok else 'FAIL'}  {name}")
        if not ok:
            return "stopped: nothing is deployed"
    return "all green: ready to deploy"

print("commit 8be0d14:"); print(" ", run_pipeline([("lint", True), ("unit tests", True), ("data checks", True), ("evaluation gate", True), ("build image", True)]))
print("commit 91ac2e3:"); print(" ", run_pipeline([("lint", True), ("unit tests", True), ("data checks", False), ("evaluation gate", True), ("build image", True)]))` },
    library: { why: 'An ML pipeline in Python: data checks, training, an evaluation gate against the champion and an image tag, run on three commits (good, broken data, over-regularised model).', src: `${DATA9}
import numpy as np
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import roc_auc_score

CHAMPION_AUC = 0.736


def data_checks(X, y):
    problems = []
    if X.shape[1] != len(FEATURES): problems.append("wrong number of columns")
    if np.isnan(X).any(): problems.append("missing values")
    if (X[:, 0] <= 0).any(): problems.append("non-positive prices")
    if not 0.2 < y.mean() < 0.5: problems.append(f"return rate {y.mean():.0%} outside 20-50%")
    return problems


def pipeline(commit, X, y, C=1.0):
    log = [f"commit {commit}"]
    probs = data_checks(X, y)
    if probs:
        return log + [f"  FAIL data checks: {probs}", "  stopped"]
    log.append("  PASS data checks")
    m = LogisticRegression(C=C, max_iter=3000).fit(X[:2400], y[:2400])
    auc = roc_auc_score(y[2400:], m.predict_proba(X[2400:])[:, 1])
    if auc < CHAMPION_AUC - 0.005:
        return log + [f"  FAIL evaluation gate: AUC {auc:.3f} < champion {CHAMPION_AUC} - 0.005", "  stopped"]
    log.append(f"  PASS evaluation gate: AUC {auc:.3f}")
    return log + [f"  PASS build image return-risk:git-{commit}", "  -> register as candidate; waits for approval"]


X, y, _ = make_orders(3000, seed=0)
for line in pipeline("8be0d14", X, y): print(line)
Xbad = X.copy(); Xbad[10:40, 0] = np.nan                          # an upstream export broke the price column
for line in pipeline("91ac2e3", Xbad, y): print(line)
for line in pipeline("c07d55b", X, y, C=0.0005): print(line)        # someone over-regularised the model` },
    prod: { colab: true, why: 'A real repository with a GitHub Actions workflow (test-train-evaluate, then build-image on main) and pytest tests; the tests pass, then catch the percent-vs-fraction change and exit with code 1.', src: `import os, subprocess, sys, tempfile, textwrap, yaml

# A real repository layout with tests and a GitHub Actions workflow, and the same checks run locally with pytest
repo = tempfile.mkdtemp()
files = {
    ".github/workflows/ml-ci.yml": textwrap.dedent("""
        name: return-risk CI
        on:
          pull_request:
          push:
            branches: [main]
        jobs:
          test-train-evaluate:
            runs-on: ubuntu-latest
            steps:
              - uses: actions/checkout@v4
              - uses: actions/setup-python@v5
                with: {python-version: "3.12"}
              - run: pip install -r requirements.lock
              - run: pytest -q tests/
              - run: python train.py --data data/orders.csv --out model.skops
              - run: python evaluate.py --min-auc 0.70 --compare-to champion
          build-image:
            needs: test-train-evaluate
            if: github.ref == 'refs/heads/main'
            runs-on: ubuntu-latest
            steps:
              - uses: actions/checkout@v4
              - run: docker build -t registry.shopsense.example/return-risk:git-\${{ github.sha }} .
              - run: docker push registry.shopsense.example/return-risk:git-\${{ github.sha }}
    """),
    "features.py": "def discount(price, mrp):\\n    return (mrp - price) / mrp\\n",
    "tests/test_features.py": textwrap.dedent("""
        import sys, os
        sys.path.insert(0, os.path.dirname(os.path.dirname(__file__)))
        from features import discount

        def test_discount_is_a_fraction():
            assert discount(4800, 6400) == 0.25

        def test_no_discount():
            assert discount(6400, 6400) == 0
    """),
    "tests/test_data.py": textwrap.dedent("""
        def test_schema_and_ranges():
            rows = [{"price": 6400, "discount": 0.2, "returned": 0}, {"price": 1200, "discount": 0.0, "returned": 1}]
            assert all(r["price"] > 0 and 0 <= r["discount"] <= 0.9 and r["returned"] in (0, 1) for r in rows)
    """),
}
for path, text in files.items():
    full = os.path.join(repo, path); os.makedirs(os.path.dirname(full), exist_ok=True); open(full, "w").write(text.lstrip())

wf = yaml.safe_load(open(os.path.join(repo, ".github/workflows/ml-ci.yml")))
print("workflow jobs:", list(wf["jobs"]), "| build-image needs:", wf["jobs"]["build-image"]["needs"])
print("steps:", [s.get("run", s.get("uses")).split()[0] for s in wf["jobs"]["test-train-evaluate"]["steps"]])
r = subprocess.run([sys.executable, "-m", "pytest", "-q", "-p", "no:cacheprovider", "tests"], cwd=repo, capture_output=True, text=True)
print("pytest:", r.stdout.strip().splitlines()[-1], "| exit code", r.returncode)

open(os.path.join(repo, "features.py"), "w").write("def discount(price, mrp):\\n    return round((mrp - price) / mrp * 100)\\n")
r = subprocess.run([sys.executable, "-m", "pytest", "-q", "-p", "no:cacheprovider", "tests"], cwd=repo, capture_output=True, text=True)
print("after someone changes discount to a percent:", r.stdout.strip().splitlines()[-1], "| exit code", r.returncode, "-> the pull request is blocked")` },
  },
  industry: {
    when: ['Every ML repository with more than one contributor or any production model.'],
    baseline: 'On every pull request: lint, unit tests, data checks, a quick train and evaluation gate; on main: build and push a versioned image and register a candidate; releases after approval through safe deployment.',
    tools: ['GitHub Actions, GitLab CI, Jenkins', 'pytest, data validation (Great Expectations, Pandera)', 'MLflow, DVC and container registries'],
    tradeoffs: ['More checks catch more problems but slow pull requests; keep fast checks on PRs, long ones scheduled.'],
    failures: ['Pipelines that only test code, not data.', 'Evaluation gates that compare against a fixed number instead of the champion.', 'Flaky tests that people learn to ignore.'],
    shopsense: 'ShopSense’s return-risk repo runs tests, data checks and an evaluation gate in 6 minutes on every pull request; the percent-vs-fraction bug has not returned since its test was added.',
    interview: [
      ['How is CI/CD for ML different from regular software?', 'It also validates data, trains and evaluates models against the current champion, and versions data and models alongside code.'],
      ['What would you put in an evaluation gate?', 'A minimum metric, no regression versus the champion beyond a tolerance, checks on important slices and safety, and latency or size limits.'],
    ],
  },
  quiz: [
    { q: 'CI runs…', opts: ['Only at release', 'Automatic checks on every change', 'Manual tests once a year', 'In production only'], a: 1, why: 'Every pull request.' },
    { q: 'A test fails in CI. The pipeline…', opts: ['Continues', 'Stops; the change cannot merge', 'Deletes the repo', 'Ignores it'], a: 1, why: 'Non-zero exit code.' },
    { q: 'Which is a data check?', opts: ['Code style', 'Missing values and ranges', 'Docker tags', 'Commit message length'], a: 1, why: 'Validate the data.' },
    { q: 'The evaluation gate compares the candidate with…', opts: ['Nothing', 'The current champion', 'A random model', 'Last year’s report'], a: 1, why: 'No regressions.' },
    { q: 'Which job should build and push the image?', opts: ['Every PR job', 'A job that needs the tests and runs on main', 'A laptop', 'Production'], a: 1, why: 'Only tested code ships.' },
  ],
  exercise: {
    task: ['Write <code>check_batch(rows)</code>: return a list of problems like <code>"row 1: price"</code> for rows whose price is missing, NaN or not positive, and <code>"row 1: returned"</code> for rows whose <code>returned</code> is not 0 or 1.'],
    starter: `import math


def check_batch(rows):
    pass


print(check_batch([{"price": 6400, "returned": 0}, {"price": -1, "returned": 2}]))`,
    check: `assert check_batch([{"price": 6400, "returned": 0}, {"price": -1, "returned": 2}]) == ["row 1: price", "row 1: returned"]
assert check_batch([{"price": float("nan"), "returned": 1}]) == ["row 0: price"]
assert check_batch([{"returned": 0}]) == ["row 0: price"]
assert check_batch([]) == []`,
    solution: `import math


def check_batch(rows):
    problems = []
    for i, r in enumerate(rows):
        if r.get("price") is None or (isinstance(r["price"], float) and math.isnan(r["price"])) or r["price"] <= 0:
            problems.append(f"row {i}: price")
        if r.get("returned") not in (0, 1):
            problems.append(f"row {i}: returned")
    return problems


print(check_batch([{"price": 6400, "returned": 0}, {"price": -1, "returned": 2}]))`,
    hint: 'Check for None first, then NaN with <code>math.isnan</code>, then ≤ 0.',
  },
};

// ===================================================================== P9.12
const l12 = {
  id: 'p9-12', title: 'Releasing safely: deployment strategies', time: '40 minutes',
  sub: 'Even a model that passed every offline gate can misbehave on real traffic. Safe releases limit the damage: shadow mode (the new model answers privately), canary (a small share of traffic first, with automatic rollback), blue-green (switch everything at once, switch back instantly) and A/B tests (measure the business effect properly). Feature flags let you turn a model off without a deploy.',
  plain: 'A new dish is first cooked quietly alongside the old one and tasted by the staff (shadow), then served to one table (canary), then to the whole room if diners like it. The old dish stays prepped, so the kitchen can switch back the moment something is wrong (blue-green). Whether diners actually order more is measured over two weeks, not judged from one evening (A/B test).',
  terms: [
    ['Shadow deployment', 'The new model receives real requests, but its answers are only logged, never shown.'],
    ['Canary release', 'Send a small share of traffic (5%) to the new version, watch metrics, then increase.'],
    ['Blue-green', 'Two full environments; switch all traffic from one to the other, and back if needed.'],
    ['A/B test', 'Split users randomly between versions and compare a business metric with statistics.'],
    ['Automatic rollback', 'Reverting when metrics cross a threshold, without waiting for a person.'],
    ['Feature flag', 'A switch, outside the code, that turns a feature or model on for chosen users.'],
  ],
  learn: ['Choose between shadow, canary, blue-green and A/B releases', 'Run a canary that rolls back automatically on errors', 'Read an A/B test with a significance test and use feature flags to limit exposure'],
  legend: [[DATA, 'current version'], [MODEL, 'new version'], [SIGNAL, 'traffic split'], [GOOD, 'promoted'], [BAD, 'rolled back']],
  steps: [
    {
      lv: 'f', t: 'Offline gates are not enough', b: ['Return-risk v3 passed CI. On real traffic, a rare footwear category it never saw triggers errors in 3% of those requests. Releasing to everyone at once would hit every footwear customer.', 'Safe releases expose a new version gradually and watch.'],
      n: 'Real traffic finds what tests missed.',
      warn: true,
      s: {
        a: Tl('v3 passed\nall gates', 0, 1.0, { top: 1, c: 'green', w: 2.8, d: 1.4, fs: 10.5 }),
        b: Tl('real traffic:\n3% errors on\nfootwear', 5.0, 1.0, { top: 1, c: 'coral', w: 3.0, d: 1.8, fs: 10 }),
      },
      l: { a: L('a', 'b', { flow: 1, c: 'coral' }) },
    },
    {
      lv: 'f', t: 'Shadow: answer privately', b: ['The new model gets a copy of every live request; its answers are logged next to the current model’s, but customers only see the current one. Compare agreement, latency and errors with zero customer risk.', 'In the code, the new model disagrees on 2% of 2,000 live orders.'],
      n: 'Only the current model’s answers reach customers.',
      clear: true,
      s: {
        r: Tl('live\nrequest', 0, 1.6, { top: 1, c: 'amber', w: 2.2, d: 1.4, fs: 10.5 }),
        c: B('v2\n(current)', 4.4, 0, { c: 'blue', w: 2.4, d: 1.4, h: 0.8, fs: 10 }),
        n: B('v3\n(shadow)', 4.4, 3.2, { c: 'violet', w: 2.4, d: 1.4, h: 0.8, fs: 10 }),
        u: Tl('customer', 8.8, 0, { top: 1, c: 'green', w: 2.2, d: 1.2, fs: 10.5 }),
        g: Tl('log only:\n2% disagree', 8.8, 3.2, { top: 1, c: 'slate', w: 2.6, d: 1.4, fs: 10 }),
      },
      l: { a: L('r', 'c', { flow: 1 }), b: L('r', 'n', { flow: 1, c: 'violet' }), c: L('c', 'u', { flow: 1, c: 'green' }), d: L('n', 'g', { dash: 1, c: 'muted' }) },
    },
    {
      lv: 'i', t: 'Canary: a little traffic first', b: ['Send 5% of traffic to v3, then 25%, 50%, 100%, checking the error rate at each step. The good v3 passes every step. The buggy v3 shows 1.5% errors at 5% and is rolled back automatically: only 200 requests saw it.', 'The canary limits how many customers a bad release can hurt.'],
      n: 'The buggy version stops at 5%.',
      clear: true,
      s: mg(row('c', ['5%:\n1.5% errors', 'rollback', '25%', '100%'], { x: 0, y: 0, dx: 3.0, c: 'coral', w: 2.6, d: 1.6, top: 1, fs: 10 }), { c1: { c: 'violet' }, c2: { c: 'slate' }, c3: { c: 'slate' } }, {
        t: T('only 200 requests affected', 3.0, 2.8, { z: 0.1, fs: 11, b: 1, c: 'green' }),
      }),
    },
    {
      lv: 'i', t: 'Blue-green: switch, and switch back', b: ['Two complete environments: blue runs v2, green runs v3, fully started and tested. The router flips all traffic to green; if anything looks wrong, it flips back to blue in seconds.', 'Simple and instant, but every user moves at once and you pay for two environments during the switch.'],
      n: 'The router points at one environment.',
      clear: true,
      s: {
        r: B('router', 0, 1.6, { c: 'slate', w: 2.2, d: 1.4, h: 0.8, fs: 10.5 }),
        b: B('blue: v2', 5.0, 0, { c: 'blue', w: 2.4, d: 1.4, h: 0.8, fs: 10.5 }),
        g: B('green: v3', 5.0, 3.2, { c: 'green', w: 2.4, d: 1.4, h: 0.8, fs: 10.5 }),
      },
      l: { a: L('r', 'g', { flow: 1, c: 'green' }), b: L('r', 'b', { dash: 1, c: 'muted' }) },
    },
    {
      lv: 'a', t: 'A/B tests measure the business effect', b: ['Does v3’s size-guide prompt actually reduce returns? Split customers randomly: after 2 days, 37.0% vs 35.2% (p = 0.40, not significant); after 14 days with 7,000 per group, 37.0% vs 34.0% (p < 0.001).', 'Decide the metric and sample size before starting, and do not stop the test the moment it looks good.'],
      n: 'Bars: return rate A vs B after 14 days.',
      clear: true,
      s: mg(bars('a', [37.0, 34.0].map((v) => (v - 30) / 2), { x: 0, y: 0, dx: 2.6, c: 'blue', w: 1.5, d: 1.5, labels: ['A (v2) 37.0%', 'B (v3) 34.0%'] }), { a1: { c: 'green' } }, {
        p: T('p < 0.001 with 7,000 per group', 2.0, 3.6, { z: 0.1, fs: 11, b: 1, c: 'green' }),
      }),
    },
    {
      lv: 'a', t: 'Feature flags and automated rollouts', b: ['A feature flag turns v3 on for 10% of Coimbatore users without a deploy, and off again with one click. Each user lands in a stable bucket, so they always see the same model.', 'Tools such as Argo Rollouts or Flagger run canary steps and automatic analysis on Kubernetes; the steps are declared, not hand-run.'],
      n: 'A switch outside the code.',
      clear: true,
      s: mg(row('f', ['flag on:\n10% · Coimbatore', 'users u01,\nu07, u09 → v3', 'flag off:\neveryone → v2'], { x: 0, y: 0, dx: 3.6, c: 'green', w: 3.0, d: 1.6, top: 1, fs: 10 }), { f2: { c: 'slate' } }, {}),
    },
  ],
  math: {
    blocks: [
      { h: 'Customers exposed to a bad release', f: 'exposed ≈ canary share × traffic × time until rollback' },
      { h: 'Two-proportion z-test', f: 'z = (p_A − p_B) ÷ √( p(1 − p)(1/n_A + 1/n_B) ),   p = pooled rate' },
    ],
    example: {
      intro: '4,000 requests a minute; a bad version is detected after 5 minutes.',
      steps: ['Big-bang release: 4,000 × 5 = <b>20,000</b> requests affected.', '5% canary: 0.05 × 4,000 × 5 = <b>1,000</b> requests affected.', 'With automatic rollback after one bad step (2 minutes): 0.05 × 4,000 × 2 = 400.'],
    },
  },
  code: {
    scratch: { why: 'Blue-green in a few lines: a router variable pointing at one of two environments, switched and switched back.', src: `# Blue-green: two full environments; the router points at one. Switching is instant, and so is switching back.
envs = {"blue": "return-risk:2 (current)", "green": "return-risk:3 (new, tested)"}
router = "blue"
print("live:", router, "->", envs[router])
router = "green"; print("switch ->", router, "->", envs[router])
print("problem found! switch back ->", (router := "blue"), "->", envs[router])` },
    library: { why: 'Canary releases through 5%, 25%, 50% and 100% for a good and a buggy version (the buggy one rolls back at 5%), and a shadow comparison of two models on 2,000 live orders.', src: `${DATA9}
import numpy as np

rng = np.random.default_rng(3)


def serve(version, n):
    err = {"v2": 0.004, "v3-good": 0.004, "v3-bad": 0.03}[version]   # v3-bad has a bug for some footwear orders
    return int(rng.binomial(n, err))


def canary(new, steps=(5, 25, 50, 100), per_step=4000, max_err=0.01):
    for pct in steps:
        n_new = per_step * pct // 100
        errs = serve(new, n_new)
        rate = errs / max(n_new, 1)
        status = "OK" if rate <= max_err else "ROLLBACK"
        print(f"   {pct:3}% of traffic on {new}: {errs:3} errors in {n_new:4} ({rate:.2%}) {status}")
        if status == "ROLLBACK":
            return f"rolled back at {pct}%: only {n_new} of {per_step} requests in that step saw the bad version"
    return "promoted to 100%"


for v in ("v3-good", "v3-bad"):
    print(f"canary for {v}:"); print("  ", canary(v))

# Shadow: the new model sees real traffic, its answers are logged but never shown
X, y, _ = make_orders(2000, seed=7)
old = 1 / (1 + np.exp(-(X[:, 4] * 1.8 + X[:, 3] * 0.45 - 1.2)))
new = 1 / (1 + np.exp(-(X[:, 4] * 1.6 + X[:, 3] * 0.5 + X[:, 2] * 0.1 - 1.6)))
print(f"\\nshadow: new model disagrees with the current one on {np.mean((old > 0.5) != (new > 0.5)):.0%} of 2,000 live orders (no customer affected)")` },
    prod: { colab: true, why: 'An A/B test read with a two-proportion z-test after 2 and 14 days, canary steps as an Argo Rollouts-style declaration, and a feature flag with stable user buckets that is switched off without a deploy.', src: `import numpy as np
from scipy.stats import norm

# A/B test: did the new model's size-guide prompts reduce returns? Two-proportion z-test.
def ab_test(returns_a, n_a, returns_b, n_b):
    pa, pb = returns_a / n_a, returns_b / n_b
    p = (returns_a + returns_b) / (n_a + n_b)
    z = (pa - pb) / np.sqrt(p * (1 - p) * (1 / n_a + 1 / n_b))
    return pa, pb, z, 2 * (1 - norm.cdf(abs(z)))


for days, (ra, na, rb, nb) in {"after 2 days": (370, 1000, 352, 1000), "after 14 days": (2590, 7000, 2380, 7000)}.items():
    pa, pb, z, pv = ab_test(ra, na, rb, nb)
    verdict = "significant: ship B" if pv < 0.05 else "not yet significant: keep testing"
    print(f"{days:13} return rate A {pa:.1%} vs B {pb:.1%}  z={z:.2f} p={pv:.3f}  -> {verdict}")

# The same canary logic, as declared by Argo Rollouts (a Kubernetes add-on); written here as data
rollout = {"strategy": {"canary": {"steps": [{"setWeight": 5}, {"pause": {"duration": "10m"}}, {"setWeight": 25},
                                             {"pause": {"duration": "10m"}}, {"setWeight": 100}],
                                   "analysis": {"templates": [{"templateName": "error-rate-below-1pct"}]}}}}
print("\\ncanary steps:", [s.get("setWeight", s.get("pause", {}).get("duration")) for s in rollout["strategy"]["canary"]["steps"]])

# Feature flag: the new model runs only for chosen users and can be switched off without a deploy
FLAGS = {"return_risk_v3": {"enabled": True, "percent": 10, "cities": ["Coimbatore"]}}


def use_v3(user_id, city):
    f = FLAGS["return_risk_v3"]
    bucket = int(user_id[1:]) % 100                      # a stable bucket per user, so each user always sees the same model
    return f["enabled"] and city in f["cities"] and bucket < f["percent"]


print("v3 for users:", [u for u in ["u01", "u07", "u42", "u09"] if use_v3(u, "Coimbatore")])
FLAGS["return_risk_v3"]["enabled"] = False
print("flag switched off -> v3 for users:", [u for u in ["u01", "u07", "u42", "u09"] if use_v3(u, "Coimbatore")])` },
  },
  industry: {
    when: ['Every model release that affects customers.'],
    baseline: 'Shadow new models when risk is high; release through a canary with automatic rollback on error, latency and key-metric thresholds; keep the previous version ready; measure business impact with pre-planned A/B tests; use feature flags to limit exposure.',
    tools: ['Kubernetes rolling updates, Argo Rollouts, Flagger', 'Service meshes and gateways for traffic splitting', 'Feature-flag services', 'Experimentation platforms for A/B tests'],
    tradeoffs: ['Canaries are safe but slower; blue-green is instant but all-or-nothing.', 'A/B tests give real answers but need time and traffic.'],
    failures: ['Big-bang releases on sale day.', 'Canaries with no automatic rollback, so nobody reacts at 2 a.m.', 'Stopping an A/B test early on a lucky day.'],
    shopsense: 'ShopSense releases models with a 5% → 25% → 100% canary over an hour, automatic rollback on errors or latency, and a two-week A/B test for business metrics; no model releases during sale week.',
    interview: [
      ['Compare canary and blue-green deployments.', 'Canary shifts traffic gradually with monitoring at each step; blue-green switches all traffic between two full environments instantly, with an instant switch back.'],
      ['What is shadow deployment good for?', 'Testing a new model on real traffic with no customer impact, comparing answers, latency and errors before any exposure.'],
    ],
  },
  quiz: [
    { q: 'In shadow mode, customers see…', opts: ['The new model', 'The current model only', 'Both', 'Neither'], a: 1, why: 'New answers are only logged.' },
    { q: 'A canary at 5% shows high errors. Best action?', opts: ['Go to 100%', 'Roll back automatically', 'Ignore', 'Restart the database'], a: 1, why: 'Limit the damage.' },
    { q: 'Blue-green’s main advantage is…', opts: ['Cheapest', 'Instant switch and switch back', 'Gradual exposure', 'No testing'], a: 1, why: 'All at once, reversible.' },
    { q: 'After 2 days p = 0.40. You should…', opts: ['Ship B', 'Keep testing as planned', 'Ship A', 'Delete the test'], a: 1, why: 'Not significant yet.' },
    { q: 'A feature flag lets you…', opts: ['Train faster', 'Turn a model on or off without deploying', 'Encrypt data', 'Scale pods'], a: 1, why: 'A switch outside the code.' },
  ],
  exercise: {
    task: ['Write <code>canary_decision(errors, requests, max_rate=0.01, min_requests=200)</code>: return <code>"wait"</code> if fewer than <code>min_requests</code> requests were seen; otherwise <code>"rollback"</code> if the error rate exceeds <code>max_rate</code>, else <code>"continue"</code>.'],
    starter: `def canary_decision(errors, requests, max_rate=0.01, min_requests=200):
    pass


print(canary_decision(3, 100), canary_decision(30, 1000), canary_decision(4, 1000))`,
    check: `assert canary_decision(3, 100) == "wait"
assert canary_decision(30, 1000) == "rollback"
assert canary_decision(4, 1000) == "continue"
assert canary_decision(10, 1000) == "continue"`,
    solution: `def canary_decision(errors, requests, max_rate=0.01, min_requests=200):
    if requests < min_requests:
        return "wait"
    return "rollback" if errors / requests > max_rate else "continue"


print(canary_decision(3, 100), canary_decision(30, 1000), canary_decision(4, 1000))`,
    hint: 'Check the sample size first, then compare <code>errors / requests</code> with the limit.',
  },
};

// ===================================================================== P9.13
const l13 = {
  id: 'p9-13', title: 'Is it still working? Monitoring', time: '45 minutes',
  sub: 'A model service can fail in two ways: the service breaks (slow, erroring, overloaded), or the model quietly gets worse while the service looks healthy. Monitoring watches both. This lesson starts with what averages and percentiles mean, then covers the four golden signals, model-quality metrics that arrive late, alerts that do not cry wolf, and real Prometheus metrics from a FastAPI service.',
  plain: 'A restaurant manager watches the floor: how many guests are coming in, how long orders take (especially the slowest ones), how many dishes come back, and how busy the kitchen is. A second, slower check matters too: are regulars still coming back next month? A manager who only looks at the average wait misses the table that waited an hour.',
  terms: [
    ['Percentile (p50, p95, p99)', 'p95 = 95% of requests are faster than this value; the slowest 5% are slower.'],
    ['Golden signals', 'Latency, traffic, errors, saturation: the four service health measures.'],
    ['Model metrics', 'Prediction distribution, share flagged, and quality (AUC) once labels arrive.'],
    ['Delayed labels', 'The true outcome (was it returned?) is known only days or weeks later.'],
    ['Alert rule', 'A condition held for some time, e.g. p95 > 300 ms for 5 minutes.'],
    ['Prometheus, Grafana', 'Common tools: Prometheus collects metrics; Grafana draws dashboards.'],
  ],
  learn: ['Read averages and percentiles, and track the four golden signals', 'Monitor model behaviour now (predictions) and quality later (labels)', 'Write alert rules that page people only for real problems, and expose Prometheus metrics'],
  legend: [[SIGNAL, 'traffic'], [DATA, 'metric'], [MODEL, 'model signal'], [GOOD, 'healthy'], [BAD, 'alert']],
  steps: [
    {
      lv: 'f', t: 'The average hides the slow ones', b: ['100 requests: 90 take 40 ms, 5 take 45 ms, 5 take 900 ms. The mean is 83 ms, which no request actually took. p50 is 40 ms; p99 is 900 ms.', 'Track percentiles: p95 and p99 show what your unluckiest customers experience.'],
      n: 'Bars: mean, p50 and p99 for the same requests.',
      s: mg(bars('p', [83, 40, 900].map((v) => Math.log10(v) * 1.8 - 2.2), { x: 0, y: 0, dx: 2.2, c: 'blue', w: 1.3, d: 1.3, labels: ['mean 83 ms', 'p50 40 ms', 'p99 900 ms'] }), { p2: { c: 'coral' } }),
    },
    {
      lv: 'f', t: 'Four golden signals', b: ['<b>Latency</b> (how slow, as percentiles), <b>traffic</b> (requests per minute), <b>errors</b> (share failing) and <b>saturation</b> (how full: CPU, memory, queue). They cover most service problems.', 'From minute 40 in the simulation: p95 jumps from 59 to 1,315 ms, errors from 0.3% to 2.9%, CPU from 45% to 80%.'],
      n: 'Before and after minute 40.',
      clear: true,
      s: mg(row('g', ['latency\np95 59 → 1,315 ms', 'traffic\n118 → 123/min', 'errors\n0.3% → 2.9%', 'saturation\nCPU 45% → 80%'], { x: 0, y: 0, dx: 3.4, c: 'coral', w: 3.0, d: 1.6, top: 1, fs: 9.5 }), { g1: { c: 'green' } }, {}),
    },
    {
      lv: 'i', t: 'Model metrics: now and later', b: ['Now: the distribution of predicted risk and the share of orders flagged. A sudden change means the inputs or the model changed. Later: the real AUC, once return windows close and labels arrive (weeks for returns).', 'Both are needed: services can be perfectly healthy while the model is wrong.'],
      n: 'Fast proxy signals and slow true quality.',
      clear: true,
      s: {
        n: Tl('now:\nmean risk 0.35\nflagged 22%', 0, 1.0, { top: 1, c: 'violet', w: 3.0, d: 1.8, fs: 10 }),
        l: Tl('weeks later:\nAUC 0.765 on\nlabelled orders', 6.0, 1.0, { top: 1, c: 'blue', w: 3.2, d: 1.8, fs: 10 }),
        t: T('labels arrive when return windows close', 2.0, 4.8, { z: 0.1, fs: 11, b: 1 }),
      },
      l: { a: L('n', 'l', { dash: 1, c: 'muted' }) },
    },
    {
      lv: 'i', t: 'Alerts that do not cry wolf', b: ['Paging someone for one slow minute trains people to ignore alerts. Require the condition to hold: “p95 above 300 ms for 5 minutes” fired at minute 44, four minutes after the problem started, with no false pages before.', 'Alert on symptoms customers feel (latency, errors) and on money; send everything else to dashboards.'],
      n: 'Coral: the alert fires after 5 bad minutes in a row.',
      clear: true,
      s: mg(bars('a', [0.6, 0.6, 0.7, 0.6, 3.0, 3.2, 3.1, 3.3, 3.2], { x: 0, y: 0, dx: 1.2, c: 'green', w: 0.8, d: 0.8, labels: ['36', '37', '38', '39', '40', '41', '42', '43', '44'] }), { a4: { c: 'amber' }, a5: { c: 'amber' }, a6: { c: 'amber' }, a7: { c: 'amber' }, a8: { c: 'coral' } }, {
        t: T('alert at minute 44', 8.6, 2.0, { z: 0.1, fs: 11, b: 1, c: 'coral' }),
      }),
    },
    {
      lv: 'a', t: 'Prometheus metrics from the service', b: ['The service counts requests by status (Counter), records latency and predicted risk in buckets (Histogram) and the served model version (Gauge), and exposes them at <code>/metrics</code>. Prometheus scrapes every 15 seconds; Grafana draws the dashboard; alert rules are PromQL queries.', 'The Colab code shows the real metric lines after 201 requests.'],
      n: 'Service → /metrics → Prometheus → Grafana and alerts.',
      clear: true,
      s: {
        s: B('service\n/metrics', 0, 1.2, { c: 'blue', w: 2.4, d: 1.6, h: 0.9, fs: 10 }),
        p: Cy('Prometheus', 4.8, 1.6, { c: 'violet', r: 1.0, h: 1.1, fs: 10 }),
        g: Tl('Grafana\ndashboard', 9.0, 0, { top: 1, c: 'green', w: 2.6, d: 1.4, fs: 10 }),
        a: Tl('alert rules\n(PromQL)', 9.0, 2.6, { top: 1, c: 'amber', w: 2.6, d: 1.4, fs: 10 }),
      },
      l: { a: L('p', 's', { dash: 1, c: 'violet' }), b: L('p', 'g', { flow: 1 }), c: L('p', 'a', { flow: 1 }) },
    },
    {
      lv: 'a', t: 'A dashboard per service', b: ['Top row: golden signals. Second row: model signals (predicted risk distribution, share flagged, model version). Third row: delayed quality (AUC by week) and business impact (returns prevented).', 'Every alert links to a runbook (P9.18): what it means and the first three things to check.'],
      n: 'Three rows: service, model, business.',
      clear: true,
      s: mg(row('r', ['service:\nlatency · traffic\nerrors · saturation', 'model:\nrisk distribution\nflagged · version', 'business:\nAUC by week ·\nreturns prevented'], { x: 0, y: 0, dx: 3.8, c: 'blue', w: 3.4, d: 2.0, top: 1, fs: 9.5 }), { r1: { c: 'violet' }, r2: { c: 'green' } }, {}),
    },
  ],
  math: {
    blocks: [
      { h: 'Percentile', f: 'p95 = the value below which 95% of observations fall' },
      { h: 'Error rate', f: 'error rate = failed requests ÷ all requests over a window (e.g. 5 minutes)' },
      { h: 'Alert noise', f: 'false pages ≈ minutes per month × P(one minute crosses the threshold by chance) for single-minute rules' },
    ],
    example: {
      intro: 'A single minute randomly crosses the latency threshold 1% of the time; a month has about 43,000 minutes.',
      steps: ['Alert on any single bad minute: about <b>430 false pages</b> a month.', 'Require 5 bad minutes in a row (if independent): 43,000 × 0.01⁵ ≈ <b>0.0000004</b> false pages.', 'Real problems last longer than random blips, so the 5-minute rule still catches them within minutes.'],
    },
  },
  code: {
    scratch: { why: 'Mean vs p50, p95 and p99 on 100 requests where five are very slow.', src: `# The average hides the slow requests customers remember
latencies = [40] * 90 + [45] * 5 + [900] * 5          # ms; 5 requests hit a slow database
latencies.sort()
mean = sum(latencies) / len(latencies)
p50 = latencies[49]; p95 = latencies[94]; p99 = latencies[98]
print(f"mean {mean:.0f} ms | p50 {p50} ms | p95 {p95} ms | p99 {p99} ms")
print("p95 = 95% of requests are faster than this; 1 in 20 customers waits longer")` },
    library: { why: 'An hour of simulated request logs: golden signals before and after a dependency slows down, a "p95 > 300 ms for 5 minutes" alert, and model metrics (prediction distribution now, AUC once labels arrive).', src: `${DATA9}
import numpy as np
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import roc_auc_score

rng = np.random.default_rng(5)
X, y, _ = make_orders(6000, seed=0)
model = LogisticRegression(max_iter=3000).fit(X[:3000], y[:3000])

# A request log for 60 minutes; at minute 40 a dependency slows down and some requests fail
log = []
for minute in range(60):
    n = int(rng.poisson(120))
    slow = minute >= 40
    lat = rng.lognormal(np.log(35), 0.3, n) + (rng.random(n) < (0.25 if slow else 0.01)) * rng.uniform(400, 1500, n)
    err = rng.random(n) < (0.03 if slow else 0.002)
    log.append({"minute": minute, "n": n, "lat": lat, "err": err.sum(), "cpu": 0.45 + (0.35 if slow else 0)})


def golden(rows):
    lat = np.concatenate([r["lat"] for r in rows]); n = sum(r["n"] for r in rows)
    return {"traffic/min": round(n / len(rows)), "p50 ms": round(float(np.percentile(lat, 50))), "p95 ms": round(float(np.percentile(lat, 95))),
            "errors": f"{sum(r['err'] for r in rows) / n:.1%}", "cpu": f"{np.mean([r['cpu'] for r in rows]):.0%}"}


print("minutes 0-39 :", golden(log[:40]))
print("minutes 40-59:", golden(log[40:]))

# An alert that must hold for 5 minutes avoids paging people for one noisy minute
ALERT = {"p95_ms": 300, "for_minutes": 5}
streak, fired = 0, None
for r in log:
    streak = streak + 1 if np.percentile(r["lat"], 95) > ALERT["p95_ms"] else 0
    if streak >= ALERT["for_minutes"] and fired is None:
        fired = r["minute"]
print(f"alert 'p95 > 300 ms for 5 min' fired at minute {fired}")

# Model metrics: prediction distribution now; quality later, when return labels arrive (weeks)
p_train = model.predict_proba(X[:3000])[:, 1]; p_live = model.predict_proba(X[3000:])[:, 1]
print(f"\\nmodel: mean predicted risk train {p_train.mean():.2f} vs live {p_live.mean():.2f}; share flagged live {np.mean(p_live > 0.5):.0%}")
print(f"model: AUC on orders whose return window has closed (labels arrived): {roc_auc_score(y[3000:4000], p_live[:1000]):.3f}")` },
    prod: { colab: true, why: 'Prometheus metrics in a FastAPI service: a request Counter by status, latency and predicted-risk Histograms, a model-version Gauge, the /metrics output after 201 requests, and PromQL alert rules.', src: `import time
import numpy as np
from fastapi import FastAPI, Request
from fastapi.testclient import TestClient
from prometheus_client import CollectorRegistry, Counter, Gauge, Histogram, generate_latest

registry = CollectorRegistry()
REQS = Counter("predict_requests_total", "Prediction requests", ["status"], registry=registry)
LAT = Histogram("predict_latency_seconds", "Prediction latency", buckets=(0.01, 0.05, 0.1, 0.3, 1, 3), registry=registry)
RISK = Histogram("predicted_return_risk", "Distribution of predicted risk", buckets=(0.1, 0.3, 0.5, 0.7, 0.9), registry=registry)
VERSION = Gauge("model_info", "Model currently served", ["version"], registry=registry)
VERSION.labels(version="return-risk:2").set(1)

app = FastAPI()
rng = np.random.default_rng(0)


@app.post("/v1/predict")
def predict(size_issue: int, past_returns: int):
    t = time.perf_counter()
    if past_returns < 0:
        REQS.labels(status="error").inc()
        return {"error": "past_returns must be >= 0"}
    risk = 1 / (1 + np.exp(-(1.8 * size_issue + 0.45 * past_returns - 1.2)))
    RISK.observe(risk); REQS.labels(status="ok").inc(); LAT.observe(time.perf_counter() - t)
    return {"return_risk": round(float(risk), 3)}


@app.get("/metrics")                                   # Prometheus scrapes this every 15 s; Grafana draws dashboards from it
def metrics():
    from fastapi.responses import PlainTextResponse
    return PlainTextResponse(generate_latest(registry))


c = TestClient(app)
for _ in range(200):
    c.post("/v1/predict", params={"size_issue": int(rng.random() < 0.3), "past_returns": int(rng.poisson(0.6))})
c.post("/v1/predict", params={"size_issue": 0, "past_returns": -1})
text = c.get("/metrics").text
keep = [l for l in text.splitlines() if l.startswith(("predict_requests_total{", "predicted_return_risk_bucket{le=\\"0.5\\"", "predicted_return_risk_count", "model_info{"))]
print("\\n".join(keep))
print("\\nexample alert rules (PromQL):")
print('  error rate:  sum(rate(predict_requests_total{status="error"}[5m])) / sum(rate(predict_requests_total[5m])) > 0.01')
print("  latency:     histogram_quantile(0.95, rate(predict_latency_seconds_bucket[5m])) > 0.3")` },
  },
  industry: {
    when: ['Every production service and model, from launch day.'],
    baseline: 'Golden signals with percentiles, model signals (input and prediction distributions, share flagged, version), delayed quality metrics as labels arrive, business metrics, alerts on sustained customer-facing symptoms with runbooks, dashboards per service.',
    tools: ['Prometheus and Grafana', 'OpenTelemetry (P8.13) and cloud monitoring', 'ML monitoring tools (Evidently, Arize, WhyLabs and others)'],
    tradeoffs: ['More alerts catch more but cause fatigue; few, sharp alerts plus rich dashboards work better.', 'Labels give true quality but late; proxies are fast but indirect.'],
    failures: ['Watching averages only.', 'No model metrics: the service is green while predictions are wrong.', 'Alerts on every blip until nobody reads them.'],
    shopsense: 'ShopSense’s return-risk dashboard shows golden signals, the predicted-risk histogram, weekly AUC and returns prevented; the only pages are p95, error rate and a sudden change in share flagged.',
    interview: [
      ['What would you monitor for an ML service?', 'Golden signals (latency percentiles, traffic, errors, saturation), input and prediction distributions, model version, delayed quality metrics and business outcomes.'],
      ['Why use percentiles instead of averages for latency?', 'Averages hide the slow tail that real customers feel; p95 and p99 show it.'],
    ],
  },
  quiz: [
    { q: 'p95 latency of 300 ms means…', opts: ['Average is 300 ms', '95% of requests are faster than 300 ms', 'Every request takes 300 ms', '5% are faster'], a: 1, why: 'The slowest 5% are slower.' },
    { q: 'Which is NOT a golden signal?', opts: ['Latency', 'Traffic', 'Errors', 'Team size'], a: 3, why: 'Latency, traffic, errors, saturation.' },
    { q: 'Return labels arrive weeks later. Which signal is available now?', opts: ['True AUC', 'Prediction distribution', 'Yearly revenue', 'Nothing'], a: 1, why: 'A fast proxy.' },
    { q: 'Why require 5 bad minutes before paging?', opts: ['To be slow', 'To avoid false alarms from blips', 'Prometheus requires it', 'To save money'], a: 1, why: 'Sustained symptoms only.' },
    { q: 'Prometheus collects metrics by…', opts: ['Reading logs only', 'Scraping a /metrics endpoint', 'Email', 'Git'], a: 1, why: 'Every 15 s or so.' },
  ],
  exercise: {
    task: ['Write <code>percentile(values, q)</code> using the nearest-rank method: sort the values and return the element at position <code>round(q/100 × n)</code> (counting from 1), clamped to the list.'],
    starter: `def percentile(values, q):
    pass


print(percentile([40] * 95 + [900] * 5, 95), percentile([40] * 95 + [900] * 5, 99))`,
    check: `V = [40] * 95 + [900] * 5
assert percentile(V, 95) == 40 and percentile(V, 99) == 900
assert percentile([3, 1, 2], 50) == 2
assert percentile([5], 99) == 5`,
    solution: `def percentile(values, q):
    s = sorted(values)
    k = max(0, min(len(s) - 1, int(round(q / 100 * len(s))) - 1))
    return s[k]


print(percentile([40] * 95 + [900] * 5, 95), percentile([40] * 95 + [900] * 5, 99))`,
    hint: 'Sort, compute the rank, subtract 1 for a zero-based index, and keep it between 0 and n − 1.',
  },
};

export default [l09, l10, l11, l12, l13];
