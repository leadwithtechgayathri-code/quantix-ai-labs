import { B, Tl, T, L, Cy, row, bars, mg } from '../kit.js';
import { DATA9 } from './p9shared.js';

const DATA = '#c4cdfb', GOOD = '#c1e4b1', BAD = '#ffc4b1', SIGNAL = '#fddf98', MODEL = '#d9cafb';

// ===================================================================== P9.01
const l01 = {
  id: 'p9-01', title: 'From notebook to product: the MLOps lifecycle', time: '35 minutes',
  sub: 'A model that scores well in a notebook is the start, not the end. In production it must be retrained, versioned, deployed, watched and fixed, again and again, because the world it predicts keeps changing. This lesson draws that loop (the MLOps lifecycle), shows a model quietly decaying when nobody runs the loop, and builds the smallest complete lifecycle for ShopSense’s return-risk model.',
  plain: 'A great home recipe is not a restaurant. A restaurant writes the recipe down so every cook makes it the same way, keeps the pantry labelled, tastes before serving, watches what diners leave on their plates, and changes the menu when tastes change. MLOps is running the restaurant, not just cooking one good dish. This kitchen picture runs through all of Phase 9.',
  terms: [
    ['MLOps', 'Practices and tools for building, deploying and running ML models reliably over time.'],
    ['LLMOps', 'The same for LLM applications: prompts, evaluations, traces, cost and model versions.'],
    ['Lifecycle', 'Data → train → evaluate → register → deploy → monitor → (back to data).'],
    ['Model decay', 'A model getting worse because the world changes after training.'],
    ['Return-risk model', 'This phase’s running model: predicts whether a ShopSense order will be returned.'],
    ['Before you start', 'Bridge O (terminal, Git, servers, config, containers), P5.15 serving with FastAPI, P8.11–P8.13 capacity, traces and evaluation.'],
  ],
  learn: ['Draw the MLOps lifecycle and explain why it is a loop', 'See a frozen model fall behind a model that is retrained', 'Build the smallest complete lifecycle: train, gate, save with metadata, serve and monitor'],
  legend: [[DATA, 'data'], [MODEL, 'model'], [SIGNAL, 'stage'], [GOOD, 'healthy'], [BAD, 'decay']],
  steps: [
    {
      lv: 'f', t: 'Most notebook models never ship', b: ['Meena’s notebook predicts which orders will be returned with a good score. But nobody can rerun it, nobody knows which data it used, and there is no service for the checkout page to call.', 'Getting from that notebook to a dependable service is what this phase is about.'],
      n: 'A good score in a notebook is step one of many.',
      s: {
        n: Tl('notebook:\nAUC 0.74', 0, 1.2, { top: 1, c: 'violet', w: 2.8, d: 1.6, fs: 10.5 }),
        g: Tl('?  rerun · data ·\nservice · monitoring', 4.4, 1.2, { top: 1, c: 'coral', w: 3.6, d: 1.8, fs: 10 }),
        p: B('checkout\npage', 9.4, 1.2, { c: 'blue', w: 2.4, d: 1.6, h: 0.9, fs: 10 }),
      },
      l: { a: L('n', 'g', { dash: 1, c: 'coral' }), b: L('g', 'p', { dash: 1, c: 'coral' }) },
    },
    {
      lv: 'f', t: 'The lifecycle is a loop', b: ['Collect data → train → evaluate → register → deploy → monitor. Monitoring finds that the world has changed, which means new data and another turn of the loop.', 'Each stage gets its own lessons in this phase.'],
      n: 'Six stages, joined in a circle.',
      clear: true,
      s: {
        a: Tl('collect\ndata', 3.6, -1.0, { top: 1, c: 'blue', w: 2.2, d: 1.4, fs: 10 }),
        b: Tl('train', 7.4, 0.4, { top: 1, c: 'violet', w: 2.2, d: 1.2, fs: 10.5 }),
        c: Tl('evaluate', 7.4, 3.0, { top: 1, c: 'violet', w: 2.2, d: 1.2, fs: 10.5 }),
        d: Tl('register', 3.6, 4.6, { top: 1, c: 'violet', w: 2.2, d: 1.2, fs: 10.5 }),
        e: Tl('deploy', -0.2, 3.0, { top: 1, c: 'green', w: 2.2, d: 1.2, fs: 10.5 }),
        f: Tl('monitor', -0.2, 0.4, { top: 1, c: 'amber', w: 2.2, d: 1.2, fs: 10.5 }),
      },
      l: { a: L('a', 'b', { flow: 1 }), b: L('b', 'c', { flow: 1 }), c: L('c', 'd', { flow: 1 }), d: L('d', 'e', { flow: 1 }), e: L('e', 'f', { flow: 1 }), f: L('f', 'a', { flow: 1 }) },
    },
    {
      lv: 'i', t: 'Models decay quietly', b: ['ShopSense trained the model on October orders. Over 12 weeks, couriers get slower and sale shoppers keep deep-discount items. The frozen model’s AUC stays around 0.75 while a model retrained on recent orders reaches 0.83.', 'Nothing crashes. The model just keeps falling behind, and only monitoring notices.'],
      n: 'Bars: AUC at week 12, frozen vs retrained.',
      clear: true,
      s: mg(bars('b', [0.754, 0.828].map((v) => (v - 0.6) * 12), { x: 0, y: 0, dx: 2.4, c: 'coral', w: 1.4, d: 1.4, labels: ['frozen 0.75', 'retrained 0.83'] }), { b1: { c: 'green' } }),
    },
    {
      lv: 'i', t: 'The smallest complete lifecycle', b: ['Even a small team can run every stage: train with a fixed data snapshot, check the score against a gate (AUC ≥ 0.70), save the model with metadata (version, score, data fingerprint, features), serve it, and log every prediction.', 'The Colab code does all of it in about 40 lines; later lessons replace each piece with a proper tool.'],
      n: 'Each stage, in its simplest form.',
      clear: true,
      s: mg(row('s', ['train', 'gate\nAUC ≥ 0.70', 'save +\nmetadata', 'serve', 'log'], { x: 0, y: 0, dx: 3.2, c: 'blue', w: 2.4, d: 1.6, top: 1, fs: 10 }), { s1: { c: 'violet' }, s4: { c: 'amber' } }, {}),
      l: { a: L('s0', 's1', { flow: 1 }), b: L('s1', 's2', { flow: 1 }), c: L('s2', 's3', { flow: 1 }), d: L('s3', 's4', { flow: 1 }) },
    },
    {
      lv: 'a', t: 'How mature is the team?', b: ['Level 0: manual notebooks, models emailed around. Level 1: automated training pipelines and a registry. Level 2: CI/CD for models and pipelines, automatic monitoring and retraining triggers.', 'Most teams do not need level 2 everywhere; aim for the level that matches how often the model must change and how costly mistakes are.'],
      n: 'Three levels of MLOps maturity.',
      clear: true,
      s: mg(row('m', ['level 0:\nmanual', 'level 1:\npipelines +\nregistry', 'level 2:\nCI/CD +\nauto retrain'], { x: 0, y: 0, dx: 3.6, c: 'slate', w: 3.0, d: 1.8, top: 1, fs: 10 }), { m1: { c: 'blue' }, m2: { c: 'green' } }, {}),
    },
    {
      lv: 'a', t: 'The hidden part of ML systems', b: ['In a real ML system, the model code is a small box surrounded by much bigger ones: data collection and checks, feature code, configuration, serving, monitoring, and the glue between them.', 'Most failures happen in those surrounding boxes. That is why Phase 9 spends almost no time on algorithms.'],
      n: 'The model is the small box in the middle.',
      clear: true,
      s: {
        m: B('model\ncode', 4.0, 2.2, { c: 'violet', w: 1.8, d: 1.4, h: 0.6, fs: 10 }),
        a: Tl('data collection\nand checks', 0, 0, { top: 1, c: 'blue', w: 3.0, d: 1.4, fs: 9.5 }),
        b: Tl('features and\nconfig', 7.4, 0, { top: 1, c: 'blue', w: 3.0, d: 1.4, fs: 9.5 }),
        c: Tl('serving and\nscaling', 0, 4.6, { top: 1, c: 'blue', w: 3.0, d: 1.4, fs: 9.5 }),
        d: Tl('monitoring and\nretraining', 7.4, 4.6, { top: 1, c: 'blue', w: 3.0, d: 1.4, fs: 9.5 }),
      },
    },
  ],
  math: {
    blocks: [
      { h: 'Value lost to decay', f: 'loss ≈ Σ over weeks (quality gap × predictions × value per correct prediction)' },
      { h: 'Retraining pays off when', f: 'gain from fresher model > cost of retraining + cost of deployment risk' },
    ],
    example: {
      intro: 'The return-risk model flags risky orders so ShopSense can show a size guide first. Each caught return saves about ₹180; 20,000 orders a week.',
      steps: ['A frozen model catches 6 percentage points fewer returns by week 12 than a retrained one: about 20,000 × 0.35 × 0.06 ≈ 420 missed returns a week.', '420 × ₹180 ≈ <b>₹75,000 a week</b>.', 'A monthly retrain that costs a few hours of compute and review pays for itself many times over.'],
    },
  },
  code: {
    scratch: { why: 'The lifecycle stages as a loop, and a model left alone in production slowly losing accuracy.', src: `# The MLOps lifecycle as a loop: a model is never "done"
STAGES = ["collect data", "train", "evaluate", "register", "deploy", "monitor"]
for i, s in enumerate(STAGES):
    nxt = STAGES[(i + 1) % len(STAGES)]
    print(f"{s:13} -> {nxt}" + ("   (monitoring finds drift -> new data -> retrain)" if s == "monitor" else ""))

# A notebook model left alone in production slowly gets worse as the world changes
acc = 0.82
for week in range(0, 13, 3):
    print(f"week {week:2}: accuracy {acc - 0.012 * week:.2f}")` },
    library: { why: 'The return-risk model over 12 weeks of shifting orders: a frozen model vs one retrained every 4 weeks on the latest labelled orders.', src: `${DATA9}
import numpy as np
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import roc_auc_score

# Train once on October orders, then watch 12 weeks in which the world shifts: slower couriers, deeper sale discounts
X0, y0, _ = make_orders(3000, seed=0)
frozen = LogisticRegression(max_iter=2000).fit(X0, y0)
live, last = frozen, (X0, y0)

print("week  AUC frozen model  AUC with lifecycle (retrain on last week's labelled orders every 4 weeks)")
for week in range(0, 13, 2):
    Xw, yw, _ = make_orders(2000, seed=100 + week, footwear_share=0.15 + 0.02 * week, shift=week / 12)
    a_frozen = roc_auc_score(yw, frozen.predict_proba(Xw)[:, 1])
    a_live = roc_auc_score(yw, live.predict_proba(Xw)[:, 1])
    note = ""
    if week > 0 and week % 4 == 0:
        live = LogisticRegression(max_iter=2000).fit(*last); note = "  <- retrained"
    last = (Xw, yw)
    print(f"{week:4}  {a_frozen:16.3f}  {a_live:16.3f}{note}")
print("\\nThe frozen model never breaks loudly; it just falls further behind what a fresh model could do.")` },
    prod: { colab: true, why: 'The smallest complete lifecycle: a data fingerprint, training, an evaluation gate, the model saved with metadata, a serving function and a prediction log summarised for monitoring.', src: `${DATA9}
import json, time, tempfile, os, hashlib
import joblib, numpy as np
from sklearn.ensemble import GradientBoostingClassifier
from sklearn.metrics import roc_auc_score

# The smallest complete lifecycle: data -> train -> evaluate -> save with metadata -> serve -> monitor
root = tempfile.mkdtemp()
X, y, _ = make_orders(4000, seed=0)
data_hash = hashlib.sha256(X.tobytes() + y.tobytes()).hexdigest()[:12]
Xtr, Xte, ytr, yte = X[:3000], X[3000:], y[:3000], y[3000:]

model = GradientBoostingClassifier(random_state=0).fit(Xtr, ytr)
auc = roc_auc_score(yte, model.predict_proba(Xte)[:, 1])
GATE = 0.70
print(f"evaluate: AUC {auc:.3f} (gate {GATE}) -> {'pass' if auc >= GATE else 'fail'}")

joblib.dump(model, f"{root}/model.pkl")
meta = {"model": "return-risk", "version": 1, "auc": round(auc, 3), "data_hash": data_hash, "features": FEATURES,
        "trained_at": "2026-12-01"}
json.dump(meta, open(f"{root}/model.json", "w"), indent=1)
print("saved:", sorted(os.listdir(root)), "| metadata:", {k: meta[k] for k in ("version", "auc", "data_hash")})

served = joblib.load(f"{root}/model.pkl")
log = []


def predict(order):
    t = time.perf_counter()
    p = float(served.predict_proba(np.array([order]))[0, 1])
    log.append({"risk": round(p, 3), "ms": (time.perf_counter() - t) * 1000})
    return p


for row in Xte[:200]:
    predict(row)
risks = [l["risk"] for l in log]
print(f"monitor: {len(log)} predictions, mean risk {np.mean(risks):.2f}, share flagged (>0.5) {np.mean(np.array(risks) > 0.5):.0%}")` },
  },
  industry: {
    when: ['Any model that will be used for more than a one-off analysis.'],
    baseline: 'Version code, data and models; automate training; gate releases on evaluation; deploy as a service; monitor quality and inputs; retrain on a schedule or trigger.',
    tools: ['MLflow, DVC, feature stores (P9.03–P9.05)', 'Docker, Kubernetes, CI/CD (P9.07–P9.12)', 'Monitoring and drift tools (P9.13–P9.14)'],
    tradeoffs: ['More automation costs setup time but saves effort and mistakes later.', 'Frequent retraining keeps models fresh but adds release risk.'],
    failures: ['Notebook models nobody can rerun.', 'No monitoring: decay noticed months later through business numbers.', 'A different preprocessing in training and in serving.'],
    shopsense: 'ShopSense’s return-risk model moved from Meena’s notebook to a monitored service with monthly retraining; caught returns rose 9% in the first quarter.',
    interview: [
      ['What is MLOps?', 'The practices that make ML models reproducible, deployable, observable and maintainable over time: versioning, pipelines, CI/CD, monitoring and retraining.'],
      ['Why do models degrade in production?', 'The data and the relationships they learned change after training (drift), and serving can differ from training.'],
    ],
  },
  quiz: [
    { q: 'Why is the MLOps lifecycle a loop?', opts: ['Tools require it', 'Monitoring finds change, which leads to new data and retraining', 'To use more GPUs', 'It is not'], a: 1, why: 'The world keeps changing.' },
    { q: 'A frozen model in a changing world usually…', opts: ['Crashes loudly', 'Quietly falls behind', 'Improves', 'Stays perfect'], a: 1, why: 'Decay is silent.' },
    { q: 'Which belongs in a saved model’s metadata?', opts: ['The developer’s lunch', 'Version, score, data fingerprint, features', 'Only the file name', 'Nothing'], a: 1, why: 'So you know what it is.' },
    { q: 'MLOps maturity level 2 adds…', opts: ['Manual notebooks', 'CI/CD and automatic retraining triggers', 'Emailing models', 'Nothing'], a: 1, why: 'Automation end to end.' },
    { q: 'In a real ML system the model code is…', opts: ['Most of the work', 'A small part next to data, serving and monitoring', 'Optional', 'All of it'], a: 1, why: 'The hidden part is large.' },
  ],
  exercise: {
    task: ['Write <code>needs_retrain(weekly_auc, threshold=0.70, weeks=2)</code>: return <code>True</code> if the AUC is below the threshold for <code>weeks</code> weeks in a row at any point; otherwise <code>False</code>.'],
    starter: `def needs_retrain(weekly_auc, threshold=0.70, weeks=2):
    pass


print(needs_retrain([0.78, 0.71, 0.69, 0.68]), needs_retrain([0.78, 0.69, 0.72, 0.69]))`,
    check: `assert needs_retrain([0.78, 0.71, 0.69, 0.68]) is True
assert needs_retrain([0.78, 0.69, 0.72, 0.69]) is False
assert needs_retrain([0.6], weeks=1) is True
assert needs_retrain([]) is False`,
    solution: `def needs_retrain(weekly_auc, threshold=0.70, weeks=2):
    below = 0
    for a in weekly_auc:
        below = below + 1 if a < threshold else 0
        if below >= weeks:
            return True
    return False


print(needs_retrain([0.78, 0.71, 0.69, 0.68]), needs_retrain([0.78, 0.69, 0.72, 0.69]))`,
    hint: 'Count consecutive weeks below the threshold; reset the count when a week is fine.',
  },
};

// ===================================================================== P9.02
const l02 = {
  id: 'p9-02', title: 'Same code, same result: reproducibility', time: '35 minutes',
  sub: 'If you cannot get the same result twice, you cannot debug, compare or trust a model. Results change because of random seeds, data that changed silently, and package versions that moved. This lesson removes each source of change: seeds, data fingerprints, pinned versions in a lock file, and a run manifest that records everything needed to reproduce a number.',
  plain: 'A restaurant recipe card says exactly 200 g of rice, the same brand, cooked 12 minutes, so the biryani tastes the same in every branch and every week. “Some rice, cook till done” gives a different dish every time, and when a customer complains you cannot tell what went wrong.',
  terms: [
    ['Reproducible', 'Running the same code on the same data with the same settings gives the same result.'],
    ['Random seed', 'A starting number for random choices (splits, initial weights), so they repeat exactly.'],
    ['Data fingerprint', 'A hash of the data; if one value changes, the fingerprint changes.'],
    ['Lock file', 'Exact versions of every package (numpy==2.3.4…), so installs are identical.'],
    ['Run manifest', 'A small file recording code version, data fingerprint, seed, parameters, environment and the result.'],
  ],
  learn: ['Find the sources of run-to-run variation and fix them with seeds', 'Fingerprint data and pin package versions', 'Write a run manifest and prove a result reproduces exactly'],
  legend: [[DATA, 'input'], [MODEL, 'record'], [SIGNAL, 'random'], [GOOD, 'same result'], [BAD, 'different result']],
  steps: [
    {
      lv: 'f', t: 'Same code, different answer', b: ['Meena runs the training cell three times: AUC 0.676, 0.663, 0.734. Which one is “the” model? Did yesterday’s change help, or was it luck?', 'Random train/test splits and random model parts change every run unless you fix them.'],
      n: 'Coral: three runs, three answers.',
      warn: true,
      s: mg(bars('u', [0.676, 0.663, 0.734].map((v) => (v - 0.6) * 18), { x: 0, y: 0, dx: 2.0, c: 'coral', w: 1.2, d: 1.2, labels: ['0.676', '0.663', '0.734'] }), {}),
    },
    {
      lv: 'f', t: 'Seeds make randomness repeat', b: ['Fix the seed for the split and the model (<code>random_state=7</code>) and three runs give 0.689, 0.689, 0.689.', 'Seeds do not make a model better; they make experiments comparable. Compare versions on the same seeds, and check a few seeds to see how much luck there is.'],
      n: 'Green: same seed, same number.',
      clear: true,
      s: mg(bars('s', [0.689, 0.689, 0.689].map((v) => (v - 0.6) * 18), { x: 0, y: 0, dx: 2.0, c: 'green', w: 1.2, d: 1.2, labels: ['0.689', '0.689', '0.689'] }), {}),
    },
    {
      lv: 'i', t: 'Data changes silently', b: ['Someone “cleans” one price in the CSV. The file name is the same; the experiment is not. A <b>fingerprint</b> (a SHA-256 hash of the data) changes completely when even one value changes.', 'Record the fingerprint with every run; P9.04 versions data properly with DVC.'],
      n: 'One changed value, a completely different fingerprint.',
      clear: true,
      s: {
        a: Tl('orders.csv\n60c35aac0527', 0, 1.0, { top: 1, c: 'blue', w: 3.0, d: 1.6, fs: 10 }),
        b: Tl('one price\nchanged', 4.2, 1.0, { top: 1, c: 'amber', w: 2.4, d: 1.4, fs: 10 }),
        c: Tl('orders.csv\n07c73d58bd49', 8.0, 1.0, { top: 1, c: 'coral', w: 3.0, d: 1.6, fs: 10 }),
      },
      l: { a: L('a', 'b', { flow: 1 }), b: L('b', 'c', { flow: 1, c: 'coral' }) },
    },
    {
      lv: 'i', t: 'Pin every package version', b: ['“scikit-learn” today may be 1.9; next month 2.0, with different defaults. A lock file lists exact versions (<code>scikit-learn==1.9.1</code>) of everything installed, so a teammate, CI and the server install the same set.', 'Tools such as pip freeze, pip-tools, uv and Poetry create lock files; containers (D.05, P9.07) freeze the rest of the environment.'],
      n: 'Exact versions, for everyone.',
      clear: true,
      s: mg(row('p', ['numpy==\n2.3.4', 'scikit-learn==\n1.9.1', 'scipy==\n1.18.1', 'joblib==\n1.5.2'], { x: 0, y: 0, dx: 3.0, c: 'violet', w: 2.6, d: 1.6, top: 1, fs: 10 }), {}),
    },
    {
      lv: 'a', t: 'A run manifest records everything', b: ['For every training run, write one small file: Git commit, data fingerprint, seed, parameters, Python and package versions, and the result. With it anyone can reproduce or audit the number.', 'Experiment trackers (P9.03) store manifests automatically for every run.'],
      n: 'Five ingredients of a reproducible run.',
      clear: true,
      s: mg(row('m', ['code:\ncommit', 'data:\nfingerprint', 'seed +\nparams', 'environment:\nlock file', 'result:\nAUC'], { x: 0, y: 0, dx: 2.8, c: 'violet', w: 2.4, d: 1.6, top: 1, fs: 10 }), { m4: { c: 'green' } }, {}),
    },
    {
      lv: 'a', t: 'Prove it, and know the limits', b: ['The Colab code trains, writes the lock file and manifest, trains again and gets the identical AUC. Make this a test.', 'Limits: some GPU operations and multi-threaded code are not perfectly deterministic. Pin threads, use deterministic settings where offered, and when exact equality is impossible, compare within a small tolerance.'],
      n: 'Original and reproduced runs match.',
      clear: true,
      s: {
        o: Tl('original\nAUC 0.69653', 0, 1.0, { top: 1, c: 'blue', w: 2.8, d: 1.6, fs: 10 }),
        r: Tl('reproduced\nAUC 0.69653', 5.0, 1.0, { top: 1, c: 'green', w: 2.8, d: 1.6, fs: 10 }),
        t: T('identical: True', 3.4, 3.4, { z: 0.1, fs: 11.5, b: 1, c: 'green' }),
      },
    },
  ],
  math: {
    blocks: [
      { h: 'Run-to-run spread', f: 'spread = standard deviation of the metric over seeds' },
      { h: 'Is a change real?', f: 'improvement should exceed about 2 × spread to be trusted' },
    ],
    example: {
      intro: 'Over five seeds the return-risk AUC has a standard deviation of 0.02. A new feature raises one run’s AUC by 0.015.',
      steps: ['0.015 is smaller than 2 × 0.02 = 0.04: <b>not distinguishable from luck</b>.', 'Compare both versions on the same five seeds: the average improvement is 0.031 and consistent across seeds.', 'Seeds make comparisons fair; several seeds tell you how much to trust them.'],
    },
  },
  code: {
    scratch: { why: 'Random splits without a seed give a different metric every run; with a seed they repeat exactly.', src: `import random

# Without a seed, "the same" experiment gives different answers
def split_score(seed=None):
    rng = random.Random(seed)
    data = list(range(100))
    rng.shuffle(data)
    test = data[:20]
    return sum(x % 3 == 0 for x in test)          # stands in for a test-set metric

print("no seed  :", [split_score() for _ in range(4)], "<- changes every run")
print("seed 42  :", [split_score(42) for _ in range(4)], "<- identical")` },
    library: { why: 'A random forest trained unseeded and seeded, a run fingerprint (code, data hash, seed, parameters, environment), and a data hash that changes when one price changes.', src: `${DATA9}
import hashlib, json, platform
import numpy as np, sklearn
from sklearn.ensemble import RandomForestClassifier
from sklearn.metrics import roc_auc_score

X, y, _ = make_orders(2000, seed=0)


def experiment(seed):
    idx = np.random.default_rng(seed).permutation(len(y)) if seed is not None else np.random.permutation(len(y))
    tr, te = idx[:1500], idx[1500:]
    m = RandomForestClassifier(n_estimators=50, random_state=seed).fit(X[tr], y[tr])
    return round(roc_auc_score(y[te], m.predict_proba(X[te])[:, 1]), 4)


print("unseeded runs:", [experiment(None) for _ in range(3)])
print("seeded runs  :", [experiment(7) for _ in range(3)])

# A run fingerprint: everything needed to get the same number again
fingerprint = {
    "code": hashlib.sha1(b"RandomForestClassifier(n_estimators=50)").hexdigest()[:8],   # in real life: the git commit
    "data": hashlib.sha256(X.tobytes() + y.tobytes()).hexdigest()[:12],
    "seed": 7,
    "params": {"n_estimators": 50},
    "env": {"python": platform.python_version().rsplit(".", 1)[0], "numpy": np.__version__.rsplit(".", 1)[0], "scikit-learn": sklearn.__version__.rsplit(".", 1)[0]},
}
print("run fingerprint:", json.dumps({k: v for k, v in fingerprint.items() if k != "env"}))
X2 = X.copy(); X2[0, 0] += 10                                     # someone "cleaned" one price
print("one price changed -> data hash", hashlib.sha256(X2.tobytes() + y.tobytes()).hexdigest()[:12], "(different: not the same experiment)")` },
    prod: { colab: true, why: 'A reproducible training run: seeds, a lock file of exact package versions, a manifest with the data fingerprint and result, a second run that matches exactly, and the Git commit to record.', src: `${DATA9}
import hashlib, json, os, subprocess, sys, tempfile, importlib.metadata as md
import numpy as np
from sklearn.ensemble import RandomForestClassifier
from sklearn.metrics import roc_auc_score

SEED = 7
np.random.seed(SEED)
X, y, _ = make_orders(3000, seed=0)


def train_and_score():
    idx = np.random.default_rng(SEED).permutation(len(y))
    m = RandomForestClassifier(n_estimators=100, random_state=SEED, n_jobs=1).fit(X[idx[:2400]], y[idx[:2400]])
    return round(roc_auc_score(y[idx[2400:]], m.predict_proba(X[idx[2400:]])[:, 1]), 5)


run_dir = tempfile.mkdtemp()
# 1. pin the exact versions this run used (a lock file); in a project: pip freeze > requirements.lock or uv lock
pins = {p: md.version(p) for p in ("numpy", "scikit-learn", "scipy", "joblib")}
open(f"{run_dir}/requirements.lock", "w").write("".join(f"{p}=={v}\\n" for p, v in pins.items()))
# 2. a manifest with code, data, seed and environment
manifest = {"seed": SEED, "data_sha256": hashlib.sha256(X.tobytes() + y.tobytes()).hexdigest()[:16],
            "python": sys.version.split()[0], "auc": train_and_score()}
json.dump(manifest, open(f"{run_dir}/manifest.json", "w"), indent=1)
print("files:", sorted(os.listdir(run_dir)))
print("lock file pins:", list(pins))

# 3. reproduce: same lock + same data + same seed -> same number
again = train_and_score()
print(f"original AUC {manifest['auc']} | reproduced AUC {again} | identical: {again == manifest['auc']}")
git = subprocess.run(["git", "rev-parse", "--short", "HEAD"], capture_output=True, text=True)
print("record the code version too (git commit):", git.stdout.strip() or "(not a git folder here)")` },
  },
  industry: {
    when: ['Every experiment and every production training run.'],
    baseline: 'Seeds everywhere, data fingerprints, lock files, containers for the environment, and a manifest (or tracker run) per training run that includes the Git commit.',
    tools: ['pip-tools, uv, Poetry for lock files', 'Docker images (P9.07)', 'MLflow runs (P9.03), DVC (P9.04)'],
    tradeoffs: ['Strict pinning makes installs repeatable but requires regular, deliberate upgrades.', 'Full determinism on GPUs can cost speed.'],
    failures: ['“It was 0.81 last week” with no record of how.', 'Unpinned dependencies changing results after a rebuild.', 'Training on data that someone edited in place.'],
    shopsense: 'Every ShopSense training job writes a manifest; an audit question about a credit-risk model in 2025 was answered in minutes by rerunning the exact version.',
    interview: [
      ['How do you make ML experiments reproducible?', 'Fix seeds, version data with fingerprints, pin package versions with lock files or containers, record the code commit, parameters and results for every run.'],
      ['Why might a model not reproduce exactly on GPU?', 'Some GPU kernels and parallel reductions are non-deterministic; use deterministic modes where available or compare within a tolerance.'],
    ],
  },
  quiz: [
    { q: 'What does fixing a random seed do?', opts: ['Improves accuracy', 'Makes random choices repeat', 'Speeds training', 'Removes bias'], a: 1, why: 'Comparable runs.' },
    { q: 'One value in the data changes. Its SHA-256 fingerprint…', opts: ['Stays the same', 'Changes completely', 'Changes by one digit', 'Is deleted'], a: 1, why: 'Hashes change completely.' },
    { q: 'A lock file contains…', opts: ['Passwords', 'Exact package versions', 'The model', 'Only Python’s version'], a: 1, why: 'Identical installs.' },
    { q: 'Which is NOT needed in a run manifest?', opts: ['Git commit', 'Data fingerprint', 'Seed and parameters', 'The office Wi-Fi password'], a: 3, why: 'Never store secrets.' },
    { q: 'Spread across seeds is 0.02. A change of +0.01 is…', opts: ['Clearly real', 'Within noise', 'Huge', 'Negative'], a: 1, why: 'Below 2 × spread.' },
  ],
  exercise: {
    task: ['Write <code>data_fingerprint(rows)</code>: feed <code>repr(row)</code> of each row into a SHA-256 hash in order and return the first 12 hex characters.'],
    starter: `import hashlib


def data_fingerprint(rows):
    pass


print(data_fingerprint([(1, 2), (3, 4)]))`,
    check: `a = data_fingerprint([(1, 2), (3, 4)])
assert len(a) == 12 and a == data_fingerprint([(1, 2), (3, 4)])
assert a != data_fingerprint([(1, 2), (3, 5)])
assert a != data_fingerprint([(3, 4), (1, 2)])`,
    solution: `import hashlib


def data_fingerprint(rows):
    h = hashlib.sha256()
    for r in rows:
        h.update(repr(r).encode())
    return h.hexdigest()[:12]


print(data_fingerprint([(1, 2), (3, 4)]))`,
    hint: 'Create <code>hashlib.sha256()</code>, call <code>update(repr(r).encode())</code> for each row, then <code>hexdigest()[:12]</code>.',
  },
};

// ===================================================================== P9.03
const l03 = {
  id: 'p9-03', title: 'Keeping a lab notebook: experiment tracking', time: '40 minutes',
  sub: 'A model is chosen from dozens of attempts. Without a record, the best run is lost and nobody knows why version 7 was picked. Experiment tracking logs every run’s parameters, metrics, data version, author and model file, so runs can be searched and compared later. This lesson builds a tiny tracker, then uses MLflow, the most widely used open-source tracker.',
  plain: 'A good test kitchen keeps a notebook: every trial batch with its ingredients, oven setting, who cooked it and how diners rated it. When the chef asks “which version did people love in September?”, the answer is a page, not a memory. Files named “biryani_final_v3_REAL” are what happens without the notebook.',
  terms: [
    ['Run', 'One training attempt, with its parameters, metrics, tags and artifacts.'],
    ['Parameter', 'An input you chose: model type, C, number of trees.'],
    ['Metric', 'A measured result: AUC, recall, latency.'],
    ['Artifact', 'A file produced by the run: the model, a plot, a report.'],
    ['Experiment', 'A named group of runs for one problem, e.g. “return-risk”.'],
    ['MLflow', 'An open-source platform for tracking, a model registry and LLM tracing (version 3.x as of late 2026).'],
  ],
  learn: ['Log parameters, metrics, tags and artifacts for every run', 'Search and compare runs and pick a model on more than one metric', 'Track runs with MLflow and prepare the best one for the registry'],
  legend: [[SIGNAL, 'run'], [DATA, 'parameters'], [MODEL, 'tracker'], [GOOD, 'chosen'], [BAD, 'lost']],
  steps: [
    {
      lv: 'f', t: 'model_final_v3_really_final.pkl', b: ['Meena has six model files and a spreadsheet she forgot to update. Which one had the best recall? Which data did it use? Was it the one with C = 0.5?', 'Memory and file names are not a record.'],
      n: 'Coral: files nobody can explain.',
      warn: true,
      s: mg(row('f', ['model_final\n.pkl', 'model_final\n_v2.pkl', 'model_v3\n_REAL.pkl', 'best_model\n(1).pkl'], { x: 0, y: 0, dx: 3.0, c: 'coral', w: 2.6, d: 1.6, top: 1, fs: 9.5 }), {}),
    },
    {
      lv: 'f', t: 'One row per run', b: ['The simplest tracker is a log with one row per run: name, parameters, metrics. Never overwrite rows; add new ones.', 'Even this tiny habit answers “which run was best?” instantly.'],
      n: 'Each attempt becomes a row.',
      clear: true,
      s: mg(row('r', ['baseline\nAUC 0.712', 'more trees\nAUC 0.741', 'boosting\nAUC 0.748'], { x: 0, y: 0, dx: 3.6, c: 'blue', w: 3.0, d: 1.6, top: 1, fs: 10 }), { r2: { c: 'green' } }, {}),
    },
    {
      lv: 'i', t: 'Log more than accuracy', b: ['For each run log parameters, several metrics (AUC, recall, latency), tags (data version, author) and artifacts (the model file). Choosing a model needs all of them: the checkout page has a latency budget.', 'In the code, the four candidates are compared on AUC, recall and latency together.'],
      n: 'Four things to log for every run.',
      clear: true,
      s: mg(row('k', ['parameters', 'metrics:\nAUC, recall,\nlatency', 'tags:\ndata, author', 'artifacts:\nmodel file'], { x: 0, y: 0, dx: 3.2, c: 'blue', w: 2.8, d: 1.8, top: 1, fs: 10 }), { k3: { c: 'violet' } }, {}),
    },
    {
      lv: 'i', t: 'Search and compare', b: ['With runs recorded, questions become queries: “best AUC on data orders-oct-v1”, “best run under 1 ms latency”, “all runs by Meena this week”.', 'Here logistic regression wins on AUC and is also the fastest; often the best-scoring run is too slow or too big, and the record makes that trade-off visible.'],
      n: 'Bars: AUC of the four candidates.',
      clear: true,
      s: mg(bars('a', [0.736, 0.71, 0.693, 0.692].map((v) => (v - 0.6) * 14), { x: 0, y: 0, dx: 2.0, c: 'blue', w: 1.2, d: 1.2, labels: ['logistic', 'boosting', 'forest 50', 'forest 300'] }), { a0: { c: 'green' } }),
    },
    {
      lv: 'a', t: 'MLflow tracking', b: ['<code>with mlflow.start_run():</code> then <code>log_params</code>, <code>log_metric</code>, <code>set_tags</code> and <code>mlflow.sklearn.log_model</code>. Runs land in a tracking store (SQLite locally, a shared server for teams) with a web UI for comparing them.', '<code>mlflow.search_runs(order_by=["metrics.val_auc DESC"])</code> returns the runs as a table.'],
      n: 'Code logs runs; the store and UI keep them.',
      clear: true,
      s: {
        c: B('training\ncode', 0, 1.2, { c: 'blue', w: 2.4, d: 1.6, h: 0.9, fs: 10 }),
        s: Cy('tracking\nstore', 5.0, 1.6, { c: 'violet', r: 1.0, h: 1.1, fs: 10 }),
        u: Tl('UI: compare\nruns', 9.0, 0, { top: 1, c: 'green', w: 2.6, d: 1.4, fs: 10 }),
        q: Tl('search_runs\n→ table', 9.0, 2.6, { top: 1, c: 'green', w: 2.6, d: 1.4, fs: 10 }),
      },
      l: { a: L('c', 's', { flow: 1 }), b: L('s', 'u', { flow: 1 }), c: L('s', 'q', { flow: 1 }) },
    },
    {
      lv: 'a', t: 'Safer model files', b: ['MLflow 3 saves scikit-learn models with <b>skops</b> instead of pickle, because loading a pickle can run arbitrary code (P9.19). Tree models must have their types explicitly trusted when saved.', 'Track LLM work too: prompts, model names and evaluation scores belong in runs, and MLflow also records LLM traces (P9.15).'],
      n: 'Safer formats, and LLM runs tracked the same way.',
      clear: true,
      s: mg(row('s', ['pickle:\ncan run code', 'skops:\nchecks types', 'trusted types\nlisted', 'LLM runs:\nprompt, model,\nscores'], { x: 0, y: 0, dx: 3.2, c: 'green', w: 2.8, d: 1.8, top: 1, fs: 9.5 }), { s0: { c: 'coral' } }, {}),
    },
  ],
  math: {
    blocks: [
      { h: 'Choosing under a budget', f: 'choose argmax AUC subject to latency ≤ budget and size ≤ limit' },
      { h: 'Runs to explore a grid', f: 'runs = Π (values per parameter) × seeds' },
    ],
    example: {
      intro: 'A grid of 3 models × 4 settings × 3 seeds.',
      steps: ['3 × 4 × 3 = <b>36 runs</b>, too many to remember, easy to query.', 'With a 2 ms latency budget, 14 runs remain; the best AUC among them is 0.741, versus 0.748 overall.', 'The tracker shows the cost of the budget (0.007 AUC) so the team can decide knowingly.'],
    },
  },
  code: {
    scratch: { why: 'The simplest tracker: one dictionary per run, never overwritten, and the best run picked from the log.', src: `# The simplest experiment log: one row per run, never overwritten
runs = []

def log_run(name, params, metrics):
    runs.append({"run": name, **params, **metrics})

log_run("baseline", {"model": "logistic", "C": 1.0}, {"auc": 0.712, "ms": 0.4})
log_run("more trees", {"model": "forest", "trees": 200}, {"auc": 0.741, "ms": 6.1})
log_run("boosting", {"model": "gbm", "depth": 3}, {"auc": 0.748, "ms": 1.2})

for r in runs:
    print(r)
best = max(runs, key=lambda r: r["auc"])
print("best by AUC:", best["run"])` },
    library: { why: 'A small tracker class with parameters, metrics, tags and artifacts; four candidate models logged on real return-risk data; runs searched by AUC and filtered by a latency budget.', src: `${DATA9}
import time, json
import numpy as np
from sklearn.linear_model import LogisticRegression
from sklearn.ensemble import RandomForestClassifier, GradientBoostingClassifier
from sklearn.metrics import roc_auc_score, recall_score


class Tracker:
    """A tiny experiment tracker: params, metrics, tags and artifacts per run, searchable afterwards."""
    def __init__(self):
        self.runs = []

    def run(self, name, params, metrics, tags=None, artifact=None):
        self.runs.append({"id": len(self.runs) + 1, "name": name, "params": params, "metrics": metrics, "tags": tags or {}, "artifact": artifact})

    def search(self, where=lambda r: True, order_by="auc"):
        return sorted([r for r in self.runs if where(r)], key=lambda r: -r["metrics"][order_by])


X, y, _ = make_orders(3000, seed=0)
Xtr, Xte, ytr, yte = X[:2400], X[2400:], y[:2400], y[2400:]
tr = Tracker()
CANDIDATES = [("logistic C=1", LogisticRegression(max_iter=3000)), ("forest 50", RandomForestClassifier(50, random_state=0)),
              ("forest 300", RandomForestClassifier(300, random_state=0)), ("boosting d3", GradientBoostingClassifier(max_depth=3, random_state=0))]
for name, m in CANDIDATES:
    m.fit(Xtr, ytr)
    t = time.perf_counter(); p = m.predict_proba(Xte)[:, 1]; ms = (time.perf_counter() - t) / len(Xte) * 1000 * 50
    tr.run(name, m.get_params() if len(m.get_params()) < 6 else {"n_estimators": m.get_params().get("n_estimators"), "max_depth": m.get_params().get("max_depth")},
           {"auc": round(roc_auc_score(yte, p), 3), "recall": round(recall_score(yte, p > 0.5), 3), "ms_per_50": round(ms, 2)},
           tags={"data": "orders-oct-v1", "author": "meena"}, artifact=f"runs/{len(tr.runs) + 1}/model.pkl")

print("all runs, best AUC first:")
for r in tr.search():
    print(f"  #{r['id']} {r['name']:12} AUC {r['metrics']['auc']}  recall {r['metrics']['recall']}  latency(rel) {r['metrics']['ms_per_50']}")
fast = tr.search(where=lambda r: r["metrics"]["ms_per_50"] < 1.0)
best = tr.search()[0]
pick = fast[0] if fast else None
print("best AUC overall:", best["name"], "| best under the latency budget:", pick["name"] if pick else "none")
print("ship decision needs both columns: accuracy AND cost/latency, recorded for every run")` },
    prod: { colab: true, why: 'MLflow 3 tracking with a local SQLite store: three runs with parameters, metrics, tags and logged models (skops format with trusted tree types), searched and sorted by validation AUC.', src: `${DATA9}
import logging, os, tempfile, warnings
os.environ["MLFLOW_DISABLE_AGENT_HINT"] = "1"
logging.getLogger("mlflow").setLevel(logging.ERROR); warnings.filterwarnings("ignore")
import mlflow
from sklearn.linear_model import LogisticRegression
from sklearn.ensemble import RandomForestClassifier, GradientBoostingClassifier
from sklearn.metrics import roc_auc_score

# MLflow tracking with a local SQLite store (in a team: a shared tracking server or a managed MLflow)
mlflow.set_tracking_uri(f"sqlite:///{tempfile.mkdtemp()}/mlflow.db")
mlflow.set_experiment("return-risk")
X, y, _ = make_orders(3000, seed=0)
Xtr, Xte, ytr, yte = X[:2400], X[2400:], y[:2400], y[2400:]

for name, model in [("logistic", LogisticRegression(max_iter=3000)), ("forest", RandomForestClassifier(200, random_state=0)),
                    ("boosting", GradientBoostingClassifier(max_depth=3, random_state=0))]:
    with mlflow.start_run(run_name=name):
        model.fit(Xtr, ytr)
        auc = roc_auc_score(yte, model.predict_proba(Xte)[:, 1])
        mlflow.log_params({"model": name, **{k: v for k, v in model.get_params().items() if k in ("C", "n_estimators", "max_depth")}})
        mlflow.log_metric("val_auc", auc)
        mlflow.set_tags({"data_version": "orders-oct-v1", "author": "meena"})
        # MLflow 3 saves scikit-learn models with skops (safer than pickle); tree models need their types trusted explicitly
        mlflow.sklearn.log_model(model, name="model", skops_trusted_types=["sklearn.tree._tree.Tree"] if name != "logistic" else None)

runs = mlflow.search_runs(order_by=["metrics.val_auc DESC"])
print(runs[["tags.mlflow.runName", "metrics.val_auc", "tags.data_version"]].round(3).to_string(index=False))
best = runs.iloc[0]
print("best run:", best["tags.mlflow.runName"], "| its model is stored at runs:/<run_id>/model, ready for the registry (P9.05)")
print("open the UI with:  mlflow ui --backend-store-uri sqlite:///mlflow.db")` },
  },
  industry: {
    when: ['Any modelling work with more than a couple of attempts, and every production training run.'],
    baseline: 'One experiment per problem; every run logs parameters, metrics (quality and cost), data version, Git commit, author and the model artifact; a shared tracking server; models promoted from tracked runs only.',
    tools: ['MLflow (open source, also managed in cloud platforms)', 'Weights & Biases, Comet, Neptune', 'Cloud ML platforms’ built-in tracking'],
    tradeoffs: ['Logging everything costs a little time and storage but saves days of archaeology.', 'Hosted trackers save operations work; self-hosted keeps data in-house.'],
    failures: ['Picking a model nobody can trace back to its data and code.', 'Logging only accuracy and shipping a model too slow for the page.', 'Local-only tracking lost with a laptop.'],
    shopsense: 'All ShopSense model training logs to a shared MLflow server; promotion to the registry is allowed only from a tracked run with a data version tag.',
    interview: [
      ['What would you log for each training run?', 'Parameters, metrics including latency and size, data version, code commit, environment, author and the model artifact.'],
      ['Why does MLflow 3 prefer skops over pickle for scikit-learn?', 'Loading pickles can execute arbitrary code; skops restricts loading to known, trusted types.'],
    ],
  },
  quiz: [
    { q: 'In experiment tracking, a “run” is…', opts: ['A server', 'One training attempt with its records', 'A dataset', 'A Git branch'], a: 1, why: 'Parameters, metrics, artifacts.' },
    { q: 'Which is a metric?', opts: ['C = 0.5', 'AUC = 0.74', 'author = Meena', 'model.pkl'], a: 1, why: 'A measured result.' },
    { q: 'Why log latency alongside AUC?', opts: ['For fun', 'The best AUC may be too slow to ship', 'MLflow requires it', 'It replaces AUC'], a: 1, why: 'Choose on several metrics.' },
    { q: '3 models × 4 settings × 2 seeds gives…', opts: ['9 runs', '24 runs', '12 runs', '6 runs'], a: 1, why: '3 × 4 × 2.' },
    { q: 'Why is pickle risky for model files?', opts: ['Too large', 'Loading it can run arbitrary code', 'Too slow', 'Not compressed'], a: 1, why: 'Use safer formats and trusted sources.' },
  ],
  exercise: {
    task: ['Write <code>best_run(runs, metric, max_latency)</code>: among runs with <code>latency_ms</code> at most <code>max_latency</code>, return the <code>name</code> of the one with the highest <code>metric</code>; return <code>None</code> if no run fits.'],
    starter: `def best_run(runs, metric, max_latency):
    pass


print(best_run([{"name": "a", "auc": 0.75, "latency_ms": 9}, {"name": "b", "auc": 0.73, "latency_ms": 2}], "auc", 5))`,
    check: `R = [{"name": "a", "auc": 0.75, "latency_ms": 9}, {"name": "b", "auc": 0.73, "latency_ms": 2}, {"name": "c", "auc": 0.74, "latency_ms": 4}]
assert best_run(R, "auc", 5) == "c"
assert best_run(R, "auc", 10) == "a"
assert best_run(R, "auc", 1) is None`,
    solution: `def best_run(runs, metric, max_latency):
    ok = [r for r in runs if r["latency_ms"] <= max_latency]
    return max(ok, key=lambda r: r[metric])["name"] if ok else None


print(best_run([{"name": "a", "auc": 0.75, "latency_ms": 9}, {"name": "b", "auc": 0.73, "latency_ms": 2}], "auc", 5))`,
    hint: 'Filter first, then <code>max(..., key=lambda r: r[metric])</code>.',
  },
};

export default [l01, l02, l03];
