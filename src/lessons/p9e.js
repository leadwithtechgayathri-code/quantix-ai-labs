import { B, Tl, T, L, Cy, row, bars, mg } from '../kit.js';
import { DATA9 } from './p9shared.js';

const DATA = '#c4cdfb', GOOD = '#c1e4b1', BAD = '#ffc4b1', SIGNAL = '#fddf98', MODEL = '#d9cafb';

// ===================================================================== P9.18
const l18 = {
  id: 'p9-18', title: 'Reliability engineering for ML systems', time: '45 minutes',
  sub: 'Things will fail on sale night: a dependency times out, a node disappears, a deploy goes bad. Reliability engineering decides in advance how much failure is acceptable (SLOs and error budgets), stops one failure from spreading (timeouts, backoff, circuit breakers), keeps serving something useful (graceful degradation), pages people only when the budget is really burning, and learns from every incident with a blameless postmortem.',
  plain: 'A wedding caterer promises the family that food will be on the table 99.9% of the evening. When the gas cylinder runs out, the cook does not stand at the stove waiting; after a few tries the team switches to the backup cylinder and serves the cold starters meanwhile. Afterwards they write down why it ran out, without blaming the helper, and keep two spares next time.',
  terms: [
    ['SLI', 'Service level indicator: a measured number, e.g. the share of requests answered in under 300 ms.'],
    ['SLO', 'Service level objective: the target for an SLI, e.g. 99.9% over 30 days.'],
    ['Error budget', 'The failure an SLO allows: 0.1% of requests, or 43 minutes a month for 99.9%.'],
    ['Exponential backoff with jitter', 'Waiting longer (with randomness) between retries so clients do not stampede a struggling service.'],
    ['Circuit breaker', 'Stops calling a failing dependency for a while and returns a fallback, then tests it again.'],
    ['Blameless postmortem', 'A written review of an incident focused on causes and fixes, not on blaming people.'],
  ],
  learn: ['Turn an SLO into an error budget and a burn-rate alert', 'Contain dependency failures with timeouts, backoff and a circuit breaker with fallback', 'Run an incident and write a blameless postmortem'],
  legend: [[DATA, 'request'], [GOOD, 'healthy / fallback served'], [BAD, 'failing'], [SIGNAL, 'budget / alert'], [MODEL, 'service']],
  steps: [
    {
      lv: 'f', t: 'Decide how reliable is reliable enough', b: ['100% is impossible and very expensive. ShopSense promises 99.9% availability during the sale. That allows 43 minutes of failure in a 30-day month, or 12,000 failed requests out of 12 million.', 'That allowance is the error budget: spend it on releases and experiments; when it is gone, freeze risky changes.'],
      n: 'Each extra nine shrinks the budget tenfold.',
      s: mg(bars('s', [432, 43.2, 4.3].map((v) => Math.log10(v) * 1.4 + 0.4), { x: 0, y: 0, dx: 2.4, c: 'amber', w: 1.4, d: 1.4, labels: ['99%: 432 min', '99.9%: 43 min', '99.99%: 4 min'] }), { s1: { c: 'green' } }),
    },
    {
      lv: 'f', t: 'Failures spread unless you stop them', b: ['The recommendations service calls the feature store. If the store hangs and the service waits forever, its workers fill up and it fails too; then the checkout page that calls it slows down.', 'Every call to another system needs a timeout, and a plan for what to do when it fails.'],
      n: 'One slow dependency can take down the chain.',
      clear: true,
      s: mg(row('c', ['checkout\npage', 'recommendations', 'feature store\n(hanging)'], { x: 0, y: 0, dx: 3.8, c: 'amber', w: 3.2, d: 1.6, top: 1, fs: 10.5 }), { c2: { c: 'coral' } }, {}),
    },
    {
      lv: 'i', t: 'Retries can make it worse', b: ['In a 2-minute store outage, with no timeout p95 is 30 seconds. Three quick retries make every request call a dead service three times. Backoff with jitter spaces retries out so a recovering service is not flattened, but success stays at 60%.', 'Retry only safe (idempotent) operations, a few times, with backoff and an overall deadline.'],
      n: 'Success during a 5-minute window with a 2-minute outage.',
      clear: true,
      s: mg(bars('r', [59.3, 60.2, 60.2, 100].map((v) => v / 25), { x: 0, y: 0, dx: 2.2, c: 'coral', w: 1.3, d: 1.3, labels: ['no timeout', 'retry ×3', 'backoff', 'breaker'] }), { r3: { c: 'green' } }),
    },
    {
      lv: 'i', t: 'Circuit breaker and graceful degradation', b: ['After 5 failures in a row the breaker opens: for 10 seconds it does not call the store and serves popular festive items instead. Then it lets one test call through (half-open); if it works, the breaker closes.', 'Customers see slightly less personal recommendations instead of errors: success 100%, p95 31 ms.'],
      n: 'Closed → open (fallback) → half-open → closed.',
      clear: true,
      s: mg(row('b', ['closed:\ncall store', 'open: serve\npopular items', 'half-open:\none test call'], { x: 0, y: 0, dx: 3.8, c: 'green', w: 3.2, d: 1.6, top: 1, fs: 10.5 }), { b1: { c: 'amber' }, b2: { c: 'violet' } }, {}),
    },
    {
      lv: 'a', t: 'Page on budget burn, not on every blip', b: ['Burn rate = error rate ÷ allowed error rate. A bad deploy causes 2% errors, a burn rate of 20×. Page only when both the last hour and the last 5 minutes burn above 14.4× (the budget would be gone in about 2 days).', 'The long window avoids paging for short blips; the short window stops the page soon after the problem is fixed.'],
      n: 'Two windows must both burn fast before paging.',
      clear: true,
      s: mg(row('w', ['21:30\n1 h 0.5×\nok', '22:00\n1 h 6.6×,\n5 m 17.8×\nok', '22:30\n1 h 16.4×,\n5 m 20.4×\nPAGE'], { x: 0, y: 0, dx: 3.6, c: 'green', w: 3.0, d: 1.8, top: 1, fs: 10 }), { w1: { c: 'amber' }, w2: { c: 'coral' } }, {}),
    },
    {
      lv: 'a', t: 'Incidents end with a blameless postmortem', b: ['During an incident one person leads, one communicates, and the first goal is to stop customer harm (roll back, fail over, degrade). Afterwards a postmortem records impact, timeline, root cause, what went well and actions with owners and dates.', 'Practise before the sale with drills: kill a GPU node, break the feature store, ship a bad model, and check that the runbooks work.'],
      n: 'Detect → mitigate → learn → drill.',
      clear: true,
      s: mg(row('i', ['detect\n(alert)', 'mitigate\n(rollback,\nfallback)', 'postmortem\n(blameless)', 'drill\nbefore sale'], { x: 0, y: 0, dx: 3.0, c: 'amber', w: 2.5, d: 1.8, top: 1, fs: 10 }), { i1: { c: 'coral' }, i2: { c: 'blue' }, i3: { c: 'green' } }, {}),
    },
  ],
  math: {
    blocks: [
      { h: 'Error budget', f: 'budget = (1 − SLO) × period (or × number of requests)' },
      { h: 'Burn rate', f: 'burn = observed error rate ÷ (1 − SLO)' },
      { h: 'Time until the budget is gone', f: 'time left = period ÷ burn (if burning from a full budget)' },
    ],
    example: {
      intro: 'SLO 99.9% over 30 days; a bad deploy causes 2% errors.',
      steps: ['Allowed error rate: 1 − 0.999 = 0.001.', 'Burn rate: 0.02 ÷ 0.001 = <b>20×</b>.', 'The whole month’s budget would be gone in 30 ÷ 20 = 1.5 days: page now and roll back.'],
    },
  },
  code: {
    scratch: { why: 'Turns 99%, 99.9% and 99.99% into minutes of allowed downtime and failed requests: the error budget.', src: `# An availability target (SLO) is a budget of allowed failure
MINUTES_PER_MONTH = 30 * 24 * 60
for slo in (0.99, 0.999, 0.9999):
    budget = (1 - slo) * MINUTES_PER_MONTH
    print(f"SLO {slo:.2%}: {budget:7.1f} minutes of downtime allowed per month ({budget / 30:.1f} per day)")
requests = 12_000_000
print(f"\\nas requests: 99.9% of {requests:,} sale-month requests -> at most {int(requests * 0.001):,} may fail")
print("spend the budget on releases and experiments; when it is gone, freeze risky changes")` },
    library: { why: 'Simulates a 2-minute feature-store outage and compares no timeout, quick retries, backoff with jitter and a circuit breaker with fallback on success rate, p95 and load on the dependency.', src: `import numpy as np

rng = np.random.default_rng(3)

# The feature store fails for 2 minutes (it times out). Compare four ways for the recommendations service to call it.
def call_store(t, outage=(60, 180)):
    """returns (ok, seconds). During the outage calls hang until the caller's timeout; otherwise ~20 ms."""
    if outage[0] <= t < outage[1]:
        return False, None
    return rng.random() > 0.01, rng.lognormal(np.log(0.02), 0.3)


def simulate(strategy, rps=50, seconds=300):
    lat, ok, store_calls, state = [], 0, 0, {"fails": 0, "open_until": -1}
    for i in range(rps * seconds):
        t = i / rps
        if strategy == "breaker" and t < state["open_until"]:
            lat.append(0.002); ok += 1; continue                         # breaker open: popular items fallback, instantly
        tries = {"no timeout": 1, "retry x3": 3, "backoff": 3, "breaker": 1}[strategy]
        timeout = 30.0 if strategy == "no timeout" else 0.25
        spent, success = 0.0, False
        for k in range(tries):
            store_calls += 1
            good, sec = call_store(t + spent)
            if good:
                spent += sec; success = True; break
            spent += timeout if sec is None else sec
            if strategy == "backoff":
                spent += min(1.0, 0.1 * 2 ** k) * rng.random()            # exponential backoff with jitter
        if strategy == "breaker":
            state["fails"] = 0 if success else state["fails"] + 1
            if state["fails"] >= 5:
                state["open_until"], state["fails"] = t + 10, 0             # open for 10 s, then try again (half-open)
            if not success:
                spent, success = spent + 0.002, True                       # degrade gracefully to popular items
        lat.append(spent); ok += success
    lat = np.array(lat)
    return ok / len(lat), np.percentile(lat, 95) * 1000, store_calls / (rps * seconds)


print("2-minute feature-store outage inside 5 minutes of traffic:")
print(f"{'strategy':12} {'success':>8} {'p95 ms':>9} {'calls to store per request':>28}")
for s in ("no timeout", "retry x3", "backoff", "breaker"):
    succ, p95, load = simulate(s)
    print(f"{s:12} {succ:8.1%} {p95:9.0f} {load:28.2f}")
print("\\nduring the outage every retry is another call to a dependency that is already down (3 calls per request);")
print("backoff spaces them out so a recovering service is not flattened, but only the breaker stops calling and serves a fallback")` },
    prod: { colab: true, why: 'A circuit breaker inside a FastAPI recommendations endpoint that degrades to popular items, a health check that stays green while degraded, a two-window burn-rate alert on a simulated bad deploy, and a blameless postmortem.', src: `import time
import numpy as np
from fastapi import FastAPI
from fastapi.testclient import TestClient

# 1. A circuit breaker with graceful degradation around a dependency
class CircuitBreaker:
    def __init__(self, max_failures=5, reset_seconds=10, clock=time.monotonic):
        self.max_failures, self.reset, self.clock = max_failures, reset_seconds, clock
        self.failures, self.opened_at = 0, None

    @property
    def state(self):
        if self.opened_at is None:
            return "closed"
        return "half-open" if self.clock() - self.opened_at >= self.reset else "open"

    def call(self, fn, fallback):
        if self.state == "open":
            return fallback(), "fallback (breaker open)"
        try:
            result = fn()
            self.failures, self.opened_at = 0, None
            return result, "live"
        except Exception:
            self.failures += 1
            if self.failures >= self.max_failures or self.state == "half-open":
                self.opened_at = self.clock()
            return fallback(), "fallback (error)"


now = [0.0]
breaker = CircuitBreaker(clock=lambda: now[0])
store_up = {"value": True}
POPULAR = ["silk saree SKU-101", "cotton kurta SKU-220", "diya set SKU-907"]


def personalised():
    if not store_up["value"]:
        raise TimeoutError("feature store timed out after 250 ms")
    return ["kids lehenga SKU-551", "silk saree SKU-118", "footwear SKU-330"]


app = FastAPI()


@app.get("/v1/recommendations")
def recs():
    items, source = breaker.call(personalised, lambda: POPULAR)
    return {"items": items, "source": source, "breaker": breaker.state}


@app.get("/healthz")
def health():
    return {"status": "ok", "breaker": breaker.state}         # degraded but serving: keep the pod in rotation


c = TestClient(app)
log = []
for second in range(30):
    now[0] = second
    store_up["value"] = not (5 <= second < 15)                # the store is down from second 5 to 15
    r = c.get("/v1/recommendations").json()
    log.append(f"{second:2}s {r['source'][:8]:8} {r['breaker']}")
print("\\n".join(log[3:8] + ["..."] + log[14:18] + ["..."] + log[24:27]))

# 2. Error-budget burn rate: page when the budget burns fast in both a long and a short window
rng = np.random.default_rng(0)
minutes = 24 * 60
errors = rng.binomial(1000, 0.0005, minutes).astype(float)    # 1,000 requests a minute, 0.05% errors normally
errors[1300:1360] = rng.binomial(1000, 0.02, 60)              # a bad deploy at 21:40: 2% errors
SLO_ERR = 0.001


def burn(window_end, window):
    return errors[window_end - window:window_end].sum() / (1000 * window) / SLO_ERR


for t in (1290, 1320, 1350):
    long_, short = burn(t, 60), burn(t, 5)
    page = long_ > 14.4 and short > 14.4
    print(f"{t // 60:02}:{t % 60:02} burn rate 1h {long_:5.1f}x, 5m {short:5.1f}x -> {'PAGE: budget would be gone in < 2 days' if page else 'ok'}")

POSTMORTEM = """Postmortem (blameless): recommendations degraded, sale day 1
Impact: 14 s of popular-items fallback for all users; no errors returned; SLO intact
Timeline: 21:40:05 feature store timeouts -> :09 breaker opened after 5 failures -> :15 store recovered -> :19 half-open test call succeeded, breaker closed
Root cause: feature store connection pool too small for 3x traffic
What went well: breaker and fallback; health check kept pods serving
Actions: pool size from load test (owner David, due before sale day 2); alert on breaker state"""
print("\\n" + POSTMORTEM)` },
  },
  industry: {
    when: ['Any service customers depend on, and above all before peak events.'],
    baseline: 'SLOs per user journey with error budgets; timeouts on every call; limited retries with backoff and jitter; circuit breakers with useful fallbacks; burn-rate alerts with runbooks; on-call rotation; blameless postmortems; regular failure drills.',
    tools: ['Prometheus/Grafana SLO dashboards, Sloth, OpenSLO', 'Resilience libraries (tenacity, pybreaker, service mesh retries in Istio or Linkerd)', 'Incident tools (PagerDuty, Opsgenie), chaos tools (Chaos Mesh, Litmus)'],
    tradeoffs: ['Tighter SLOs cost more capacity and slow releases.', 'Fallbacks keep the site up but give a worse experience that must be monitored too.'],
    failures: ['No timeouts, so one slow dependency exhausts every worker.', 'Retry storms that keep a recovering service down.', 'Postmortems that blame a person and fix nothing.'],
    shopsense: 'ShopSense’s recommendations fall back to popular festive items when the feature store fails; a pre-sale drill that removed a GPU node found a missing runbook step, fixed before the real night.',
    interview: [
      ['What is an error budget and how is it used?', 'The failure an SLO allows; teams spend it on change and freeze risky releases when it runs out.'],
      ['How do you stop a failing dependency from taking your service down?', 'Timeouts, limited retries with backoff and jitter, a circuit breaker, and a graceful fallback.'],
    ],
  },
  quiz: [
    { q: 'A 99.9% SLO over 30 days allows about…', opts: ['4 minutes', '43 minutes', '7 hours', '1 day'], a: 1, why: '0.001 × 43,200 minutes.' },
    { q: 'Why add jitter to retry backoff?', opts: ['To look random', 'So many clients do not retry at the same moment', 'To make requests faster', 'Kubernetes needs it'], a: 1, why: 'Avoids a synchronised stampede.' },
    { q: 'An open circuit breaker…', opts: ['Calls the dependency harder', 'Serves a fallback without calling the dependency', 'Restarts the cluster', 'Deletes the cache'], a: 1, why: 'Gives the dependency time to recover.' },
    { q: 'Error rate 1% with a 99.9% SLO. Burn rate?', opts: ['1×', '10×', '100×', '0.1×'], a: 1, why: '0.01 ÷ 0.001.' },
    { q: 'A blameless postmortem focuses on…', opts: ['Who made the mistake', 'Causes, impact and fixes with owners', 'Hiding the incident', 'Rewriting history'], a: 1, why: 'Systems, not scapegoats.' },
  ],
  exercise: {
    task: ['Write <code>allowed_downtime_minutes(slo, days=30)</code>: the minutes of downtime an availability SLO allows over the period, rounded to 1 decimal place.'],
    starter: `def allowed_downtime_minutes(slo, days=30):
    pass


print(allowed_downtime_minutes(0.999), allowed_downtime_minutes(0.99, 7))`,
    check: `assert allowed_downtime_minutes(0.999) == 43.2
assert allowed_downtime_minutes(0.99, 7) == 100.8
assert allowed_downtime_minutes(1.0) == 0`,
    solution: `def allowed_downtime_minutes(slo, days=30):
    return round((1 - slo) * days * 24 * 60, 1)


print(allowed_downtime_minutes(0.999), allowed_downtime_minutes(0.99, 7))`,
    hint: 'Minutes in the period are days × 24 × 60; multiply by (1 − slo).',
  },
};

// ===================================================================== P9.19
const l19 = {
  id: 'p9-19', title: 'AI security beyond prompts', time: '40 minutes',
  sub: 'Prompt injection was covered in P8.08. An ML platform has other doors an attacker can use: model files that run code when loaded, tampered artefacts, vulnerable or fake dependencies, leaked secrets, poisoned training data, and models copied through their own API. This lesson shows each threat on ShopSense safely and the standard defence for it.',
  plain: 'A kitchen worries about more than a rude customer at the counter. Ingredients must come from known suppliers with sealed packets, the pantry key is not taped to the door, a supplier who slips spoiled stock into one crate must be noticed, and a competitor ordering every dish a hundred times to copy the recipes should be spotted.',
  terms: [
    ['Supply-chain attack', 'Attacking through something you install or download: a package, a base image, a model file.'],
    ['Pickle', 'Python’s object format; loading a pickle can run arbitrary code, so never load untrusted ones.'],
    ['safetensors / skops', 'Safer model formats that store data without executable code (or refuse unknown types).'],
    ['Data poisoning', 'Corrupting training data so the model learns something wrong, often in one narrow area.'],
    ['Model extraction', 'Copying a model’s behaviour by querying its API many times and training on the answers.'],
    ['SBOM', 'Software bill of materials: the list of every component and version inside an image.'],
  ],
  learn: ['Load models safely: verified hashes and code-free formats', 'Detect data poisoning with per-source and per-category label checks', 'Reduce model extraction and secure the supply chain and secrets'],
  legend: [[DATA, 'artefact / data'], [GOOD, 'defence'], [BAD, 'attack'], [SIGNAL, 'check'], [MODEL, 'model']],
  steps: [
    {
      lv: 'f', t: 'More doors than the prompt', b: ['Phase 8 defended the assistant against prompt injection. The platform also has model files, packages, container images, secrets, training data and a public prediction API.', 'Each is a door an attacker can try. Security means knowing the doors and locking each one.'],
      n: 'The attack surface of an ML platform.',
      s: mg(row('d', ['model\nfiles', 'packages\n& images', 'secrets', 'training\ndata', 'public\nAPI'], { x: 0, y: 0, dx: 2.6, c: 'coral', w: 2.1, d: 1.5, top: 1, fs: 10 }), {}, {}),
    },
    {
      lv: 'f', t: 'Only load files you can verify', b: ['The registry records each model file’s SHA-256 hash. Before loading, the service recomputes it: if one byte changed, the hash differs and loading is refused.', 'This stops a file swapped in storage or corrupted in transit.'],
      n: 'Hash in the registry vs hash of the file.',
      clear: true,
      s: {
        f: Cy('model file', 0, 1.2, { c: 'blue', r: 1.1, h: 1.0, fs: 9.5 }),
        r: Tl('registry:\nsha256 24d0…', -0.6, 4.8, { top: 1, c: 'blue', w: 3.0, d: 1.6, fs: 10 }),
        c: Tl('match → load\ndiffer → refuse', 6.4, 2.8, { top: 1, c: 'green', w: 3.0, d: 1.6, fs: 10 }),
      },
      l: { a: L('r', 'c', { dash: 1 }), b: L('f', 'c', { flow: 1 }) },
    },
    {
      lv: 'i', t: 'Pickle files can run code', b: ['A .pkl file can tell Python to call any function while it loads. The Colab demo makes one that only prints a message, but it could read secrets or open a shell. Scanners look for the import-and-call opcodes.', 'Use skops for scikit-learn (it refuses unknown types, as in P9.05) and safetensors for neural-network weights; load pickles only from your own registry.'],
      n: 'Unsafe vs safe model formats.',
      clear: true,
      s: mg(row('p', ['.pkl from\nthe internet:\nruns code', 'skops:\nrefuses\nunknown types', 'safetensors:\ntensors only'], { x: 0, y: 0, dx: 3.6, c: 'green', w: 3.0, d: 1.8, top: 1, fs: 10 }), { p0: { c: 'coral' } }, {}),
    },
    {
      lv: 'i', t: 'Data poisoning hides in one corner', b: ['A seller account submits fake “not returned” feedback for 40% of footwear returns. The poisoned model predicts 34% footwear risk instead of 56%, yet on validation rows from the same poisoned feed it scores as well as the clean one, so the gate passes.', 'Defence: track where labels come from, compare label rates per source and category with history (53% → 32% here), and quarantine suspicious batches.'],
      n: 'Footwear return rate: trusted history vs new batch.',
      clear: true,
      s: mg(bars('l', [53, 32].map((v) => v / 14), { x: 0, y: 0, dx: 2.6, c: 'green', w: 1.5, d: 1.5, labels: ['history 53%', 'new batch 32%'] }), { l1: { c: 'coral' } }),
    },
    {
      lv: 'a', t: 'Copying a model through its API', b: ['Someone sends orders to the public API and trains their own model on the answers. With 1,000 queries the copy already flags 94% of the orders ShopSense’s model flags.', 'Defences: API keys with rate limits (P9.17), return a decision rather than raw probabilities, and alert on unusual query volumes or systematic inputs.'],
      n: 'How well the copy matches, by number of queries.',
      clear: true,
      s: mg(bars('e', [83, 94, 95].map((v) => v / 25), { x: 0, y: 0, dx: 2.4, c: 'coral', w: 1.4, d: 1.4, labels: ['100: 83%', '1,000: 94%', '10,000: 95%'] }), {}),
    },
    {
      lv: 'a', t: 'Lock the supply chain and the secrets', b: ['Pin exact versions with hashes (pip install --require-hashes), scan dependencies (pip-audit) and images (Trivy), produce an SBOM, and use minimal base images. Watch for look-alike package names.', 'Secrets come from a secret store at run time, never from code, images or notebooks; a secret scanner runs in CI (bridge lesson O.04).'],
      n: 'Checks in CI before anything ships.',
      clear: true,
      s: mg(row('s', ['pinned\nhashes', 'pip-audit', 'image\nscan', 'secret\nscan', 'signed\nimage'], { x: 0, y: 0, dx: 2.6, c: 'green', w: 2.1, d: 1.5, top: 1, fs: 10 }), {}, {}),
    },
  ],
  math: {
    blocks: [
      { h: 'Hash check', f: 'load only if SHA-256(file) = hash recorded in the registry' },
      { h: 'Label-rate check', f: 'alert if |rate<sub>batch</sub> − rate<sub>history</sub>| > k · √(rate · (1 − rate) ÷ n)' },
      { h: 'Extraction budget', f: 'queries a key can make ≤ rate limit × time; more queries → a better copy' },
    ],
    example: {
      intro: 'History: 53% of footwear orders returned. A new batch has 400 footwear orders with a 32% return rate.',
      steps: ['Standard error: √(0.53 × 0.47 ÷ 400) ≈ 0.025.', 'Gap: 0.53 − 0.32 = 0.21, which is about <b>8.4 standard errors</b>.', 'Far beyond k = 4: quarantine the batch and check which source sent it.'],
    },
  },
  code: {
    scratch: { why: 'Checks a model file’s SHA-256 against the registry and refuses a tampered copy.', src: `import hashlib

# Verify a model file before loading it: compare its SHA-256 with the hash recorded in the registry
model_bytes = b"weights of return-risk v7"            # stands in for the file's bytes
REGISTRY_SHA256 = hashlib.sha256(model_bytes).hexdigest()


def safe_to_load(data, expected):
    return hashlib.sha256(data).hexdigest() == expected


tampered = model_bytes + b" + hidden extra code"
print("registry hash :", REGISTRY_SHA256[:16], "...")
print("original file :", safe_to_load(model_bytes, REGISTRY_SHA256))
print("tampered file :", safe_to_load(tampered, REGISTRY_SHA256), "-> refuse to load, raise an alert")` },
    library: { why: 'Poisons footwear labels and shows the damage hiding behind an unchanged gate until a per-category label check catches it; then copies the model through its API with 100 to 10,000 queries.', src: `${DATA9}
import numpy as np
from sklearn.linear_model import LogisticRegression
from sklearn.tree import DecisionTreeClassifier
from sklearn.metrics import roc_auc_score

Xtr, ytr, ctr = make_orders(6000, seed=1)
Xte, yte, cte = make_orders(3000, seed=2)

# 1. Data poisoning: a seller account submits fake "not returned" feedback for footwear orders
clean = LogisticRegression(max_iter=3000).fit(Xtr, ytr)
rng = np.random.default_rng(0)
yp = ytr.copy()
target = np.where((ctr == 3) & (ytr == 1))[0]
flip = rng.choice(target, int(0.4 * len(target)), replace=False)
yp[flip] = 0                                                       # 40% of footwear returns relabelled
poisoned = LogisticRegression(max_iter=3000).fit(Xtr, yp)
fw = cte == 3
for name, m in [("clean", clean), ("poisoned", poisoned)]:
    print(f"{name:9} model: overall AUC {roc_auc_score(yte, m.predict_proba(Xte)[:, 1]):.3f}, "
          f"average footwear risk {m.predict_proba(Xte[fw])[:, 1].mean():.0%} (true rate {yte[fw].mean():.0%})")
Xv, yv = Xtr[:1500], yp[:1500]                                   # a gate whose test rows come from the same poisoned feed
print(f"gate on poisoned validation rows: clean {roc_auc_score(yv, clean.predict_proba(Xv)[:, 1]):.3f} vs poisoned {roc_auc_score(yv, poisoned.predict_proba(Xv)[:, 1]):.3f} -> passes")
print("the damage hides in one category; a check of label rates per source and category catches it:")
for name, y in [("last month", ytr), ("this batch", yp)]:
    print(f"  footwear return rate in {name}: {y[ctr == 3].mean():.0%}")

# 2. Model extraction: someone queries the public API many times and trains a copy
victim = clean
for n_queries in (100, 1000, 10000):
    Xq, _, _ = make_orders(n_queries, seed=50 + n_queries)
    copy = DecisionTreeClassifier(max_depth=8, random_state=0).fit(Xq, victim.predict(Xq))
    risky = victim.predict(Xte) == 1
    caught = (copy.predict(Xte)[risky] == 1).mean()
    print(f"\\n{n_queries:6} queries -> the copy flags {caught:.0%} of the orders our model flags as risky", end="")
print("\\ndefences: per-key rate limits (P9.17), return labels not raw probabilities, and alerts on unusual query volume")` },
    prod: { colab: true, why: 'A harmless pickle that runs code on load and the opcodes a scanner flags; skops saving and loading with untrusted-type checks; a hash check that blocks a tampered file; and the supply-chain steps for CI.', src: `import hashlib, io, os, pickle, tempfile, warnings
warnings.filterwarnings("ignore")
import numpy as np
from sklearn.linear_model import LogisticRegression

# 1. Why pickle files are dangerous: loading one can run any code its author chose (here, only a print)
class NotAModel:
    def __reduce__(self):
        return (print, ("!!! this ran while LOADING the file: it could have read your secrets or opened a shell",))

payload = pickle.dumps(NotAModel())
print("loading an untrusted .pkl ...")
pickle.loads(payload)                                       # never do this with files from strangers
ops = [op.name for op, *_ in __import__("pickletools").genops(payload)]
print("a scanner sees opcodes", sorted(set(ops) & {"STACK_GLOBAL", "GLOBAL", "REDUCE"}), "-> it imports and calls something: reject")

# 2. Safer formats: skops refuses unknown types unless you trust them explicitly
import skops.io as sio
model = LogisticRegression().fit(np.random.default_rng(0).normal(size=(50, 3)), np.arange(50) % 2)
path = os.path.join(tempfile.mkdtemp(), "return_risk.skops")
sio.dump(model, path)
print("\\nskops untrusted types in our file:", sio.get_untrusted_types(file=path) or "none")
loaded = sio.load(path, trusted=sio.get_untrusted_types(file=path))
print("loaded safely:", type(loaded).__name__)
print("(for neural network weights the equivalent is safetensors: tensors only, no code)")

# 3. Verify the artefact's hash against the registry before every load
digest = hashlib.sha256(open(path, "rb").read()).hexdigest()
open(path, "ab").write(b"\\x00")                             # someone modifies the file in storage
print("\\nhash check after tampering:", hashlib.sha256(open(path, "rb").read()).hexdigest() == digest, "-> deployment blocked")

# 4. Supply chain: pin exact versions with hashes, scan dependencies, keep secrets out of images and code
print('''
requirements.txt (generated with pip-compile --generate-hashes):
  scikit-learn==1.9.1 --hash=sha256:<published hash>
  fastapi==0.165.0    --hash=sha256:<published hash>
CI steps: pip install --require-hashes -r requirements.txt ; pip-audit ; image scan (trivy) ; secret scan (gitleaks)
Secrets: from the platform's secret store at run time (bridge lesson O.04), never baked into the image''')` },
  },
  industry: {
    when: ['From the first model in production; required by most security reviews.'],
    baseline: 'Code-free model formats and hash-verified artefacts from a registry; pinned, hashed, scanned dependencies and images with SBOMs; secrets from a secret store; label provenance and drift checks on training data; API keys, rate limits and query monitoring; least-privilege access.',
    tools: ['safetensors, skops, model scanners (ModelScan, picklescan)', 'pip-audit, Trivy, Syft (SBOM), Sigstore/cosign (signing)', 'Vault or cloud secret managers, gitleaks'],
    tradeoffs: ['Strict pinning is safer but needs regular update work.', 'Hiding probabilities slows extraction but limits what partners can build.'],
    failures: ['Loading a .pkl downloaded from a forum.', 'An API key committed to a public repository.', 'Retraining on user feedback without checking where it came from.'],
    shopsense: 'ShopSense loads models only from its registry with hash checks, stores scikit-learn models with skops, and quarantines feedback batches whose return rates differ sharply from history by seller.',
    interview: [
      ['Why is loading pickle files risky?', 'Unpickling can call arbitrary functions, so a malicious file runs code with the loader’s permissions.'],
      ['How would you detect training-data poisoning?', 'Track label provenance and compare label and feature distributions per source and segment with history; evaluate per segment, not only overall.'],
    ],
  },
  quiz: [
    { q: 'Which format can run code when loaded?', opts: ['safetensors', 'pickle', 'CSV', 'Parquet'], a: 1, why: 'Unpickling calls functions.' },
    { q: 'The model file’s hash differs from the registry. You should…', opts: ['Load it anyway', 'Refuse to load and alert', 'Rename it', 'Retrain'], a: 1, why: 'It changed.' },
    { q: 'Poisoned footwear labels pass the overall gate. Why are they missed?', opts: ['Poisoning never works', 'The damage is in one segment and the gate looks only at the overall score', 'AUC is broken', 'The model ignores labels'], a: 1, why: 'Check per segment and per source.' },
    { q: 'Which slows model extraction through an API?', opts: ['Returning raw probabilities', 'Rate limits and query monitoring', 'Bigger servers', 'Removing logs'], a: 1, why: 'Fewer, watched queries.' },
    { q: 'Where should production secrets live?', opts: ['In the image', 'In a secret store, read at run time', 'In the notebook', 'In Git'], a: 1, why: 'Never in code or images.' },
  ],
  exercise: {
    task: ['Write <code>verify(data, expected_sha256)</code>: return <code>True</code> only if the SHA-256 hex digest of the bytes equals the expected hash.'],
    starter: `import hashlib


def verify(data: bytes, expected_sha256: str) -> bool:
    pass


good = hashlib.sha256(b"model v7").hexdigest()
print(verify(b"model v7", good), verify(b"model v7!", good))`,
    check: `good = hashlib.sha256(b"model v7").hexdigest()
assert verify(b"model v7", good) is True
assert verify(b"model v7!", good) is False
assert verify(b"", hashlib.sha256(b"").hexdigest()) is True`,
    solution: `import hashlib


def verify(data: bytes, expected_sha256: str) -> bool:
    return hashlib.sha256(data).hexdigest() == expected_sha256


good = hashlib.sha256(b"model v7").hexdigest()
print(verify(b"model v7", good), verify(b"model v7!", good))`,
    hint: 'hashlib.sha256(data).hexdigest() == expected_sha256.',
  },
};

// ===================================================================== P9.20
const l20 = {
  id: 'p9-20', title: 'Governance and responsible AI', time: '45 minutes',
  sub: 'Governance answers four questions about every model: what is it for, is it fair, is the data used lawfully, and can we prove what happened? This lesson writes a model card, checks a ShopSense model for unequal treatment of shoppers from smaller towns, applies consent and retention rules in the spirit of India’s DPDP Act, keeps a tamper-evident audit log, and adds a governance gate next to the accuracy and cost gates. It ends with where India’s and the EU’s rules stand as of December 2026.',
  plain: 'A good restaurant labels every dish with its ingredients and allergens, checks that it is not quietly serving smaller portions to some tables, keeps customers’ phone numbers only for what they agreed to (order updates, not spam), throws old records away on time, and keeps a kitchen log an inspector can trust.',
  terms: [
    ['Model card', 'A short document: intended use, data, evaluation, limits, owner.'],
    ['Fairness metric', 'A comparison across groups, e.g. flag rate or false-positive rate for metro vs tier-2 shoppers.'],
    ['Proxy feature', 'A feature that stands in for a sensitive attribute (delivery days for town size).'],
    ['Purpose limitation', 'Using personal data only for the purpose the person consented to.'],
    ['DPDP Act', 'India’s Digital Personal Data Protection Act, 2023, with Rules notified in November 2025.'],
    ['EU AI Act', 'The EU’s risk-based AI law: banned uses, high-risk duties, transparency duties.'],
  ],
  learn: ['Write a model card and measure group fairness, including proxy effects', 'Apply consent, purpose and retention rules and keep a tamper-evident audit log', 'Know the current status of India’s DPDP rules and the EU AI Act and add a governance gate'],
  legend: [[DATA, 'record'], [GOOD, 'passes'], [BAD, 'fails'], [SIGNAL, 'review'], [MODEL, 'model']],
  steps: [
    {
      lv: 'f', t: 'Every model gets a model card', b: ['One page that says what the return-risk model is for (suggest a size guide before checkout), what it must never be used for (refusing orders, pricing per person), what data trained it, how it was evaluated and who owns it.', 'Anyone reusing the model reads the card first.'],
      n: 'A model card in seven lines.',
      s: mg(row('m', ['intended\nuse', 'not for', 'data', 'evaluation', 'limits', 'owner'], { x: 0, y: 0, dx: 2.3, c: 'blue', w: 1.9, d: 1.4, top: 1, fs: 10 }), { m1: { c: 'coral' } }, {}),
    },
    {
      lv: 'f', t: 'Is anyone treated differently?', b: ['City tier is not a feature. Yet in sale season tier-2 shoppers are flagged 41% of the time and metro shoppers 13%, and many tier-2 flags are false (22% vs 5%).', 'The cause is a proxy: slower couriers in smaller towns raise the delivery-days feature.'],
      n: 'Flag rate by group, sale season.',
      clear: true,
      s: mg(bars('f', [13.4, 40.8].map((v) => v / 11), { x: 0, y: 0, dx: 2.6, c: 'green', w: 1.5, d: 1.5, labels: ['metro 13%', 'tier-2 41%'] }), { f1: { c: 'coral' } }),
    },
    {
      lv: 'i', t: 'Decide what the gap means', b: ['For a helpful size-guide prompt, an extra step for tier-2 shoppers may be acceptable after review. If the score ever decided refunds or cash-on-delivery, the same gap would be unacceptable.', 'Governance writes this limit into the model card and checks the gap at every release (limit here: 10 points; measured 27, so it goes to review).'],
      n: 'The same gap, different harm depending on use.',
      clear: true,
      s: mg(row('h', ['size-guide\nprompt:\nreview', 'refund or\nCOD decision:\nnot allowed'], { x: 0, y: 0, dx: 4.4, c: 'amber', w: 3.4, d: 1.8, top: 1, fs: 10.5 }), { h1: { c: 'coral' } }, {}),
    },
    {
      lv: 'i', t: 'Consent, purpose and retention', b: ['Data collected to deliver orders may train the return-risk model if consent covers service improvement, but sale emails need marketing consent. When someone withdraws consent, their data leaves that purpose; when retention ends, it is deleted.', 'A scheduled job enforces this and records each deletion.'],
      n: 'Purpose decides what each record may be used for.',
      clear: true,
      s: mg(row('c', ['C-101\nservice', 'C-102\nmarketing\nwithdrawn', 'C-104\npast\nretention'], { x: 0, y: 0, dx: 3.4, c: 'green', w: 2.8, d: 1.8, top: 1, fs: 10 }), { c1: { c: 'coral' }, c2: { c: 'coral' } }, {
        k: T('kept: C-101 · deleted: C-102, C-104', 3.6, 3.6, { z: 0.1, fs: 11, b: 1, c: 'blue' }),
      }),
    },
    {
      lv: 'a', t: 'Where the rules stand (December 2026)', b: ['India: the DPDP Rules were notified in November 2025 with an 18-month rollout; consent-manager rules started in November 2026 and most duties (notices, consent, security, breach reporting, erasure) apply from May 2027. EU: banned uses since February 2025; the 2026 Digital Omnibus moved high-risk duties to December 2027 (August 2028 for AI in regulated products).', 'A size prompt is not high-risk; scoring people for credit or jobs would be. Always check the current text before relying on dates.'],
      n: 'Dates to plan around.',
      clear: true,
      s: mg(row('t', ['Nov 2025\nDPDP Rules\nnotified', 'May 2027\nmost DPDP\nduties', 'Dec 2027\nEU high-risk\nduties', 'Aug 2028\nEU AI in\nproducts'], { x: 0, y: 0, dx: 3.2, c: 'blue', w: 2.7, d: 1.8, top: 1, fs: 10 }), { t1: { c: 'amber' }, t3: { c: 'violet' } }, {}),
    },
    {
      lv: 'a', t: 'Prove it: audit log and governance gate', b: ['Each promotion, prediction decision and consent change goes into an append-only log where every entry includes the hash of the previous one, so editing history breaks the chain.', 'Before release a governance gate checks: model card reviewed, fairness gap within limit, data consented for this purpose, human path for decisions, risk class recorded, audit chain intact.'],
      n: 'Governance becomes a release gate.',
      clear: true,
      s: {
        a: Tl('audit log\n(hash chain)', 0, 1.4, { top: 1, c: 'blue', w: 2.8, d: 1.6, fs: 10 }),
        g: B('governance\ngate', 5.0, 1.4, { c: 'amber', w: 2.6, d: 1.6, h: 0.9, fs: 10 }),
        r: Tl('release\nor review', 9.8, 1.4, { top: 1, c: 'green', w: 2.6, d: 1.6, fs: 10 }),
      },
      l: { a: L('a', 'g', { flow: 1 }), b: L('g', 'r', { flow: 1 }) },
    },
  ],
  math: {
    blocks: [
      { h: 'Flag-rate gap (demographic parity difference)', f: 'gap = P(flag | tier-2) − P(flag | metro)' },
      { h: 'False-positive rate gap', f: 'gap<sub>FPR</sub> = P(flag | not returned, tier-2) − P(flag | not returned, metro)' },
      { h: 'Audit chain', f: 'hash<sub>i</sub> = SHA-256(entry<sub>i</sub> ‖ hash<sub>i−1</sub>)' },
    ],
    example: {
      intro: 'Sale season: tier-2 flagged 40.8%, metro 13.4%; false positives 22.3% vs 5.3%.',
      steps: ['Flag-rate gap: 40.8 − 13.4 = <b>27.4 points</b>.', 'FPR gap: 22.3 − 5.3 = 17.0 points: tier-2 shoppers who would not return are flagged four times as often.', 'Above the 10-point limit in the model card: send to review before release.'],
    },
  },
  code: {
    scratch: { why: 'A model card as a dictionary, printed as the one-page summary every model should carry.', src: `# A model card: one page that says what the model is for, how it was tested, and where it should not be used
card = {
    "Model": "return-risk v7 (logistic regression)",
    "Intended use": "suggest a size guide or a video call before checkout; never to refuse an order",
    "Not for": "credit, pricing per person, or any decision without a human path",
    "Training data": "orders Oct 2025 - Sep 2026, consented for service improvement; no names or phone numbers",
    "Evaluation": "AUC 0.76 overall; checked per category and per city tier",
    "Known limits": "weaker for new categories; drifts during sales (weekly drift report)",
    "Owner": "Meena (data science); reviewed by Kavya (customer impact)",
}
print("\\n".join(f"{k:14}: {v}" for k, v in card.items()))` },
    library: { why: 'Measures flag rate and false-positive rate for metro vs tier-2 shoppers when city tier is not a feature, shows the delivery-days proxy, and applies purpose-based consent to two uses of data.', src: `${DATA9}
import numpy as np
from sklearn.linear_model import LogisticRegression

# Fairness check: does the model treat shoppers from smaller towns differently?
X, y, cat = make_orders(8000, seed=4, shift=0.8)          # sale season: delivery speed matters more
rng = np.random.default_rng(99)
tier2 = (rng.random(len(y)) < np.where(X[:, 2] >= 6, 0.85, 0.15)).astype(int)    # slow delivery is more common in tier-2 towns
tr, te = slice(0, 5000), slice(5000, None)
model = LogisticRegression(max_iter=3000).fit(X[tr], y[tr])
flag = model.predict_proba(X[te])[:, 1] > 0.5
g, yt = tier2[te], y[te]


def report(flag):
    rows = {}
    for name, m in [("metro", g == 0), ("tier-2", g == 1)]:
        rows[name] = (flag[m].mean(), flag[m & (yt == 0)].mean())          # flag rate, false-positive rate
        print(f"  {name:7} flagged {rows[name][0]:5.1%} | flagged though not returned (false positives) {rows[name][1]:5.1%}")
    return rows["tier-2"][0] - rows["metro"][0], rows["tier-2"][1] - rows["metro"][1]


print("city tier is NOT a feature, yet:")
dp, fp = report(flag)
print(f"  gaps: flag rate {dp:+.1%}, false-positive rate {fp:+.1%}  (delivery days acts as a proxy for town size)")
print("\\nwhat this means: tier-2 shoppers get the extra size-guide step three times as often, mostly because their couriers are slower.")
print("Acceptable for a helpful prompt only after review; unacceptable if the score ever decided refunds or cash-on-delivery.")
print("Governance writes that limit into the model card and checks the gap at every release.")

# Purpose limitation (DPDP): only use data for the purpose the person consented to
consents = {"C-101": {"service"}, "C-102": {"service", "marketing"}, "C-103": set()}
def usable(customer, purpose): return purpose in consents.get(customer, set())
print("\\ntrain return-risk (purpose 'service'):", [c for c in consents if usable(c, "service")])
print("send sale emails  (purpose 'marketing'):", [c for c in consents if usable(c, "marketing")])` },
    prod: { colab: true, why: 'A hash-chained audit log that detects an edited entry, a retention and consent-withdrawal job, and a governance release gate that blocks on the fairness gap and the broken audit chain.', src: `import hashlib, json, datetime as dt

# 1. An append-only audit log: every model decision and change is recorded, and each entry is chained to the previous one
log = []
def audit(event, **details):
    prev = log[-1]["hash"] if log else "0" * 64
    entry = {"seq": len(log), "event": event, **details, "prev": prev}
    entry["hash"] = hashlib.sha256(json.dumps(entry, sort_keys=True).encode()).hexdigest()
    log.append(entry)

def verify_chain():
    for i, e in enumerate(log):
        body = {k: v for k, v in e.items() if k != "hash"}
        if e["hash"] != hashlib.sha256(json.dumps(body, sort_keys=True).encode()).hexdigest() or (i and e["prev"] != log[i - 1]["hash"]):
            return f"broken at entry {i}"
    return "intact"

audit("model_promoted", model="return-risk", version=7, by="meena", approved_by="kavya")
audit("prediction", order="SS-4471", score=0.62, action="show size guide", model_version=7)
audit("consent_withdrawn", customer="C-102", purpose="marketing")
print("audit log:", len(log), "entries, chain", verify_chain())
log[1]["score"] = 0.12                                          # someone edits history
print("after an edit, chain", verify_chain())

# 2. Retention and withdrawal: delete personal data that is past its purpose or whose consent was withdrawn
today = dt.date(2026, 12, 1)
records = [
    {"customer": "C-101", "purpose": "service", "collected": dt.date(2026, 3, 1)},
    {"customer": "C-102", "purpose": "marketing", "collected": dt.date(2026, 9, 1)},
    {"customer": "C-104", "purpose": "service", "collected": dt.date(2023, 6, 1)},
]
RETENTION_DAYS = {"service": 3 * 365, "marketing": 365}
withdrawn = {("C-102", "marketing")}
keep = [r for r in records if (today - r["collected"]).days <= RETENTION_DAYS[r["purpose"]] and (r["customer"], r["purpose"]) not in withdrawn]
print("\\nretention job kept", [r["customer"] for r in keep], "deleted", [r["customer"] for r in records if r not in keep])

# 3. A release gate for governance, next to the accuracy and cost gates
checks = {
    "model card present and reviewed": True,
    "fairness gap in flag rate <= 10 points (measured: 27)": abs(0.27) <= 0.10,
    "training data consented for this purpose": True,
    "human path for every automated decision": True,
    "risk class recorded (EU AI Act: not high-risk for a size prompt)": True,
    "audit log chain intact": verify_chain() == "intact",          # fails: we edited entry 1 above
}
for k, ok in checks.items():
    print(f"  [{'x' if ok else ' '}] {k}")
print("release:", "allowed" if all(checks.values()) else "blocked until fixed")` },
  },
  industry: {
    when: ['Before any model affects people, and at every release after that.'],
    baseline: 'Model cards and data sheets; fairness metrics per relevant group (including proxy checks) with limits set by use; consent, purpose and retention enforced in pipelines; tamper-evident audit logs; risk classification under applicable law; a human path for every automated decision; governance checks in CI.',
    tools: ['Fairlearn, AIF360 for fairness metrics', 'Model card templates (Hugging Face, Google), MLflow tags', 'Consent-management platforms, data catalogues with lineage'],
    tradeoffs: ['Fairness definitions can conflict; the use case decides which matters most.', 'Strict retention protects people but shrinks training data.'],
    failures: ['Dropping the sensitive column and assuming the model is fair.', 'Reusing data for a purpose nobody consented to.', 'Model cards written once and never updated.'],
    shopsense: 'ShopSense’s return-risk model card limits it to prompts, the release gate checks the metro vs tier-2 gap, and the data team is preparing consent notices and breach reporting for the May 2027 DPDP deadline.',
    interview: [
      ['Removing the sensitive attribute makes a model fair. True?', 'No: other features can act as proxies; measure outcomes per group.'],
      ['What goes into a model card?', 'Intended and out-of-scope uses, training data, evaluation (overall and per group), limitations, owner and version.'],
    ],
  },
  quiz: [
    { q: 'City tier is not a feature, yet tier-2 shoppers are flagged more. Likely cause?', opts: ['Random noise only', 'A proxy feature (delivery days)', 'The cache', 'Rate limits'], a: 1, why: 'Slower couriers in smaller towns.' },
    { q: 'Purpose limitation means…', opts: ['Use data for anything once collected', 'Use data only for the purpose consented to', 'Delete all data daily', 'Never train models'], a: 1, why: 'Marketing needs marketing consent.' },
    { q: 'Most DPDP duties for businesses apply from…', opts: ['November 2025', 'May 2027', '2030', 'They never apply'], a: 1, why: 'The 18-month phase ends May 2027.' },
    { q: 'Why chain audit-log entries with hashes?', opts: ['Compression', 'Editing an entry becomes detectable', 'Faster queries', 'Encryption'], a: 1, why: 'Tamper-evident.' },
    { q: 'Under the EU AI Act, a size-guide prompt is most likely…', opts: ['Prohibited', 'High-risk', 'Not high-risk', 'Unregulated everywhere'], a: 2, why: 'High-risk covers uses like credit or hiring.' },
  ],
  exercise: {
    task: ['Write <code>rate_gap(flags, groups, a="metro", b="tier-2")</code>: the flag rate of group <code>b</code> minus that of group <code>a</code> (flags are 0/1), rounded to 3 decimals.'],
    starter: `def rate_gap(flags, groups, a="metro", b="tier-2"):
    pass


print(rate_gap([1, 0, 0, 0, 1, 1, 0, 1], ["metro"] * 4 + ["tier-2"] * 4))`,
    check: `assert rate_gap([1, 0, 0, 0, 1, 1, 0, 1], ["metro"] * 4 + ["tier-2"] * 4) == 0.5
assert rate_gap([1, 1, 0, 0], ["metro", "tier-2", "metro", "tier-2"]) == 0
assert rate_gap([0, 1, 1], ["tier-2", "metro", "metro"]) == -1.0`,
    solution: `def rate_gap(flags, groups, a="metro", b="tier-2"):
    rate = lambda g: sum(f for f, x in zip(flags, groups) if x == g) / max(1, sum(x == g for x in groups))
    return round(rate(b) - rate(a), 3)


print(rate_gap([1, 0, 0, 0, 1, 1, 0, 1], ["metro"] * 4 + ["tier-2"] * 4))`,
    hint: 'For each group, sum the flags of its members and divide by how many members it has.',
  },
};

export default [l18, l19, l20];
