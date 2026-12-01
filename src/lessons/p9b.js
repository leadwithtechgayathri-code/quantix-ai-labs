import { B, Tl, T, L, Cy, row, bars, mg } from '../kit.js';
import { DATA9 } from './p9shared.js';

const DATA = '#c4cdfb', GOOD = '#c1e4b1', BAD = '#ffc4b1', SIGNAL = '#fddf98', MODEL = '#d9cafb';

// ===================================================================== P9.04
const l04 = {
  id: 'p9-04', title: 'Versioning data and features', time: '40 minutes',
  sub: 'Code is versioned with Git, but a model is code plus data, and data changes all the time. This lesson versions datasets with content hashes and DVC, then tackles two quieter problems with features: using information that was not yet known at prediction time (leakage), and computing a feature one way in training and another way in serving (training-serving skew). Feature stores exist to solve both.',
  plain: 'The pantry has dated, labelled jars: “rice, batch of 1 Oct”. When a dish tastes off, the kitchen knows which batch went into it and can cook again with the old batch. And every branch measures “a spoon of salt” with the same spoon; if one branch uses a tablespoon and another a teaspoon, the same recipe tastes different.',
  terms: [
    ['Data version', 'An identified, immutable snapshot of a dataset (e.g. orders-oct-v1).'],
    ['Content hash', 'An id computed from the data itself; same content, same id.'],
    ['DVC', 'Data Version Control: Git tracks small pointer files; the data lives in a cache or cloud storage.'],
    ['Point-in-time correct', 'A feature value is what was known at the moment of the prediction, never later.'],
    ['Training-serving skew', 'A feature computed differently in training and in production.'],
    ['Feature store', 'A system that defines features once and serves the same values for training and live predictions (e.g. Feast).'],
  ],
  learn: ['Version datasets by content and go back to an old version with DVC', 'Build point-in-time correct training data and avoid leakage', 'Prevent training-serving skew by defining features once'],
  legend: [[DATA, 'data version'], [MODEL, 'feature'], [SIGNAL, 'time'], [GOOD, 'correct'], [BAD, 'leak or skew']],
  steps: [
    {
      lv: 'f', t: 'Which data trained this model?', b: ['The return-risk model was trained in October. The orders file has since been appended, cleaned and re-exported three times under the same name. Nobody can rebuild the October training set.', 'Data needs versions just like code.'],
      n: 'One file name, many silent versions.',
      warn: true,
      s: mg(row('d', ['orders.csv\n(Oct)', 'orders.csv\n(cleaned)', 'orders.csv\n(Nov)', 'orders.csv\n(?)'], { x: 0, y: 0, dx: 3.0, c: 'blue', w: 2.6, d: 1.6, top: 1, fs: 10 }), { d3: { c: 'coral' } }, {}),
    },
    {
      lv: 'f', t: 'Store by content', b: ['Give each snapshot an id computed from its content (a hash): <code>oct-v1 → 60e9e728</code>, <code>nov-v1 → 0da41240</code>. Identical content gets the same id and is stored once.', 'A model’s record then says exactly which data id trained it.'],
      n: 'Two different snapshots; the copy costs nothing.',
      clear: true,
      s: {
        a: Tl('oct-v1\n60e9e728', 0, 0, { top: 1, c: 'blue', w: 2.6, d: 1.4, fs: 10 }),
        b: Tl('nov-v1\n0da41240', 0, 2.6, { top: 1, c: 'blue', w: 2.6, d: 1.4, fs: 10 }),
        c: Tl('oct-v1-copy\n60e9e728', 0, 5.2, { top: 1, c: 'slate', w: 2.6, d: 1.4, fs: 10 }),
        s: Cy('store:\n2 files', 6.0, 2.8, { c: 'violet', r: 1.1, h: 1.2, fs: 10 }),
      },
      l: { a: L('a', 's', { flow: 1 }), b: L('b', 's', { flow: 1 }), c: L('c', 's', { dash: 1, c: 'muted' }) },
    },
    {
      lv: 'i', t: 'DVC: Git for the pointer, storage for the data', b: ['<code>dvc add data/orders.csv</code> moves the data into a cache and writes a tiny <code>orders.csv.dvc</code> pointer (its hash and size) that Git commits. <code>dvc push</code> sends the data to cloud storage.', 'To go back: check out the old pointer with Git and run <code>dvc checkout</code>. In the code, 3,000 rows become the October 2,000 again.'],
      n: 'Git holds a small pointer; the data lives elsewhere.',
      clear: true,
      s: {
        g: B('Git:\norders.csv.dvc\n(hash, size)', 0, 1.0, { c: 'blue', w: 3.0, d: 1.8, h: 0.9, fs: 9.5 }),
        c: Cy('DVC cache /\ncloud storage', 6.0, 1.6, { c: 'violet', r: 1.2, h: 1.2, fs: 9.5 }),
        d: Tl('data/\norders.csv\n2,000 or 3,000\nrows', 10.4, 1.0, { top: 1, c: 'green', w: 3.0, d: 2.2, fs: 9.5 }),
      },
      l: { a: L('g', 'c', { flow: 1 }), b: L('c', 'd', { flow: 1 }) },
    },
    {
      lv: 'i', t: 'Point-in-time: no peeking at the future', b: ['To train on order A (1 Sep), use Priya’s past returns <i>as of 1 Sep</i>: 0. A naive join attaches today’s value (3) to every old order: the model trains on information it will never have at checkout, scores brilliantly offline and disappoints live.', 'A point-in-time join (<code>merge_asof</code>) picks the latest value before each order: 0, 1, 1.'],
      n: 'Coral: today’s value leaking into old orders.',
      clear: true,
      s: mg(row('o', ['order A · 1 Sep\nleaky: 3\nas of: 0', 'order B · 5 Oct\nleaky: 3\nas of: 1', 'order C · 20 Nov\nleaky: 3\nas of: 1'], { x: 0, y: 0, dx: 3.8, c: 'amber', w: 3.2, d: 2.0, top: 1, fs: 9.5 }), {}),
    },
    {
      lv: 'a', t: 'Training-serving skew', b: ['The notebook computed discount as a fraction (0.25); the app team computed it as a percent (25). The model receives 25 where it learned 0.25 and its predictions are silently wrong, with no error anywhere.', 'This is one of the most common production ML bugs.'],
      n: 'Same feature name, two definitions.',
      warn: true,
      clear: true,
      s: {
        t: Tl('training:\n(6400−4800)/6400\n= 0.25', 0, 1.0, { top: 1, c: 'blue', w: 3.2, d: 1.8, fs: 9.5 }),
        s: Tl('serving:\nround(… × 100)\n= 25', 6.0, 1.0, { top: 1, c: 'coral', w: 3.2, d: 1.8, fs: 9.5 }),
        m: B('model', 3.4, 4.2, { c: 'violet', w: 2.2, d: 1.4, h: 0.8, fs: 10.5 }),
      },
      l: { a: L('t', 'm', { flow: 1 }), b: L('s', 'm', { flow: 1, c: 'coral' }) },
    },
    {
      lv: 'a', t: 'Define features once: feature stores', b: ['Write each feature’s definition once and use that same code for training data and for live requests. A <b>feature store</b> (such as Feast) does this at scale: it keeps feature definitions, builds point-in-time training sets from history, and serves the latest values quickly at prediction time.', 'Smaller teams can start with a shared Python module of feature functions, as the browser code shows.'],
      n: 'One definition feeds both training and serving.',
      clear: true,
      s: {
        f: B('feature\ndefinitions', 4.0, 0, { c: 'violet', w: 2.6, d: 1.6, h: 0.9, fs: 10 }),
        o: Tl('offline:\npoint-in-time\ntraining sets', 0, 3.4, { top: 1, c: 'blue', w: 3.0, d: 1.8, fs: 9.5 }),
        n: Tl('online:\nlatest values\nfor live requests', 7.6, 3.4, { top: 1, c: 'green', w: 3.0, d: 1.8, fs: 9.5 }),
      },
      l: { a: L('f', 'o', { flow: 1 }), b: L('f', 'n', { flow: 1 }) },
    },
  ],
  math: {
    blocks: [
      { h: 'Storage with content addressing', f: 'stored = Σ size of unique snapshots        (duplicates cost nothing)' },
      { h: 'Point-in-time value', f: 'feature(order) = value at the latest time t ≤ order time' },
    ],
    example: {
      intro: 'A leaky feature makes offline AUC 0.91; with point-in-time features the true AUC is 0.74.',
      steps: ['The team expects 0.91 live and sees 0.74: a <b>0.17</b> gap blamed on “drift” for weeks.', 'With point-in-time data the offline estimate (0.74) matches live behaviour.', 'An honest offline number is worth more than a high one.'],
    },
  },
  code: {
    scratch: { why: 'Content-addressed data versions: each snapshot stored once under the hash of its content, so identical copies cost nothing.', src: `import hashlib

# Content-addressed storage: each version of the data is stored once under the hash of its content
store, versions = {}, {}


def save_version(name, content, tag):
    h = hashlib.md5(content.encode()).hexdigest()[:8]
    store[h] = content                        # identical content is stored only once
    versions[tag] = (name, h)
    return h


save_version("orders.csv", "SS-2210,6400,0\\nSS-3105,1200,1\\n", "oct-v1")
save_version("orders.csv", "SS-2210,6400,0\\nSS-3105,1200,1\\nSS-4400,12000,0\\n", "nov-v1")
save_version("orders.csv", "SS-2210,6400,0\\nSS-3105,1200,1\\n", "oct-v1-copy")
for tag, (name, h) in versions.items():
    print(f"{tag:12} {name} -> {h} ({store[h].count(chr(10))} rows)")
print("files actually stored:", len(store), "(the copy cost nothing)")` },
    library: { why: 'Three feature problems with pandas: a leaky join vs a point-in-time join with merge_asof, a training-serving skew in the discount feature, and shared feature definitions that fix it.', src: `${DATA9}
import pandas as pd

# 1. Point-in-time correctness: use only what was known at prediction time
orders = pd.DataFrame({"order_id": ["A", "B", "C"], "customer": ["priya", "priya", "priya"],
                       "ordered_at": pd.to_datetime(["2026-09-01", "2026-10-05", "2026-11-20"])})
returns_count = pd.DataFrame({"customer": ["priya"] * 3, "as_of": pd.to_datetime(["2026-08-01", "2026-10-01", "2026-11-25"]),
                              "past_returns": [0, 1, 3]})
leaky = orders.merge(returns_count.sort_values("as_of").groupby("customer").tail(1), on="customer")
correct = pd.merge_asof(orders.sort_values("ordered_at"), returns_count.sort_values("as_of"),
                        left_on="ordered_at", right_on="as_of", by="customer")
print("leaky join (latest value for every order):", leaky["past_returns"].tolist(), "<- order A 'knows' November's returns")
print("point-in-time join                       :", correct["past_returns"].tolist())

# 2. Training-serving skew: the same feature computed two ways
def discount_train(price, mrp):        # training notebook: fraction
    return (mrp - price) / mrp

def discount_serve(price, mrp):        # app developer: percent
    return round((mrp - price) / mrp * 100)

print("\\ndiscount for price 4800, MRP 6400 -> training:", discount_train(4800, 6400), "| serving:", discount_serve(4800, 6400))
print("the model sees 25 where it learned 0.25: predictions silently wrong")

# 3. Fix: define each feature once and use the same code in training and serving
FEATURES = {"discount": lambda o: (o["mrp"] - o["price"]) / o["mrp"], "is_footwear": lambda o: int(o["category"] == "footwear")}
order = {"price": 4800, "mrp": 6400, "category": "footwear"}
print("shared feature definitions:", {k: f(order) for k, f in FEATURES.items()})` },
    prod: { colab: true, why: 'Real DVC in a temporary Git repo: track the orders file, commit the pointer, add a new version, then check out the October data again.', src: `${DATA9}
import os, subprocess, tempfile
import numpy as np

# DVC versions data next to Git: Git stores a small pointer file; DVC stores the data in a cache or remote storage
repo = tempfile.mkdtemp()


def sh(cmd):
    r = subprocess.run(cmd, shell=True, cwd=repo, capture_output=True, text=True)
    return (r.stdout + r.stderr).strip()


def write_orders(n, seed):
    X, y, _ = make_orders(n, seed=seed)
    os.makedirs(f"{repo}/data", exist_ok=True)
    np.savetxt(f"{repo}/data/orders.csv", np.column_stack([X, y]), delimiter=",", fmt="%.4g", header=",".join(FEATURES + ["returned"]))


sh("git init -q -b main && git config user.email m@shopsense.example && git config user.name Meena && dvc init -q")
write_orders(2000, seed=0)
sh("dvc add -q data/orders.csv && git add data/orders.csv.dvc data/.gitignore && git commit -qm 'orders: October v1'")
print("pointer file Git tracks:\\n ", sh("cat data/orders.csv.dvc").replace("\\n", "\\n  "))

write_orders(3000, seed=1)
sh("dvc add -q data/orders.csv && git commit -qam 'orders: November v2'")
print("rows now:", sh("wc -l < data/orders.csv"))

sh("git checkout -q HEAD~1 -- data/orders.csv.dvc && dvc checkout -q")    # go back to the October data
print("rows after checking out the October version:", sh("wc -l < data/orders.csv"))
print("git log:", sh("git log --format=%s").splitlines())` },
  },
  industry: {
    when: ['Any model retrained over time or audited later; any feature computed both offline and online.'],
    baseline: 'Version datasets (DVC, lakehouse table versions or immutable snapshots), record the data version with every run, build training sets point-in-time, and share one feature definition between training and serving.',
    tools: ['DVC, lakeFS', 'Table formats with time travel (Delta Lake, Apache Iceberg)', 'Feature stores (Feast, cloud feature stores)'],
    tradeoffs: ['Snapshots cost storage; content addressing and deltas keep it small.', 'A feature store adds infrastructure; a shared feature module is enough for small teams.'],
    failures: ['Overwriting the training data in place.', 'Joining today’s customer aggregates onto old orders.', 'Re-implementing features in the app.'],
    shopsense: 'ShopSense versions training data with DVC and builds return-risk features from one shared module; a skew bug in 2025 (percent vs fraction) is now caught by a test comparing offline and online feature values.',
    interview: [
      ['What is training-serving skew and how do you prevent it?', 'Features computed differently in training and production; prevent it with shared feature code or a feature store, and tests comparing offline and online values.'],
      ['What does point-in-time correct mean?', 'Each training example uses only the feature values available at its prediction time, preventing leakage of future information.'],
    ],
  },
  quiz: [
    { q: 'Two identical snapshots in a content-addressed store take…', opts: ['Twice the space', 'The space of one', 'No space', 'Half'], a: 1, why: 'Same hash, stored once.' },
    { q: 'What does Git track when you use DVC?', opts: ['The whole dataset', 'A small pointer file with the hash', 'Nothing', 'The model'], a: 1, why: 'Data lives in the cache or remote.' },
    { q: 'A training row uses the customer’s return count from next month. This is…', opts: ['Fine', 'Leakage', 'Drift', 'Skew'], a: 1, why: 'Future information.' },
    { q: 'Training uses a fraction, serving a percent. This is…', opts: ['Drift', 'Training-serving skew', 'Overfitting', 'Leakage'], a: 1, why: 'Same name, different computation.' },
    { q: 'A feature store mainly…', opts: ['Trains models', 'Defines features once for training and serving', 'Hosts websites', 'Stores logs'], a: 1, why: 'Consistency and point-in-time data.' },
  ],
  exercise: {
    task: ['Write <code>as_of(history, when)</code>: <code>history</code> is a list of <code>(date, value)</code> pairs sorted by date (dates are ISO strings). Return the latest value whose date is at or before <code>when</code>, or <code>None</code> if there is none.'],
    starter: `def as_of(history, when):
    pass


print(as_of([("2026-08-01", 0), ("2026-10-01", 1), ("2026-11-25", 3)], "2026-11-20"))`,
    check: `H = [("2026-08-01", 0), ("2026-10-01", 1), ("2026-11-25", 3)]
assert as_of(H, "2026-11-20") == 1
assert as_of(H, "2026-11-25") == 3
assert as_of(H, "2026-07-01") is None
assert as_of(H, "2027-01-01") == 3`,
    solution: `def as_of(history, when):
    """history: list of (date, value) sorted by date. Return the latest value at or before \`when\`, else None."""
    value = None
    for d, v in history:
        if d <= when:
            value = v
        else:
            break
    return value


print(as_of([("2026-08-01", 0), ("2026-10-01", 1), ("2026-11-25", 3)], "2026-11-20"))`,
    hint: 'ISO date strings compare correctly as text; keep the last value with date ≤ when.',
  },
};

// ===================================================================== P9.05
const l05 = {
  id: 'p9-05', title: 'A shelf for approved models: the model registry', time: '40 minutes',
  sub: 'Tracking records every attempt; a registry holds the models you might actually serve. Each registered version links back to its run, data and code, carries a model card, and is promoted to production only through a gate and an approval. Production loads “whatever the champion alias points to”, so releasing and rolling back become a matter of moving a label. This lesson builds that, then uses the MLflow Model Registry.',
  plain: 'The kitchen’s pass has a shelf for approved dishes, each with a card: what it is, who approved it, which batch of ingredients. Waiters only take dishes from the “today’s special” spot. Changing the special means moving the label; if diners dislike the new one, the label goes back to yesterday’s dish within minutes.',
  terms: [
    ['Model registry', 'A catalogue of model versions with metadata, approvals and aliases.'],
    ['Model version', 'An immutable registered model, linked to the run, data and code that produced it.'],
    ['Alias', 'A movable label such as champion or challenger pointing at a version.'],
    ['Model card', 'A short document: intended use, data, metrics, limits, owner.'],
    ['Promotion gate', 'Rules a version must pass before becoming champion: score, comparison, card, approval.'],
    ['Lineage', 'The chain data → run → model version → deployment.'],
  ],
  learn: ['Register model versions with lineage and a model card', 'Promote through a gate and an approval, and serve by alias', 'Roll back in seconds by moving an alias, with an audit trail'],
  legend: [[MODEL, 'model version'], [SIGNAL, 'alias'], [DATA, 'lineage'], [GOOD, 'champion'], [BAD, 'refused']],
  steps: [
    {
      lv: 'f', t: 'From many runs to a few candidates', b: ['Tracking holds dozens of runs; only a few deserve to be served. Registering a run’s model creates a <b>version</b> (return-risk v1, v2, v3…) that never changes afterwards.', 'The registry is the shelf of approved dishes; tracking is the test-kitchen notebook.'],
      n: 'Runs on the left, registered versions on the shelf.',
      s: {
        r: Tl('tracked runs:\n36', 0, 1.2, { top: 1, c: 'slate', w: 2.8, d: 1.6, fs: 10.5 }),
        v1: Tl('v1', 5.2, -0.4, { top: 1, c: 'violet', w: 1.6, d: 1.2, fs: 11 }),
        v2: Tl('v2', 5.2, 1.6, { top: 1, c: 'violet', w: 1.6, d: 1.2, fs: 11 }),
        v3: Tl('v3', 5.2, 3.6, { top: 1, c: 'violet', w: 1.6, d: 1.2, fs: 11 }),
      },
      l: { a: L('r', 'v1', { flow: 1 }), b: L('r', 'v2', { flow: 1 }), c: L('r', 'v3', { flow: 1 }) },
    },
    {
      lv: 'f', t: 'Production follows an alias', b: ['The service loads <code>models:/return-risk@champion</code>, not “v2”. Today champion points to v2.', 'Releasing a new model means moving the champion label; no code changes, no redeploy of the service code.'],
      n: 'Green: the alias the service reads.',
      s: {
        c: Tl('@champion', 9.0, 1.6, { top: 1, c: 'green', w: 2.4, d: 1.2, fs: 10.5 }),
        s: B('service', 9.0, 4.4, { c: 'blue', w: 2.2, d: 1.4, h: 0.8, fs: 10.5 }),
      },
      l: { d: L('c', 'v2', { flow: 1, c: 'green' }), e: L('s', 'c', { dash: 1, c: 'green' }) },
    },
    {
      lv: 'i', t: 'Every version knows where it came from', b: ['Each version records its training run, metrics, data version and Git commit: v2 = AUC 0.736, data 9f2a221a, commit 8be0d14, approved by David.', 'When a regulator, a manager or an incident asks “why did the model say this?”, lineage answers.'],
      n: 'Lineage: data → code → run → version.',
      clear: true,
      s: mg(row('l', ['data\n9f2a221a', 'commit\n8be0d14', 'run\nAUC 0.736', 'version\nv2'], { x: 0, y: 0, dx: 3.0, c: 'blue', w: 2.6, d: 1.6, top: 1, fs: 10 }), { l3: { c: 'violet' } }, {}),
      l: { a: L('l0', 'l1', { flow: 1 }), b: L('l1', 'l2', { flow: 1 }), c: L('l2', 'l3', { flow: 1 }) },
    },
    {
      lv: 'i', t: 'A gate before production', b: ['Promotion rules in code: AUC at least 0.70; not worse than the current champion; a model card exists; a named person approves. In the code, v2 is first refused for having no card, v1 fails the AUC gate and v3 is worse than the champion.', 'The model card states intended use: “size guides at checkout; not for refusing orders”.'],
      n: 'Refusals and the one promotion.',
      clear: true,
      s: mg(row('g', ['v2: no card\nrefused', 'v2: card added\nchampion', 'v3: worse\nrefused', 'v1: AUC 0.63\nrefused'], { x: 0, y: 0, dx: 3.2, c: 'coral', w: 2.8, d: 1.6, top: 1, fs: 9.5 }), { g1: { c: 'green' } }, {}),
    },
    {
      lv: 'a', t: 'Rollback is moving a label', b: ['v4 becomes champion; an hour later the business metric drops. Arjun moves champion back to v2: the service picks it up within seconds, and the audit log records who did what and when.', 'Keep the previous champion as <b>challenger</b> so the rollback target is always obvious.'],
      n: 'Champion moves back from v4 to v2.',
      clear: true,
      s: {
        v2: Tl('v2', 0, 1.6, { top: 1, c: 'green', w: 1.8, d: 1.2, fs: 11 }),
        v4: Tl('v4', 6.0, 1.6, { top: 1, c: 'coral', w: 1.8, d: 1.2, fs: 11 }),
        ch: Tl('@champion', 3.0, -1.2, { top: 1, c: 'green', w: 2.4, d: 1.2, fs: 10.5 }),
        lg: Tl('audit: rollback\nto v2 by arjun', 3.0, 4.2, { top: 1, c: 'violet', w: 3.0, d: 1.6, fs: 10 }),
      },
      l: { a: L('ch', 'v2', { flow: 1, c: 'green' }), b: L('ch', 'v4', { dash: 1, c: 'coral' }) },
    },
    {
      lv: 'a', t: 'MLflow Model Registry', b: ['<code>log_model(..., registered_model_name="return-risk")</code> registers a version; <code>set_registered_model_alias(name, "champion", "2")</code> moves the label; <code>load_model("models:/return-risk@champion")</code> serves it; tags and descriptions hold approvals and the card.', 'Approvals usually happen in CI (P9.11): the pipeline checks the gate and a person clicks approve before the alias moves.'],
      n: 'Register, label, load, roll back.',
      clear: true,
      s: mg(row('m', ['register\nversion', 'card +\napproval tag', 'alias\nchampion', 'load\n@champion'], { x: 0, y: 0, dx: 3.0, c: 'violet', w: 2.6, d: 1.6, top: 1, fs: 10 }), { m3: { c: 'green' } }, {}),
      l: { a: L('m0', 'm1', { flow: 1 }), b: L('m1', 'm2', { flow: 1 }), c: L('m2', 'm3', { flow: 1 }) },
    },
  ],
  math: {
    blocks: [
      { h: 'Promotion rule', f: 'promote if AUC ≥ gate and AUC ≥ champion AUC − tolerance and card and approval' },
      { h: 'Cost of a bad model', f: 'loss ≈ time to detect + time to roll back, multiplied by loss per minute' },
    ],
    example: {
      intro: 'A bad model costs about ₹2,000 a minute in missed size-guide prompts and returns.',
      steps: ['Rollback by rebuilding and redeploying: 40 minutes → <b>₹80,000</b>.', 'Rollback by moving an alias: 2 minutes → <b>₹4,000</b>.', 'Fast detection (P9.13) plus alias rollback keeps a bad release cheap.'],
    },
  },
  code: {
    scratch: { why: 'A registry as a dictionary of versions and a champion alias: promote by moving the alias, roll back by moving it back.', src: `# A registry: every model version on a labelled shelf, and an alias pointing at the one in production
registry = {"return-risk": {1: {"auc": 0.712, "run": "a1"}, 2: {"auc": 0.736, "run": "b7"}}}
aliases = {"return-risk": {"champion": 1}}


def promote(name, version):
    old = aliases[name].get("champion")
    aliases[name]["champion"] = version
    return f"champion: v{old} -> v{version}"


def production_model(name):
    v = aliases[name]["champion"]
    return v, registry[name][v]


print("serving:", production_model("return-risk"))
print(promote("return-risk", 2))
print("serving:", production_model("return-risk"))
print(promote("return-risk", 1), "<- rollback is just moving the alias back")` },
    library: { why: 'A registry with lineage (data hash, commit), model cards, a promotion gate with refusals, a promotion, a rollback and an audit log, using four real return-risk models.', src: `${DATA9}
import hashlib
from sklearn.linear_model import LogisticRegression
from sklearn.ensemble import GradientBoostingClassifier
from sklearn.metrics import roc_auc_score


class Registry:
    def __init__(self):
        self.versions, self.aliases, self.log = {}, {}, []

    def register(self, model, auc, data_version, commit):
        v = len(self.versions) + 1
        self.versions[v] = {"model": model, "auc": auc, "data": data_version, "commit": commit, "card": None, "approved_by": None}
        return v

    def promote(self, v, approver, gate=0.70):
        m = self.versions[v]
        champion = self.aliases.get("champion")
        if m["auc"] < gate:
            return f"refused v{v}: AUC {m['auc']} below gate {gate}"
        if champion and m["auc"] < self.versions[champion]["auc"] - 0.005:
            return f"refused v{v}: worse than champion v{champion}"
        if not m["card"]:
            return f"refused v{v}: no model card"
        m["approved_by"] = approver; self.aliases["challenger"] = champion; self.aliases["champion"] = v
        self.log.append(f"v{v} promoted by {approver} (was v{champion})")
        return f"v{v} is champion"

    def rollback(self, who):
        prev = self.aliases.get("challenger")
        self.log.append(f"rollback to v{prev} by {who}")
        self.aliases["champion"], self.aliases["challenger"] = prev, self.aliases["champion"]
        return f"champion back to v{prev}"


X, y, _ = make_orders(3000, seed=0)
data_v = hashlib.sha256(X.tobytes()).hexdigest()[:8]
reg = Registry()
for model, commit in [(LogisticRegression(C=0.001, max_iter=3000), "3f2a91c"), (LogisticRegression(max_iter=3000), "8be0d14"),
                      (GradientBoostingClassifier(random_state=0), "c41e7a2"), (LogisticRegression(C=10, max_iter=3000), "d90f3b1")]:
    model.fit(X[:2400], y[:2400])
    v = reg.register(model, round(roc_auc_score(y[2400:], model.predict_proba(X[2400:])[:, 1]), 3), data_v, commit)
    print(f"registered v{v}: {type(model).__name__:26} AUC {reg.versions[v]['auc']}  data {data_v}  commit {commit}")

print(reg.promote(2, "david"))
reg.versions[2]["card"] = "Return risk for checkout size guides. Not for refusing orders."
print(reg.promote(2, "david"))
reg.versions[3]["card"] = "Boosted trees version."
print(reg.promote(3, "david"))
reg.versions[1]["card"] = "Strong regularisation."
print(reg.promote(1, "david"))
reg.versions[4]["card"] = "Retrained, weaker regularisation."
print(reg.promote(4, "david"))
print("...an hour later the business metric drops after v4 went live:")
print(reg.rollback("arjun") if reg.aliases.get("challenger") else "nothing to roll back to")
print("audit log:", reg.log)
print("lineage of the champion:", {k: reg.versions[reg.aliases['champion']][k] for k in ("auc", "data", "commit", "approved_by")})` },
    prod: { colab: true, why: 'The MLflow Model Registry: two registered versions linked to their runs, a description and approval tag, champion and challenger aliases, loading models:/return-risk@champion, and a rollback by moving the alias.', src: `${DATA9}
import logging, os, tempfile, warnings
os.environ["MLFLOW_DISABLE_AGENT_HINT"] = "1"
logging.getLogger("mlflow").setLevel(logging.ERROR); warnings.filterwarnings("ignore")
import mlflow
from mlflow import MlflowClient
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import roc_auc_score

mlflow.set_tracking_uri(f"sqlite:///{tempfile.mkdtemp()}/mlflow.db")
mlflow.set_experiment("return-risk")
client = MlflowClient()
X, y, _ = make_orders(3000, seed=0)
NAME = "return-risk"

for C in (0.001, 1.0):                                         # two training runs, both registered
    with mlflow.start_run(run_name=f"logistic C={C}"):
        m = LogisticRegression(C=C, max_iter=3000).fit(X[:2400], y[:2400])
        auc = roc_auc_score(y[2400:], m.predict_proba(X[2400:])[:, 1])
        mlflow.log_metric("val_auc", auc)
        mlflow.sklearn.log_model(m, name="model", registered_model_name=NAME)

for mv in sorted(client.search_model_versions(f"name='{NAME}'"), key=lambda v: int(v.version)):
    run = client.get_run(mv.run_id)
    print(f"version {mv.version}: val_auc {run.data.metrics['val_auc']:.3f}  run {run.info.run_name}")

client.update_model_version(NAME, "2", description="Return risk for checkout size guides. Trained on orders-oct-v1. Not for refusing orders.")
client.set_model_version_tag(NAME, "2", "approved_by", "david")
client.set_registered_model_alias(NAME, "champion", "2")          # production loads whatever 'champion' points to
client.set_registered_model_alias(NAME, "challenger", "1")

champion = mlflow.sklearn.load_model(f"models:/{NAME}@champion")
print("serving models:/return-risk@champion ->", client.get_model_version_by_alias(NAME, "champion").version,
      "| risk for first test order:", round(float(champion.predict_proba(X[2400:2401])[0, 1]), 3))
client.set_registered_model_alias(NAME, "champion", "1")          # rollback = move the alias
print("after rollback, champion ->", client.get_model_version_by_alias(NAME, "champion").version)` },
  },
  industry: {
    when: ['Any model served in production or shared between teams.'],
    baseline: 'Register only from tracked runs; every version has lineage and a model card; promotion through automated gates plus a human approval; services load by alias; previous champion kept for instant rollback; all moves audited.',
    tools: ['MLflow Model Registry', 'Cloud ML platform registries', 'Model cards and documentation templates'],
    tradeoffs: ['Gates and approvals slow releases slightly but stop bad models reaching customers.', 'Alias-based loading needs the service to re-read the alias (on start or periodically).'],
    failures: ['Models copied to servers by hand with no record.', 'Services pinned to a file path, so rollback means a redeploy.', 'Promotion with no card, so a model is used for something it was not built for.'],
    shopsense: 'ShopSense services load models by alias; any promotion needs green CI gates and a named approver, and a rollback in 2025 took 90 seconds.',
    interview: [
      ['What is the difference between experiment tracking and a model registry?', 'Tracking records every training run; the registry holds selected, versioned, approved models with lineage and aliases for serving.'],
      ['How do you roll back a model quickly?', 'Serve by alias and move the alias back to the previous version, keeping that version ready and the action audited.'],
    ],
  },
  quiz: [
    { q: 'A registered model version can be…', opts: ['Edited in place', 'Never changed once registered', 'Deleted by any user', 'Renamed freely'], a: 1, why: 'Versions are immutable.' },
    { q: 'Why load models by alias (e.g. @champion)?', opts: ['Faster inference', 'Release and rollback by moving a label', 'Smaller files', 'Required by Python'], a: 1, why: 'No code change.' },
    { q: 'Which is part of lineage?', opts: ['The office address', 'Data version, commit and run', 'Font size', 'The cloud bill'], a: 1, why: 'Where the model came from.' },
    { q: 'A model card states…', opts: ['Only the AUC', 'Intended use, data, metrics and limits', 'The password', 'Nothing'], a: 1, why: 'Prevents misuse.' },
    { q: 'A new champion hurts the business metric. Fastest fix?', opts: ['Retrain from scratch', 'Move champion back to the previous version', 'Delete the registry', 'Wait'], a: 1, why: 'Rollback by alias.' },
  ],
  exercise: {
    task: ['Write <code>can_promote(candidate, champion, gate=0.70, tolerance=0.005)</code>: the candidate needs <code>auc ≥ gate</code> and a non-empty <code>card</code>; if a champion exists, the candidate’s AUC must be at least the champion’s minus the tolerance. Return <code>True</code> or <code>False</code>.'],
    starter: `def can_promote(candidate, champion, gate=0.70, tolerance=0.005):
    pass


print(can_promote({"auc": 0.74, "card": "ok"}, {"auc": 0.736}), can_promote({"auc": 0.69, "card": "ok"}, None))`,
    check: `assert can_promote({"auc": 0.74, "card": "ok"}, {"auc": 0.736}) is True
assert can_promote({"auc": 0.69, "card": "ok"}, None) is False
assert can_promote({"auc": 0.75, "card": ""}, None) is False
assert can_promote({"auc": 0.732, "card": "x"}, {"auc": 0.736}) is True
assert can_promote({"auc": 0.72, "card": "x"}, {"auc": 0.736}) is False`,
    solution: `def can_promote(candidate, champion, gate=0.70, tolerance=0.005):
    if candidate["auc"] < gate or not candidate.get("card"):
        return False
    return champion is None or candidate["auc"] >= champion["auc"] - tolerance


print(can_promote({"auc": 0.74, "card": "ok"}, {"auc": 0.736}), can_promote({"auc": 0.69, "card": "ok"}, None))`,
    hint: 'Check the gate and the card first, then compare with the champion only if there is one.',
  },
};

// ===================================================================== P9.06
const l06 = {
  id: 'p9-06', title: 'Packaging a model as a service', time: '35 minutes',
  sub: 'P5.15 served an LLM with FastAPI. This lesson revisits serving from the operations side, for ShopSense’s return-risk model: load the model once at startup, report liveness and readiness separately, validate every input, version the API and the response, and shut down cleanly. These details decide whether Kubernetes (P9.08) can run the service safely.',
  plain: 'A kitchen opens properly: ovens heated and ingredients prepped before the doors open (load at startup), a sign on the door that says “open” only when cooks can actually serve (readiness), orders checked for impossible requests before cooking (validation), and at closing time, current orders are finished before the lights go off (graceful shutdown).',
  terms: [
    ['Startup (lifespan)', 'Code that runs once when the service starts, e.g. loading the model.'],
    ['Liveness', '“The process is running.” If it fails, the orchestrator restarts the process.'],
    ['Readiness', '“I can serve now.” If it fails, traffic is not sent here yet.'],
    ['Input validation', 'Rejecting malformed or out-of-range inputs with a 422 error.'],
    ['Versioned API', 'Paths like /v1/predict, so clients are not broken by changes.'],
    ['Graceful shutdown', 'Finishing in-flight requests and closing connections before exiting.'],
    ['Recap', 'FastAPI basics (P5.15), servers and ports (O.03).'],
  ],
  learn: ['Load a model once at startup and expose liveness and readiness', 'Validate inputs strictly and return versioned, useful responses', 'Explain why these details matter for containers and Kubernetes'],
  legend: [[SIGNAL, 'request'], [DATA, 'service'], [MODEL, 'model'], [GOOD, 'ready / 200'], [BAD, 'not ready / 4xx']],
  steps: [
    {
      lv: 'f', t: 'A model behind a door', b: ['The checkout page sends an order (price, discount, delivery days, past returns, size issue, category) to <code>POST /v1/predict</code> and gets back <code>{"return_risk": 0.888, "show_size_guide": true, "model": "return-risk:2"}</code>.', 'The response names the model version, so every prediction can be traced.'],
      n: 'Order in, risk and model version out.',
      s: {
        c: Tl('checkout:\nfootwear, 30% off,\nsize issue', 0, 1.0, { top: 1, c: 'amber', w: 3.2, d: 1.8, fs: 9.5 }),
        s: B('return-risk\nservice', 4.8, 1.2, { c: 'blue', w: 2.6, d: 1.6, h: 0.9, fs: 10 }),
        r: Tl('risk 0.888\nsize guide: yes\nmodel v2', 9.2, 1.0, { top: 1, c: 'green', w: 2.8, d: 1.8, fs: 9.5 }),
      },
      l: { a: L('c', 's', { flow: 1 }), b: L('s', 'r', { flow: 1 }) },
    },
    {
      lv: 'f', t: 'Load once, at startup', b: ['Loading the model takes time. Loading it inside every request would add that time to every customer. Load it once when the process starts (FastAPI’s <b>lifespan</b>) and keep it in memory.', 'Until loading finishes, the service must say it is not ready.'],
      n: 'Startup work happens before traffic.',
      clear: true,
      s: mg(row('t', ['process\nstarts', 'load model\n(once)', 'ready', 'serve\nrequests'], { x: 0, y: 0, dx: 3.0, c: 'blue', w: 2.6, d: 1.6, top: 1, fs: 10 }), { t1: { c: 'violet' }, t2: { c: 'green' } }, {}),
      l: { a: L('t0', 't1', { flow: 1 }), b: L('t1', 't2', { flow: 1 }), c: L('t2', 't3', { flow: 1 }) },
    },
    {
      lv: 'i', t: 'Liveness vs readiness', b: ['<code>/health</code> (liveness) answers as long as the process runs; if it stops answering, Kubernetes restarts it. <code>/ready</code> (readiness) answers only when the model is loaded and dependencies work; until then, no traffic is sent.', 'Mixing them up causes restarts during slow model loads, or traffic sent to pods that cannot serve.'],
      n: 'Two different questions, two endpoints.',
      clear: true,
      s: {
        h: Tl('/health\n“alive”', 0, 1.0, { top: 1, c: 'green', w: 2.6, d: 1.4, fs: 10.5 }),
        r1: Tl('/ready (loading)\n503', 4.2, 0, { top: 1, c: 'coral', w: 3.0, d: 1.4, fs: 10 }),
        r2: Tl('/ready (loaded)\n200', 4.2, 2.4, { top: 1, c: 'green', w: 3.0, d: 1.4, fs: 10 }),
        k: B('Kubernetes', 9.0, 1.2, { c: 'slate', w: 2.6, d: 1.4, h: 0.8, fs: 10 }),
      },
      l: { a: L('k', 'r1', { dash: 1, c: 'coral' }), b: L('k', 'r2', { flow: 1, c: 'green' }), c: L('k', 'h', { dash: 1, c: 'muted' }) },
    },
    {
      lv: 'i', t: 'Validate every input', b: ['A Pydantic model declares the contract: price above 0, discount between 0 and 0.9, category one of five values. <code>discount: 3.0</code> or <code>category: "toys"</code> gets a 422 with the field names, never a nonsense prediction.', 'Validation also protects the model from inputs far outside its training data.'],
      n: 'Coral: rejected before reaching the model.',
      clear: true,
      s: {
        b: Tl('discount: 3.0\ncategory: "toys"', 0, 1.0, { top: 1, c: 'amber', w: 3.0, d: 1.6, fs: 10 }),
        v: B('schema\ncheck', 4.4, 1.0, { c: 'violet', w: 2.2, d: 1.4, h: 0.8, fs: 10 }),
        e: Tl('422:\ndiscount,\ncategory', 8.2, 1.0, { top: 1, c: 'coral', w: 3.0, d: 1.8, fs: 10 }),
      },
      l: { a: L('b', 'v', { flow: 1 }), b: L('v', 'e', { flow: 1, c: 'coral' }) },
    },
    {
      lv: 'a', t: 'Version the API and the answer', b: ['<code>/v1/predict</code> today; a breaking change becomes <code>/v2/predict</code> while v1 keeps working for older clients. Each response carries the model version; each log line carries a request id.', 'Add a timeout so one slow request cannot hold a worker forever.'],
      n: 'Versions in the path and in every response.',
      clear: true,
      s: mg(row('v', ['/v1/predict\n(current)', '/v2/predict\n(new field)', 'response:\nmodel v2', 'log:\nrequest id'], { x: 0, y: 0, dx: 3.0, c: 'blue', w: 2.6, d: 1.6, top: 1, fs: 10 }), { v1: { c: 'amber' } }, {}),
    },
    {
      lv: 'a', t: 'Shut down gracefully', b: ['During a release, Kubernetes sends the old pod a stop signal. A graceful service stops accepting new requests, finishes the ones in flight, flushes logs and exits. FastAPI’s lifespan runs the shutdown part.', 'Without it, every release drops a few customer requests.'],
      n: 'Finish in-flight work, then exit.',
      clear: true,
      s: mg(row('g', ['stop signal', 'refuse new\nrequests', 'finish\nin-flight', 'flush logs,\nexit'], { x: 0, y: 0, dx: 3.0, c: 'slate', w: 2.6, d: 1.6, top: 1, fs: 10 }), { g3: { c: 'green' } }, {}),
      l: { a: L('g0', 'g1', { flow: 1 }), b: L('g1', 'g2', { flow: 1 }), c: L('g2', 'g3', { flow: 1 }) },
    },
  ],
  math: {
    blocks: [
      { h: 'Latency per request', f: 'latency = validation + feature building + model inference + serialisation (+ model load if done per request)' },
      { h: 'Requests one worker handles', f: 'throughput ≈ 1 ÷ latency per request' },
    ],
    example: {
      intro: 'Model inference takes 2 ms; loading the model takes 400 ms.',
      steps: ['Load per request: about 402 ms per request, about <b>2.5 requests a second</b> per worker.', 'Load at startup: about 3 ms per request, about <b>330 requests a second</b> per worker.', 'A 130-fold difference from one design decision.'],
    },
  },
  code: {
    scratch: { why: 'The core of a prediction service: check the required fields and types, then compute a risk and return it with the model version.', src: `# A prediction service in its simplest form: check the input, then predict
WEIGHTS = {"size_issue": 1.8, "past_returns": 0.45, "discount": 2.0}
REQUIRED = {"size_issue": int, "past_returns": int, "discount": float}


def predict(order):
    problems = [k for k, t in REQUIRED.items() if not isinstance(order.get(k), t)]
    if problems:
        return {"ok": False, "error": f"bad or missing fields: {problems}"}
    score = sum(WEIGHTS[k] * order[k] for k in WEIGHTS) - 1.5
    return {"ok": True, "return_risk": round(1 / (1 + 2.718 ** -score), 3), "model_version": "v2"}


print(predict({"size_issue": 1, "past_returns": 2, "discount": 0.3}))
print(predict({"size_issue": 0, "past_returns": 0, "discount": 0.1}))
print(predict({"size_issue": "yes", "discount": 0.3}))` },
    library: { why: 'A service class that loads a real return-risk model once, reports health and readiness separately, rejects missing or out-of-range inputs with 422s, and returns versioned predictions.', src: `${DATA9}
import time
import numpy as np
from sklearn.linear_model import LogisticRegression


class ReturnRiskService:
    """What a production service does around the model: load once, report health, validate, version, time."""
    def __init__(self):
        self.model, self.ready, self.version = None, False, None

    def startup(self):                                   # load ONCE when the process starts, not per request
        t = time.perf_counter()
        X, y, _ = make_orders(3000, seed=0)
        self.model = LogisticRegression(max_iter=3000).fit(X, y)
        self.version, self.ready = "return-risk:2", True
        return f"model loaded in {(time.perf_counter() - t) * 1000:.0f} ms"

    def health(self):                                    # liveness: the process is running
        return {"status": "alive"}

    def readiness(self):                                 # readiness: safe to send traffic
        return {"ready": self.ready, "model": self.version}

    def predict(self, order):
        if not self.ready:
            return 503, {"error": "model not loaded yet"}
        bad = [f for f in FEATURES if f not in order]
        if bad:
            return 422, {"error": f"missing {bad[:3]}"}
        if not 0 <= order["discount"] <= 0.9 or order["price"] <= 0:
            return 422, {"error": "values out of range"}
        x = np.array([[order[f] for f in FEATURES]])
        return 200, {"return_risk": round(float(self.model.predict_proba(x)[0, 1]), 3), "model": self.version}


svc = ReturnRiskService()
order = dict(zip(FEATURES, [1899, 0.3, 6, 1, 1, 0, 0, 0, 1, 0]))     # a discounted footwear order with a size issue
print("before startup:", svc.readiness(), svc.predict(order))
print(svc.startup().split(" in ")[0])
print("after startup :", svc.readiness())
print("predict       :", svc.predict(order))
print("missing fields:", svc.predict({"price": 1899}))
print("bad discount  :", svc.predict({**order, "discount": 3.0}))` },
    prod: { colab: true, why: 'A FastAPI service with a lifespan that loads the model once, /health and /ready, a strict Pydantic contract for orders, /v1/predict returning the model version, tested with TestClient.', src: `${DATA9}
from contextlib import asynccontextmanager
import numpy as np
from fastapi import FastAPI, HTTPException
from fastapi.testclient import TestClient
from pydantic import BaseModel, Field
from sklearn.linear_model import LogisticRegression

STATE = {}


@asynccontextmanager
async def lifespan(app):                                 # runs once at startup and once at shutdown
    X, y, _ = make_orders(3000, seed=0)
    STATE["model"], STATE["version"] = LogisticRegression(max_iter=3000).fit(X, y), "return-risk:2"
    yield
    STATE.clear()                                        # close connections, flush logs


app = FastAPI(title="return-risk", lifespan=lifespan)
CATS = ["silk", "cotton", "kids", "footwear", "home"]


class Order(BaseModel):
    price: float = Field(gt=0, le=200_000)
    discount: float = Field(ge=0, le=0.9)
    delivery_days: int = Field(ge=0, le=30)
    past_returns: int = Field(ge=0, le=100)
    size_issue: bool
    category: str = Field(pattern="^(silk|cotton|kids|footwear|home)$")


@app.get("/health")
def health():
    return {"status": "alive"}


@app.get("/ready")
def ready():
    if "model" not in STATE:
        raise HTTPException(503, "model not loaded")
    return {"ready": True, "model": STATE["version"]}


@app.post("/v1/predict")
def predict(o: Order):
    x = [o.price, o.discount, o.delivery_days, o.past_returns, int(o.size_issue)] + [int(o.category == c) for c in CATS]
    p = float(STATE["model"].predict_proba(np.array([x]))[0, 1])
    return {"return_risk": round(p, 3), "show_size_guide": p > 0.5, "model": STATE["version"]}


with TestClient(app) as c:                               # "with" runs the lifespan (startup and shutdown)
    print("GET /ready ->", c.get("/ready").json())
    good = {"price": 1899, "discount": 0.3, "delivery_days": 6, "past_returns": 1, "size_issue": True, "category": "footwear"}
    print("POST /v1/predict ->", c.post("/v1/predict", json=good).json())
    r = c.post("/v1/predict", json={**good, "discount": 3.0, "category": "toys"})
    print("bad input ->", r.status_code, [e["loc"][-1] for e in r.json()["detail"]])
print("run for real with: uvicorn app:app --host 0.0.0.0 --port 8000")` },
  },
  industry: {
    when: ['Any model called by another system in real time.'],
    baseline: 'Load models at startup; separate liveness and readiness; strict input schemas; versioned paths; model version and request id in responses and logs; timeouts; graceful shutdown.',
    tools: ['FastAPI with Uvicorn or Gunicorn workers', 'BentoML, KServe, cloud model endpoints', 'Pydantic for contracts'],
    tradeoffs: ['Strict validation rejects some borderline requests but keeps predictions trustworthy.', 'More workers per pod raise throughput but use more memory (one model copy each).'],
    failures: ['Loading the model per request.', 'A readiness check that always says ready, so traffic hits pods still loading.', 'Unversioned APIs breaking the mobile app on release.'],
    shopsense: 'ShopSense model services share one template: lifespan loading, /health, /ready, Pydantic contracts, /v1 paths and the model version in every response.',
    interview: [
      ['What is the difference between liveness and readiness probes?', 'Liveness says the process is alive (restart if not); readiness says it can serve now (route traffic only when ready).'],
      ['Why load a model at startup?', 'Loading is slow; doing it once keeps request latency low and lets readiness reflect whether the model is available.'],
    ],
  },
  quiz: [
    { q: 'Where should the model be loaded?', opts: ['In every request', 'Once at startup', 'In the browser', 'Nowhere'], a: 1, why: 'Lifespan.' },
    { q: 'The model is still loading. /ready should return…', opts: ['200', '503', '404', '302'], a: 1, why: 'Not ready yet.' },
    { q: 'A request has discount 3.0. Best response?', opts: ['A prediction', '422 with the field name', '500', 'Silence'], a: 1, why: 'Validation.' },
    { q: 'Why put the model version in each response?', opts: ['Decoration', 'So every prediction can be traced', 'Required by JSON', 'Speed'], a: 1, why: 'Traceability.' },
    { q: 'Graceful shutdown means…', opts: ['Exit immediately', 'Finish in-flight requests, then exit', 'Restart forever', 'Ignore signals'], a: 1, why: 'No dropped requests.' },
  ],
  exercise: {
    task: ['Write <code>validate_order(o)</code>: return a list of field names that are invalid. <code>price</code> must be a number greater than 0; <code>discount</code> must be a number between 0 and 0.9 inclusive. Missing fields are invalid.'],
    starter: `def validate_order(o):
    pass


print(validate_order({"price": 1899, "discount": 0.3}), validate_order({"price": -5, "discount": 3}))`,
    check: `assert validate_order({"price": 1899, "discount": 0.3}) == []
assert validate_order({"price": -5, "discount": 3}) == ["price", "discount"]
assert validate_order({}) == ["price", "discount"]
assert validate_order({"price": 10, "discount": 0.9}) == []`,
    solution: `def validate_order(o):
    errors = []
    if not isinstance(o.get("price"), (int, float)) or o["price"] <= 0:
        errors.append("price")
    if not isinstance(o.get("discount"), (int, float)) or not 0 <= o["discount"] <= 0.9:
        errors.append("discount")
    return errors


print(validate_order({"price": 1899, "discount": 0.3}), validate_order({"price": -5, "discount": 3}))`,
    hint: 'Use <code>o.get(...)</code> and <code>isinstance(..., (int, float))</code>.',
  },
};

// ===================================================================== P9.07
const l07 = {
  id: 'p9-07', title: 'Docker for ML', time: '40 minutes',
  sub: 'O.05 explained what a container is. Now we write a production Dockerfile for the return-risk service: a pinned slim base, dependencies from the lock file, a multi-stage build that leaves compilers behind, a non-root user, a readiness health check, and no secrets inside. Image size matters for ML: during a traffic spike, new machines must download the image before serving. Colab cannot run Docker, so you check the files here and build them on your own machine or in GitHub Codespaces.',
  plain: 'A Dockerfile is the recipe card for a kitchen station: start from a standard counter, add the exact utensils, put the dish’s recipe in, and say what to do when the station opens. A good recipe card leaves the delivery boxes and power tools in the store room (multi-stage build) and never tapes the safe’s combination to the counter (no secrets).',
  terms: [
    ['FROM', 'The base image to start from, e.g. python:3.12-slim.'],
    ['RUN, COPY, CMD', 'Run a command (a layer), add files (a layer), the command to start.'],
    ['Multi-stage build', 'Build in one stage with heavy tools, copy only the results into a small final stage.'],
    ['Image tag', 'A name and version, e.g. return-risk:2.0.0, plus a tag with the Git commit.'],
    ['Non-root user', 'Running the app as an ordinary user limits damage if it is compromised.'],
    ['docker compose', 'A YAML file describing how to run one or more containers locally.'],
  ],
  learn: ['Write a production Dockerfile for an ML service and read each instruction', 'Make images small and fast to pull with slim bases and multi-stage builds', 'Apply security and tagging rules, and run the image locally with compose'],
  legend: [[DATA, 'layer'], [MODEL, 'image'], [SIGNAL, 'build step'], [GOOD, 'passes check'], [BAD, 'problem']],
  steps: [
    {
      lv: 'f', t: 'A Dockerfile, line by line', b: ['<code>FROM python:3.12-slim</code> (start), <code>WORKDIR /app</code> (folder), <code>COPY requirements.txt</code> and <code>RUN pip install</code> (dependencies), <code>COPY app/</code> (code), <code>CMD ["uvicorn", …]</code> (start the service).', 'Each COPY and RUN adds a cached layer (O.05).'],
      n: 'Six lines, from base image to running service.',
      s: mg(row('d', ['FROM\nslim base', 'WORKDIR', 'COPY\nrequirements', 'RUN pip\ninstall', 'COPY\napp code', 'CMD\nuvicorn'], { x: 0, y: 0, dx: 2.4, c: 'blue', w: 2.0, d: 1.6, top: 1, fs: 9.5 }), { d5: { c: 'green' } }, {}),
    },
    {
      lv: 'f', t: 'Build, tag, run', b: ['<code>docker build -t shopsense/return-risk:2.0.0 .</code> builds the image; <code>docker run -p 8000:8000 …</code> starts a container and connects port 8000 on your machine to port 8000 inside.', 'Tag every image with a version and the Git commit (<code>git-8be0d14</code>), never only “latest”.'],
      n: 'Dockerfile → image → running container.',
      clear: true,
      s: {
        f: Tl('Dockerfile', 0, 1.2, { top: 1, c: 'slate', w: 2.4, d: 1.4, fs: 10.5 }),
        i: B('image\n2.0.0 · git-8be0d14', 4.0, 1.2, { c: 'violet', w: 3.2, d: 1.6, h: 0.9, fs: 9.5 }),
        c: Tl('container\n:8000', 9.0, 1.2, { top: 1, c: 'amber', w: 2.4, d: 1.4, fs: 10.5 }),
      },
      l: { a: L('f', 'i', { flow: 1 }), b: L('i', 'c', { flow: 1 }) },
    },
    {
      lv: 'i', t: 'Size matters for scaling', b: ['The full python base plus compilers: about 1.5 GB. A slim base: about 620 MB. Slim with a multi-stage build that leaves compilers behind: about 380 MB. An image with CUDA PyTorch: about 4.5 GB.', 'When autoscaling adds a machine during the sale, it must download the image first: 4 seconds or 45 seconds.'],
      n: 'Bars: image size in MB.',
      clear: true,
      s: mg(bars('s', [1507, 617, 377, 4467].map((v) => Math.log10(v) * 1.6 - 2.8), { x: 0, y: 0, dx: 2.0, c: 'blue', w: 1.2, d: 1.2, labels: ['full 1.5 GB', 'slim 0.6 GB', 'multi-stage 0.4 GB', 'CUDA 4.5 GB'] }), { s2: { c: 'green' }, s3: { c: 'coral' } }),
    },
    {
      lv: 'i', t: 'Multi-stage builds', b: ['Stage 1 has gcc and builds Python wheels; stage 2 starts from a clean slim image and copies only the built wheels, the app and the model. Compilers, caches and build files never reach production.', 'Smaller images pull faster and have fewer things for attackers to use.'],
      n: 'Only the results cross into the final image.',
      clear: true,
      s: {
        b: B('stage 1: build\ngcc + wheels', 0, 1.2, { c: 'slate', w: 3.0, d: 1.8, h: 1.0, fs: 10 }),
        r: B('stage 2: runtime\nwheels + app + model', 6.0, 1.2, { c: 'green', w: 3.4, d: 1.8, h: 0.7, fs: 10 }),
        x: Tl('left behind:\ngcc, caches', 0, 4.4, { top: 1, c: 'coral', w: 2.8, d: 1.4, fs: 10 }),
      },
      l: { a: L('b', 'r', { flow: 1, c: 'green' }), b: L('b', 'x', { dash: 1, c: 'coral' }) },
    },
    {
      lv: 'a', t: 'Security rules for images', b: ['Pin base tags; install from the lock file; clean apt caches; run as a non-root user; add a health check against <code>/ready</code>; keep secrets out (they arrive as environment variables or mounted secrets at runtime); store the model in a safe format, not pickle (P9.19).', 'The Colab code checks all eight rules automatically; CI runs the same checks plus an image scanner.'],
      n: 'Eight checks, all passing.',
      clear: true,
      s: mg(row('k', ['pinned\nbase', 'lock file', 'non-root', 'health\ncheck', 'no secrets', 'safe model\nformat'], { x: 0, y: 0, dx: 2.4, c: 'green', w: 2.0, d: 1.6, top: 1, fs: 9.5 }), {}),
    },
    {
      lv: 'a', t: 'Run it locally with compose', b: ['<code>compose.yaml</code> says: build this folder, tag it, map port 8000, read <code>.env</code>, limit to 1 CPU and 1 GB. <code>docker compose up</code> runs it exactly as the server will.', 'Docker Desktop, GitHub Codespaces or Play with Docker can run these files; Colab cannot.'],
      n: 'One command runs the whole service locally.',
      clear: true,
      s: {
        y: Tl('compose.yaml:\nbuild · ports ·\nenv_file · limits', 0, 1.0, { top: 1, c: 'slate', w: 3.2, d: 2.0, fs: 9.5 }),
        c: B('docker\ncompose up', 4.8, 1.2, { c: 'blue', w: 2.6, d: 1.6, h: 0.8, fs: 10 }),
        s: Tl('localhost:8000\n/ready → 200', 9.2, 1.2, { top: 1, c: 'green', w: 2.8, d: 1.6, fs: 10 }),
      },
      l: { a: L('y', 'c', { flow: 1 }), b: L('c', 's', { flow: 1 }) },
    },
  ],
  math: {
    blocks: [
      { h: 'Time before a new pod can serve', f: 'ready time ≈ image size ÷ download speed + container start + model load' },
      { h: 'Image size', f: 'size ≈ base + dependencies + model + leftovers (removed by multi-stage)' },
    ],
    example: {
      intro: 'Download speed 100 MB/s; container start 2 s; model load 3 s.',
      steps: ['1.5 GB image: 15 + 2 + 3 = <b>20 s</b> before a new pod helps.', '0.38 GB image: 3.8 + 2 + 3 ≈ <b>9 s</b>.', 'In a spike that doubles traffic in a minute, 11 seconds less means many fewer dropped requests (P9.08).'],
    },
  },
  code: {
    scratch: { why: 'A Dockerfile read line by line: what each instruction does and which ones create layers.', src: `# A Dockerfile is a list of steps; each step that changes files becomes a layer
DOCKERFILE = """FROM python:3.12-slim
WORKDIR /app
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt
COPY app/ ./app
CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000"]"""
for i, line in enumerate(DOCKERFILE.splitlines(), 1):
    instr = line.split()[0]
    kind = {"FROM": "starting image", "WORKDIR": "set folder", "COPY": "add files (layer)", "RUN": "run a command (layer)", "CMD": "what to start"}[instr]
    print(f"{i}. {instr:8} {kind:22} {line[len(instr) + 1:][:46]}")` },
    library: { why: 'Image sizes and download times for four ways to build the return-risk image (full base, slim, multi-stage, CUDA PyTorch), and why alpine is often a trap for ML.', src: `# Image size: the base image and what you install dominate. Multi-stage builds leave build tools behind.
BASES = {"python:3.12": 1020, "python:3.12-slim": 130, "python:3.12-alpine": 55}
PACKAGES = {"fastapi+uvicorn": 25, "scikit-learn+numpy+scipy": 210, "build tools (gcc)": 240, "torch (CPU)": 780, "torch (CUDA)": 4300}
MODEL_MB = 12


def image(base, pkgs, multistage=False):
    size = BASES[base] + sum(PACKAGES[p] for p in pkgs if not (multistage and p == "build tools (gcc)")) + MODEL_MB
    pull_s = size / 100                                   # ~100 MB/s from a nearby registry
    return size, pull_s


for name, base, pkgs, ms in [("full base, build tools", "python:3.12", ["fastapi+uvicorn", "scikit-learn+numpy+scipy", "build tools (gcc)"], False),
                             ("slim base", "python:3.12-slim", ["fastapi+uvicorn", "scikit-learn+numpy+scipy", "build tools (gcc)"], False),
                             ("slim + multi-stage", "python:3.12-slim", ["fastapi+uvicorn", "scikit-learn+numpy+scipy", "build tools (gcc)"], True),
                             ("LLM-style with CUDA torch", "python:3.12-slim", ["fastapi+uvicorn", "torch (CUDA)"], True)]:
    mb, s = image(base, pkgs, ms)
    print(f"{name:26} {mb:5} MB  pull ~{s:4.0f} s on a new node")
print("\\nDuring a traffic spike, new nodes pull the image before serving: smaller images scale faster.")
print("alpine looks smallest, but many ML wheels are built for glibc (slim), so alpine often means slow source builds.")` },
    prod: { colab: true, why: 'A multi-stage Dockerfile and a compose file for the return-risk service, eight automatic checks (pinned base, lock file, apt cleanup, non-root, readiness check, no secrets, safe model format), and the build, tag and run commands.', src: `import re, tempfile, os, yaml

# A multi-stage Dockerfile for the return-risk API, a compose file for local runs, and automatic checks
DOCKERFILE = """# ---- stage 1: build wheels with compilers available
FROM python:3.12-slim AS build
RUN apt-get update && apt-get install -y --no-install-recommends gcc && rm -rf /var/lib/apt/lists/*
COPY requirements.lock .
RUN pip wheel --no-cache-dir -r requirements.lock -w /wheels

# ---- stage 2: the small runtime image
FROM python:3.12-slim
WORKDIR /app
COPY --from=build /wheels /wheels
RUN pip install --no-cache-dir /wheels/* && rm -rf /wheels
COPY app/ ./app
COPY models/return_risk_v2.skops ./models/
ENV MODEL_PATH=/app/models/return_risk_v2.skops PYTHONUNBUFFERED=1
RUN useradd --create-home --uid 10001 appuser
USER appuser
EXPOSE 8000
HEALTHCHECK --interval=10s CMD python -c "import urllib.request; urllib.request.urlopen('http://localhost:8000/ready')"
CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000", "--workers", "2"]
"""
COMPOSE = {"services": {"return-risk": {"build": ".", "image": "shopsense/return-risk:2.0.0", "ports": ["8000:8000"],
                                         "environment": {"LOG_LEVEL": "INFO"}, "env_file": [".env"],
                                         "deploy": {"resources": {"limits": {"cpus": "1", "memory": "1g"}}}}}}
CHECKS = [
    ("multi-stage build", lambda d: len(re.findall(r"^FROM ", d, re.M)) >= 2),
    ("pinned base tags (no :latest)", lambda d: all(":" in f and not f.endswith(":latest") for f in re.findall(r"^FROM (\\S+)", d, re.M))),
    ("installs from a lock file", lambda d: "requirements.lock" in d),
    ("apt cache cleaned", lambda d: "rm -rf /var/lib/apt/lists" in d),
    ("non-root user", lambda d: re.search(r"^USER (?!root)\\w+", d, re.M)),
    ("readiness health check", lambda d: "/ready" in d),
    ("no secrets baked in", lambda d: not re.search(r"(KEY|TOKEN|PASSWORD)=", d)),
    ("model in a safe format (not pickle)", lambda d: ".pkl" not in d),
]
for name, ok in CHECKS:
    print(f"{'PASS' if ok(DOCKERFILE) else 'FAIL'}  {name}")
folder = tempfile.mkdtemp()
open(f"{folder}/Dockerfile", "w").write(DOCKERFILE)
open(f"{folder}/compose.yaml", "w").write(yaml.safe_dump(COMPOSE, sort_keys=False))
print("files:", sorted(os.listdir(folder)))
print("tag images with version and commit:  docker build -t shopsense/return-risk:2.0.0 -t shopsense/return-risk:git-8be0d14 .")
print("run locally:  docker compose up   (Docker Desktop, GitHub Codespaces or Play with Docker; Colab cannot run Docker)")` },
  },
  industry: {
    when: ['Every model service and batch job that runs outside a notebook.'],
    baseline: 'Multi-stage builds from a pinned slim base, dependencies from a lock file, non-root user, health check, no secrets, version and commit tags, images built only by CI, image scanning before release.',
    tools: ['Docker, BuildKit, Podman', 'Container registries', 'Image scanners (Trivy, Grype) and Dockerfile linters (hadolint)'],
    tradeoffs: ['Smaller images scale faster but may need more build effort.', 'GPU images are inevitably large; pre-pull them onto GPU nodes.'],
    failures: ['4 GB images pulled during a spike.', 'API keys baked into image layers.', 'Running as root with build tools left in the image.'],
    shopsense: 'ShopSense’s return-risk image is 370 MB, built by CI, scanned, tagged with version and commit, and runs as a non-root user.',
    interview: [
      ['How do you keep ML Docker images small?', 'Slim pinned base, multi-stage builds, install only runtime dependencies from a lock file, clean caches, and keep data out of the image.'],
      ['Why should containers not run as root?', 'If the app is compromised, a non-root user limits what the attacker can do inside and outside the container.'],
    ],
  },
  quiz: [
    { q: 'Which instruction sets the starting image?', opts: ['RUN', 'FROM', 'CMD', 'COPY'], a: 1, why: 'The base.' },
    { q: 'A multi-stage build mainly…', opts: ['Adds GPUs', 'Leaves build tools out of the final image', 'Speeds Python', 'Adds secrets'], a: 1, why: 'Smaller, safer images.' },
    { q: 'Why tag images with the Git commit?', opts: ['Decoration', 'To know exactly which code is running', 'Docker requires it', 'To save space'], a: 1, why: 'Traceability.' },
    { q: 'Where should the API key come from?', opts: ['ENV in the Dockerfile', 'Runtime environment or mounted secret', 'The image name', 'The model file'], a: 1, why: 'Never baked in.' },
    { q: 'A larger image mostly hurts…', opts: ['Accuracy', 'How fast new pods start during a spike', 'Logging', 'Validation'], a: 1, why: 'Download time.' },
  ],
  exercise: {
    task: ['Write <code>dockerfile_problems(text)</code>: return a list containing <code>"unpinned base"</code> if any <code>FROM</code> image has no tag or uses <code>:latest</code>, and <code>"runs as root"</code> if there is no <code>USER</code> line naming a user other than root.'],
    starter: `import re


def dockerfile_problems(text):
    pass


print(dockerfile_problems("FROM python:latest\\nCMD python app.py"))`,
    check: `assert dockerfile_problems("FROM python:latest\\nCMD python app.py") == ["unpinned base", "runs as root"]
assert dockerfile_problems("FROM python:3.12-slim\\nUSER appuser\\nCMD x") == []
assert dockerfile_problems("FROM python\\nUSER root") == ["unpinned base", "runs as root"]
assert dockerfile_problems("FROM a:1 AS b\\nFROM python:3.12-slim\\nUSER app") == []`,
    solution: `import re


def dockerfile_problems(text):
    problems = []
    froms = re.findall(r"^FROM (\\S+)", text, re.M)
    if any(f.endswith(":latest") or ":" not in f for f in froms):
        problems.append("unpinned base")
    if not re.search(r"^USER (?!root)\\S+", text, re.M):
        problems.append("runs as root")
    return problems


print(dockerfile_problems("FROM python:latest\\nCMD python app.py"))`,
    hint: '<code>re.findall(r"^FROM (\\S+)", text, re.M)</code> finds base images; check for a USER line that is not root.',
  },
};

// ===================================================================== P9.08
const l08 = {
  id: 'p9-08', title: 'Running at scale: Kubernetes, cloud and autoscaling', time: '45 minutes',
  sub: 'One container on one machine is not enough for the Diwali sale. Kubernetes runs many copies of a container across many machines, replaces crashed ones, gives them one stable address, rolls out new versions without downtime, and adds or removes copies as traffic changes. This lesson explains the few Kubernetes objects an ML engineer needs, simulates autoscaling through a sale evening, and writes real manifests. This is also where the Phase 8 agent service would be deployed.',
  plain: 'A restaurant group’s operations manager does not cook. They say “keep five identical stations open at Anna Nagar”, and if a station breaks, another opens; when a queue forms at the door, more stations open; at closing, extra stations shut. Kubernetes is that operations manager for containers.',
  terms: [
    ['Cluster, node', 'A group of machines (nodes) managed together by Kubernetes.'],
    ['Pod', 'The smallest unit Kubernetes runs: one (or a few) containers.'],
    ['Deployment', 'Declares the image and how many pods; replaces failed pods and rolls out new versions.'],
    ['Service', 'One stable address and load balancer in front of a set of pods.'],
    ['HorizontalPodAutoscaler (HPA)', 'Changes the number of pods based on CPU, memory or custom metrics.'],
    ['Manifest', 'A YAML file declaring the desired state; applied with <code>kubectl apply</code>.'],
    ['Managed Kubernetes', 'Clusters run by a cloud provider (EKS, AKS, GKE and others).'],
  ],
  learn: ['Explain pods, deployments and services, and how Kubernetes keeps desired state', 'Simulate autoscaling through a traffic spike and see why start-up time and minimum pods matter', 'Write and check Deployment, Service and autoscaler manifests for the return-risk service'],
  legend: [[DATA, 'pod'], [MODEL, 'controller'], [SIGNAL, 'traffic'], [GOOD, 'healthy capacity'], [BAD, 'dropped or failed']],
  steps: [
    {
      lv: 'f', t: 'Many identical stations behind one door', b: ['Three pods run the same <code>return-risk:2.0.0</code> image on different nodes. A <b>Service</b> gives them one address (<code>return-risk:80</code>) and spreads requests across them.', 'The checkout page never needs to know how many pods there are.'],
      n: 'One address, three identical pods.',
      s: {
        s: B('Service\nreturn-risk:80', 0, 2.4, { c: 'violet', w: 3.0, d: 1.6, h: 0.8, fs: 10 }),
        p0: Tl('pod\nnode 1', 6.0, 0, { top: 1, c: 'blue', w: 2.2, d: 1.4, fs: 10 }),
        p1: Tl('pod\nnode 2', 6.0, 2.4, { top: 1, c: 'blue', w: 2.2, d: 1.4, fs: 10 }),
        p2: Tl('pod\nnode 3', 6.0, 4.8, { top: 1, c: 'blue', w: 2.2, d: 1.4, fs: 10 }),
      },
      l: { a: L('s', 'p0', { flow: 1 }), b: L('s', 'p1', { flow: 1 }), c: L('s', 'p2', { flow: 1 }) },
    },
    {
      lv: 'f', t: 'You declare, Kubernetes keeps it true', b: ['You write “3 replicas of return-risk:2.0.0”. When pod-b crashes, a controller notices the difference and starts pod-d. Change replicas to 5 and two more appear; change to 2 and extras stop.', 'This loop (compare desired with actual, fix the difference) is the heart of Kubernetes.'],
      n: 'The controller replaces the crashed pod.',
      clear: true,
      s: mg(row('k', ['desired:\n3 pods', 'actual:\n2 pods', 'controller:\nstart pod-d', 'actual:\n3 pods'], { x: 0, y: 0, dx: 3.2, c: 'violet', w: 2.8, d: 1.6, top: 1, fs: 10 }), { k1: { c: 'coral' }, k3: { c: 'green' } }, {}),
      l: { a: L('k0', 'k1', { flow: 1 }), b: L('k1', 'k2', { flow: 1 }), c: L('k2', 'k3', { flow: 1 }) },
    },
    {
      lv: 'i', t: 'Probes and resources', b: ['Each container declares <b>requests</b> (500m CPU, 512 MiB guaranteed) and <b>limits</b>, so Kubernetes can place pods sensibly. The readiness probe calls <code>/ready</code> and the liveness probe <code>/health</code> (P9.06).', 'Rolling updates with <code>maxUnavailable: 0</code> start a new pod and wait until it is ready before stopping an old one: no downtime.'],
      n: 'What each container tells Kubernetes.',
      clear: true,
      s: mg(row('r', ['requests:\n0.5 CPU, 512Mi', 'limits:\n1 CPU, 1Gi', 'readiness:\n/ready', 'liveness:\n/health'], { x: 0, y: 0, dx: 3.2, c: 'blue', w: 2.8, d: 1.6, top: 1, fs: 9.5 }), { r2: { c: 'green' }, r3: { c: 'green' } }, {}),
    },
    {
      lv: 'i', t: 'Autoscaling follows the load', b: ['The HPA rule: desired pods = ceil(current pods × current CPU ÷ target CPU). With 4 pods at 90% CPU and a 60% target, it asks for 6. When traffic falls, pods are removed, down to the minimum.', 'You can also scale on queue length or requests per second, often better for ML services.'],
      n: '4 pods at 90% → 6 pods.',
      clear: true,
      s: {
        a: Tl('4 pods\nCPU 90%', 0, 1.0, { top: 1, c: 'coral', w: 2.6, d: 1.6, fs: 10.5 }),
        h: B('HPA\ntarget 60%', 4.2, 1.0, { c: 'violet', w: 2.4, d: 1.6, h: 0.8, fs: 10 }),
        b: Tl('6 pods\nCPU ~60%', 8.4, 1.0, { top: 1, c: 'green', w: 2.6, d: 1.6, fs: 10.5 }),
        f: T('ceil(4 × 0.9 / 0.6) = 6', 4.4, 3.6, { z: 0.1, fs: 11, b: 1 }),
      },
      l: { a: L('a', 'h', { flow: 1 }), b: L('h', 'b', { flow: 1 }) },
    },
    {
      lv: 'a', t: 'Autoscaling is always a little late', b: ['On sale evening traffic jumps from 60 to 640 requests a second in minutes. With 2 minimum pods and a slow-starting image, new pods arrive after the wave: <b>22%</b> of requests are dropped. With a small image and 4 minimum pods: <b>3%</b>.', 'For a known spike, scale up before 8 pm. Autoscaling handles surprises; planning handles the sale (P9.16).'],
      n: 'Bars: requests dropped in the simulated sale evening.',
      clear: true,
      s: mg(bars('d', [22, 3].map((v) => v / 6 + 0.3), { x: 0, y: 0, dx: 2.6, c: 'coral', w: 1.5, d: 1.5, labels: ['slow start, min 2: 22%', 'pre-warmed, min 4: 3%'] }), { d1: { c: 'green' } }),
    },
    {
      lv: 'a', t: 'Manifests, clusters and where to run them', b: ['A Deployment, a Service and an HPA in one YAML file, checked in CI and applied with <code>kubectl apply -f</code>. Secrets come from a Kubernetes Secret, never the manifest.', 'Learn locally with kind or minikube; run production on managed Kubernetes or a managed container platform. GPU pods need GPU node pools and big images pre-pulled (P9.10).'],
      n: 'Three objects describe the whole service.',
      clear: true,
      s: mg(row('m', ['Deployment:\nimage, 3 pods,\nprobes', 'Service:\nstable address', 'HPA:\n3–20 pods,\nCPU 60%'], { x: 0, y: 0, dx: 3.8, c: 'blue', w: 3.2, d: 1.8, top: 1, fs: 9.5 }), { m2: { c: 'violet' } }, {
        k: T('kubectl apply -f return-risk.yaml', 1.0, 3.8, { z: 0.1, fs: 11, b: 1, c: 'green' }),
      }),
    },
  ],
  math: {
    blocks: [
      { h: 'Autoscaler rule', f: 'desired = ceil(current × current metric ÷ target metric), kept between min and max' },
      { h: 'Pods needed for a load', f: 'pods ≥ requests per second ÷ requests one pod handles at the target utilisation' },
    ],
    example: {
      intro: 'One pod handles 40 requests a second at 100% CPU; the target is 60% CPU. The sale peak is 640 requests a second.',
      steps: ['At 60% each pod handles 24 requests a second: 640 ÷ 24 ≈ <b>27 pods</b>.', 'With max 20 pods, the cluster saturates at 480 requests a second: raise the max, or make each pod faster.', 'Scaling up to about 27 pods before 8 pm avoids depending on the autoscaler’s delay.'],
    },
  },
  code: {
    scratch: { why: 'Kubernetes’ reconcile loop in plain Python: desired replicas, a crashed pod replaced, then scaling up and down when the desired number changes.', src: `# Kubernetes keeps reality equal to what you declared: "3 copies of return-risk:2 must be running"
desired = {"image": "return-risk:2", "replicas": 3}
pods = ["pod-a", "pod-b", "pod-c"]
counter = iter("defghij")


def reconcile():
    while len(pods) < desired["replicas"]:
        new = f"pod-{next(counter)}"; pods.append(new); print(f"   controller: started {new}")
    while len(pods) > desired["replicas"]:
        print(f"   controller: stopped {pods.pop()}")


print("running:", pods)
pods.remove("pod-b"); print("pod-b crashed ->", pods)
reconcile(); print("running:", pods)
desired["replicas"] = 5; print("you change replicas to 5"); reconcile()
desired["replicas"] = 2; print("you change replicas to 2"); reconcile(); print("running:", pods)` },
    library: { why: 'A sale-evening autoscaling simulation with the HPA formula: slow-starting pods and a low minimum drop 22% of requests; small images and a higher minimum drop 3%.', src: `import math

# Horizontal Pod Autoscaler rule: desired = ceil(current_pods x current_metric / target_metric)
def hpa(current, cpu_now, target=0.6, lo=2, hi=20):
    return max(lo, min(hi, math.ceil(current * cpu_now / target)))


PER_POD = 40                                    # requests per second one pod handles at 100% CPU
traffic = [60, 80, 120, 300, 520, 640, 600, 380, 150, 90]       # sale evening, every 2 minutes
STARTUP_STEPS = 1                               # a new pod needs one step (2 min) to pull the image and load the model

for label, startup, minimum in [("slow start, minimum 2 pods (big image, model loaded per pod)", STARTUP_STEPS, 2), ("pre-warmed: small image, minimum 4 pods", 0, 4)]:
    pods, pending, dropped, log = minimum, [], 0, []
    for rps in traffic:
        ready = pods
        capacity = ready * PER_POD
        dropped += max(0, rps - capacity)
        cpu = min(1.5, rps / max(capacity, 1))
        want = hpa(pods + len(pending), cpu, lo=minimum)
        pods += sum(1 for p in pending if p <= 0); pending = [p - 1 for p in pending if p > 0]
        if want > pods + len(pending):
            new = want - pods - len(pending)
            pending += [startup] * new if startup else []
            pods += 0 if startup else new
        elif want < pods:
            pods = want
        log.append(pods)
    print(f"{label}\\n   pods every 2 min: {log}\\n   share of requests dropped: {dropped / sum(traffic):.0%}")
print("\\nAutoscaling reacts after the load arrives. For a known spike (a sale at 8 pm), scale up before it starts.")` },
    prod: { colab: true, why: 'Real Kubernetes manifests generated with PyYAML (Deployment with probes, resources and zero-downtime rollout, Service, autoscaler), checked against eight rules, with the kubectl commands to apply and scale them.', src: `import yaml

# Kubernetes manifests for the return-risk API: a Deployment (pods), a Service (one stable address) and an autoscaler
APP, IMAGE = "return-risk", "registry.shopsense.example/return-risk:2.0.0"
deployment = {
    "apiVersion": "apps/v1", "kind": "Deployment", "metadata": {"name": APP},
    "spec": {"replicas": 3, "selector": {"matchLabels": {"app": APP}},
             "strategy": {"rollingUpdate": {"maxUnavailable": 0, "maxSurge": 1}},
             "template": {"metadata": {"labels": {"app": APP}}, "spec": {"containers": [{
                 "name": APP, "image": IMAGE, "ports": [{"containerPort": 8000}],
                 "resources": {"requests": {"cpu": "500m", "memory": "512Mi"}, "limits": {"cpu": "1", "memory": "1Gi"}},
                 "readinessProbe": {"httpGet": {"path": "/ready", "port": 8000}, "periodSeconds": 5},
                 "livenessProbe": {"httpGet": {"path": "/health", "port": 8000}, "periodSeconds": 10},
                 "envFrom": [{"secretRef": {"name": "return-risk-secrets"}}]}]}}}}
service = {"apiVersion": "v1", "kind": "Service", "metadata": {"name": APP},
           "spec": {"selector": {"app": APP}, "ports": [{"port": 80, "targetPort": 8000}]}}
hpa = {"apiVersion": "autoscaling/v2", "kind": "HorizontalPodAutoscaler", "metadata": {"name": APP},
       "spec": {"scaleTargetRef": {"apiVersion": "apps/v1", "kind": "Deployment", "name": APP}, "minReplicas": 3, "maxReplicas": 20,
                "metrics": [{"type": "Resource", "resource": {"name": "cpu", "target": {"type": "Utilization", "averageUtilization": 60}}}]}}
manifest = yaml.safe_dump_all([deployment, service, hpa], sort_keys=False)
print(manifest[:600] + "...\\n")


def check(docs):
    d = docs[0]["spec"]; c = d["template"]["spec"]["containers"][0]
    return {"at least 2 replicas": d["replicas"] >= 2, "image pinned (not :latest)": not c["image"].endswith(":latest"),
            "cpu and memory requests set": "requests" in c.get("resources", {}), "readiness probe": "readinessProbe" in c,
            "liveness probe": "livenessProbe" in c, "secrets from a Secret, not the manifest": "envFrom" in c,
            "zero-downtime rollout": d["strategy"]["rollingUpdate"]["maxUnavailable"] == 0,
            "autoscaler min >= 2": docs[2]["spec"]["minReplicas"] >= 2}


for k, ok in check(list(yaml.safe_load_all(manifest))).items():
    print(f"{'PASS' if ok else 'FAIL'}  {k}")
print("\\napply on a cluster (kind or minikube on a laptop, or a managed cluster):  kubectl apply -f return-risk.yaml")
print("watch it:  kubectl get pods -w     scale for the sale:  kubectl scale deployment return-risk --replicas=10")` },
  },
  industry: {
    when: ['Services that need several replicas, zero-downtime releases or autoscaling; teams running many services.'],
    baseline: 'Deployments with at least 2 replicas, requests and limits, readiness and liveness probes, zero-downtime rolling updates, Services, an HPA with a sensible minimum, Secrets for credentials, manifests in Git and applied by CI.',
    tools: ['Managed Kubernetes (EKS, AKS, GKE and others)', 'kind and minikube for learning', 'Helm and Kustomize for templating', 'KEDA for queue-based autoscaling'],
    tradeoffs: ['Kubernetes is powerful but complex; a managed container platform may be enough for a few services.', 'Higher minimum pods cost more but absorb spikes.'],
    failures: ['No resource requests, so pods are packed onto overloaded nodes.', 'Readiness probes missing, so traffic reaches pods still loading the model.', 'Relying on autoscaling for a known, sudden spike.'],
    shopsense: 'ShopSense runs model services on a managed Kubernetes cluster in Mumbai; for Diwali it scales return-risk to 30 pods at 7:30 pm and lets the HPA handle anything beyond.',
    interview: [
      ['Explain pods, deployments and services.', 'A pod runs containers; a deployment keeps a desired number of identical pods and rolls out new versions; a service gives the pods a stable address and load balancing.'],
      ['Why can autoscaling fail during a sudden spike?', 'It reacts after load rises, and new pods need time to schedule, pull the image and load the model; pre-scale for known spikes and keep images small.'],
    ],
  },
  quiz: [
    { q: 'The smallest unit Kubernetes runs is a…', opts: ['Node', 'Pod', 'Cluster', 'Service'], a: 1, why: 'One or more containers.' },
    { q: 'A pod crashes. Who replaces it?', opts: ['You, by hand', 'The Deployment’s controller', 'The Service', 'Docker Hub'], a: 1, why: 'Desired state.' },
    { q: '4 pods at 90% CPU, target 60%. Desired pods?', opts: ['4', '5', '6', '9'], a: 2, why: 'ceil(4 × 0.9 / 0.6).' },
    { q: 'What gives pods one stable address?', opts: ['A Deployment', 'A Service', 'An HPA', 'A Secret'], a: 1, why: 'Load balancing across pods.' },
    { q: 'Best plan for a known 8 pm sale spike?', opts: ['Rely on autoscaling only', 'Scale up before 8 pm, autoscale beyond', 'Turn off probes', 'Use :latest'], a: 1, why: 'Autoscaling is late.' },
  ],
  exercise: {
    task: ['Write <code>desired_replicas(current, metric, target, lo=2, hi=20)</code> using the autoscaler rule: <code>ceil(current × metric ÷ target)</code>, kept between <code>lo</code> and <code>hi</code>.'],
    starter: `import math


def desired_replicas(current, metric, target, lo=2, hi=20):
    pass


print(desired_replicas(4, 0.9, 0.6), desired_replicas(4, 0.2, 0.6))`,
    check: `assert desired_replicas(4, 0.9, 0.6) == 6
assert desired_replicas(4, 0.2, 0.6) == 2
assert desired_replicas(15, 1.0, 0.5) == 20
assert desired_replicas(3, 0.6, 0.6) == 3`,
    solution: `import math


def desired_replicas(current, metric, target, lo=2, hi=20):
    return max(lo, min(hi, math.ceil(current * metric / target)))


print(desired_replicas(4, 0.9, 0.6), desired_replicas(4, 0.2, 0.6))`,
    hint: '<code>max(lo, min(hi, math.ceil(...)))</code>.',
  },
};

export default [l04, l05, l06, l07, l08];
