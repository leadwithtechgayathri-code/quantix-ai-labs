import { B, Tl, T, L, Cy, row, bars, mg } from '../kit.js';
import { DATA9 } from './p9shared.js';

const DATA = '#c4cdfb', GOOD = '#c1e4b1', BAD = '#ffc4b1', SIGNAL = '#fddf98', MODEL = '#d9cafb';

// ===================================================================== P9.14
const l14 = {
  id: 'p9-14', title: 'Data drift and concept drift', time: '40 minutes',
  sub: 'Models are trained on the past and used on the future. When the inputs change shape (data drift) or the link between inputs and outcomes changes (concept drift), a model can quietly get worse. This lesson starts from what a distribution is, measures drift with PSI and the KS test on ShopSense sale-week data, shows why concept drift needs labels, and writes a weekly drift report with a retraining decision.',
  plain: 'A cook who learned the menu in October knows how much rice to make. In Diwali week twice as many guests come and they order more sweets (the inputs changed), and the regulars who used to want plain rice now want biryani (what people want changed). A good kitchen notices both, by counting what goes out and what comes back uneaten, before the food runs out or goes to waste.',
  terms: [
    ['Distribution', 'How often each value of a feature appears; drawn as a histogram.'],
    ['Data drift (covariate shift)', 'The distribution of inputs changes, e.g. much deeper discounts during a sale.'],
    ['Concept drift', 'The relationship between inputs and outcome changes, e.g. discounted orders now get returned more.'],
    ['PSI (population stability index)', 'A number for how much a distribution moved: below 0.1 stable, 0.1–0.25 moderate, above 0.25 major.'],
    ['KS test', 'A statistical test comparing two samples of a numeric feature; a tiny p-value means they differ.'],
    ['Reference window', 'The data the model was trained or validated on, used as the baseline.'],
  ],
  learn: ['Read a distribution and explain data drift and concept drift', 'Measure drift per feature with PSI, the KS test and a chi-square test for categories', 'Decide when drift should trigger retraining and when it needs a person'],
  legend: [[DATA, 'reference (October)'], [SIGNAL, 'current (sale weeks)'], [BAD, 'drift'], [GOOD, 'stable'], [MODEL, 'model']],
  steps: [
    {
      lv: 'f', t: 'First: what is a distribution?', b: ['Take one feature, the discount on each order. Put the values in buckets (0–20%, 20–40%, 40–70%) and count how many orders fall in each. That shape is the feature’s distribution.', 'In October most discounts are small; in sale week most are large. Same feature, different shape.'],
      n: 'Counting values into buckets gives a shape.',
      s: mg(bars('o', [5, 5, 0.3].map((v) => v * 0.5 + 0.2), { x: 0, y: 0, dx: 2.0, c: 'blue', w: 1.3, d: 1.3, labels: ['0–20%', '20–40%', '40–70%'] }), {}, {
        s: T('October discounts', 0.4, 3.8, { z: 0.1, fs: 11.5, b: 1, c: 'blue' }),
      }),
    },
    {
      lv: 'f', t: 'Sale week has a different shape', b: ['During the sale, 7 of 10 orders have discounts above 40%. The model learned from October, where such orders were rare. It is now answering questions it has seldom seen.', 'This is data drift: the inputs changed, even if nothing is broken.'],
      n: 'The same feature in sale week.',
      clear: true,
      s: mg(bars('w', [0.3, 3, 7].map((v) => v * 0.5 + 0.2), { x: 0, y: 0, dx: 2.0, c: 'amber', w: 1.3, d: 1.3, labels: ['0–20%', '20–40%', '40–70%'] }), { w2: { c: 'coral' } }, {
        s: T('sale-week discounts', 0.4, 3.8, { z: 0.1, fs: 11.5, b: 1, c: 'amber' }),
      }),
    },
    {
      lv: 'i', t: 'Measure it: PSI per feature', b: ['PSI compares the share of rows in each bucket now with the share in the reference: the sum of (now − before) × ln(now ÷ before). Discount scores 3.19 (major), the footwear share 0.16 (moderate), price and delivery days about 0 (stable).', 'With thousands of rows the KS test flags even tiny harmless shifts, so use PSI for how big a change is.'],
      n: 'PSI for each feature, October vs sale weeks.',
      clear: true,
      s: mg(row('p', ['discount\nPSI 3.19', 'footwear\nPSI 0.16', 'price\nPSI 0.01', 'delivery\nPSI 0.00'], { x: 0, y: 0, dx: 3.2, c: 'green', w: 2.6, d: 1.6, top: 1, fs: 10.5 }), { p0: { c: 'coral' }, p1: { c: 'amber' } }, {}),
    },
    {
      lv: 'i', t: 'Concept drift: the rules changed', b: ['In sale weeks, discounted orders are returned more often than before. The old model still ranks orders about as well (AUC 0.77) but its probabilities are wrong: it predicts 47% returns when the true rate is 37%. A model retrained on sale-week labels reaches AUC 0.83.', 'Concept drift is invisible in the inputs alone: you need outcomes (labels) to see it.'],
      n: 'Same inputs, different outcomes.',
      clear: true,
      s: mg(bars('c', [0.768, 0.828].map((v) => (v - 0.6) * 12), { x: 0, y: 0, dx: 2.6, c: 'coral', w: 1.5, d: 1.5, labels: ['old model 0.77', 'retrained 0.83'] }), { c1: { c: 'green' } }),
    },
    {
      lv: 'a', t: 'A weekly drift report', b: ['Every week, compare the last 7 days with the reference: PSI for numeric features, a chi-square test for the category mix, and the prediction distribution. Week 1 shows no drift; week 6 flags discount and category mix.', 'The report goes to a dashboard and, above a threshold, raises an alert with the drifted features named.'],
      n: 'Reference vs this week, feature by feature.',
      clear: true,
      s: {
        r: Cy('reference\n(October)', 0, 1.6, { c: 'blue', r: 1.1, h: 1.1, fs: 9.5 }),
        c: Cy('this week', 0, 5.0, { c: 'amber', r: 1.1, h: 1.1, fs: 9.5 }),
        j: B('drift report\nPSI · chi-square', 4.8, 3.0, { c: 'violet', w: 3.0, d: 1.6, h: 0.9, fs: 10 }),
        o: Tl('week 6:\ndiscount,\ncategory mix', 10.0, 3.0, { top: 1, c: 'coral', w: 2.8, d: 1.8, fs: 10 }),
      },
      l: { a: L('r', 'j', { flow: 1 }), b: L('c', 'j', { flow: 1 }), c: L('j', 'o', { flow: 1 }) },
    },
    {
      lv: 'a', t: 'Drift is a signal, not an automatic retrain', b: ['Inputs moved but no labels yet: investigate, and retrain only with a person’s approval. Two weeks later, with 3,500 labelled orders and AUC down 0.05: retrain, then pass the usual gates and canary.', 'Automatic retraining on bad data (a broken pipeline looks like drift too) can ship a worse model at the worst moment.'],
      n: 'From drift to a decision.',
      clear: true,
      s: mg(row('d', ['inputs moved,\nno labels:\ninvestigate', 'labels show\nAUC −0.05:\nretrain', 'gates +\ncanary'], { x: 0, y: 0, dx: 3.6, c: 'amber', w: 3.0, d: 1.8, top: 1, fs: 10 }), { d1: { c: 'violet' }, d2: { c: 'green' } }, {}),
    },
  ],
  math: {
    blocks: [
      { h: 'Population stability index', f: 'PSI = Σ<sub>buckets</sub> (cur<sub>i</sub> − ref<sub>i</sub>) · ln(cur<sub>i</sub> ÷ ref<sub>i</sub>)' },
      { h: 'Rule of thumb', f: 'PSI < 0.1 stable · 0.1–0.25 moderate · > 0.25 major' },
      { h: 'KS statistic', f: 'D = max<sub>x</sub> |F<sub>ref</sub>(x) − F<sub>cur</sub>(x)| (largest gap between the two cumulative distributions)' },
    ],
    example: {
      intro: 'Discount buckets: October shares 0.6, 0.3, 0.1; sale-week shares 0.2, 0.3, 0.5.',
      steps: ['Bucket 1: (0.2 − 0.6) × ln(0.2 ÷ 0.6) = −0.4 × −1.099 = 0.439.', 'Bucket 2: 0 × ln(1) = 0. Bucket 3: (0.5 − 0.1) × ln(5) = 0.4 × 1.609 = 0.644.', 'PSI = 0.439 + 0 + 0.644 = <b>1.08</b>: major drift.'],
    },
  },
  code: {
    scratch: { why: 'Draws two text histograms of the same feature, so you can see a distribution change shape.', src: `# A distribution: how often each value appears. Compare October's discounts with sale week's.
october = [0.1, 0.1, 0.15, 0.2, 0.2, 0.2, 0.25, 0.1, 0.15, 0.2]
sale    = [0.4, 0.5, 0.35, 0.45, 0.2, 0.5, 0.4, 0.55, 0.3, 0.45]
buckets = [(0, 0.2), (0.2, 0.4), (0.4, 0.7)]
for name, data in [("October  ", october), ("sale week", sale)]:
    row = "  ".join(f"{lo:.1f}-{hi:.1f}: {'#' * sum(lo <= d < hi for d in data):<6}" for lo, hi in buckets)
    print(name, row)
print("same feature, different shape: the model sees inputs unlike its training data (data drift)")` },
    library: { why: 'PSI and the KS test for every feature between October and sale-week orders, then concept drift: the old model’s probabilities against reality and a retrained model on sale-week labels.', src: `${DATA9}
import numpy as np
from scipy.stats import ks_2samp
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import roc_auc_score


def psi(ref, cur, bins=10):
    vals = np.unique(np.concatenate([ref, cur]))
    if len(vals) <= 12:                                   # discrete feature: compare the share of each value
        r = np.array([np.mean(ref == v) for v in vals]) + 1e-4
        c = np.array([np.mean(cur == v) for v in vals]) + 1e-4
    else:                                                 # continuous: compare shares in reference-quantile bins
        edges = np.unique(np.quantile(ref, np.linspace(0, 1, bins + 1)))
        r = np.histogram(np.clip(ref, edges[0], edges[-1]), edges)[0] / len(ref) + 1e-4
        c = np.histogram(np.clip(cur, edges[0], edges[-1]), edges)[0] / len(cur) + 1e-4
    return float(np.sum((c - r) * np.log(c / r)))


Xr, yr, _ = make_orders(4000, seed=0)                                    # reference: October training data
Xc, yc, _ = make_orders(4000, seed=11, footwear_share=0.4, shift=0.8)    # current: sale weeks
Xc[:, 1] = np.clip(Xc[:, 1] + 0.15, 0, 0.7)                               # deeper sale discounts

print("feature          PSI    KS p-value  verdict (PSI: <0.1 stable, 0.1-0.25 moderate, >0.25 major)")
for i in (0, 1, 2, 3, 4, 8):
    p, ks = psi(Xr[:, i], Xc[:, i]), ks_2samp(Xr[:, i], Xc[:, i]).pvalue
    verdict = "major drift" if p > 0.25 else "moderate" if p > 0.1 else "stable"
    print(f"{FEATURES[i]:15} {p:5.2f}   {ks:9.3g}  {verdict}")

model = LogisticRegression(max_iter=3000).fit(Xr, yr)
print(f"\\nthe old model still ranks orders similarly: AUC on October {roc_auc_score(yr, model.predict_proba(Xr)[:, 1]):.3f} -> on sale weeks {roc_auc_score(yc, model.predict_proba(Xc)[:, 1]):.3f}")
print(f"but its probabilities are now wrong: actual return rate {yr.mean():.0%} -> {yc.mean():.0%}; predicted {model.predict_proba(Xr)[:, 1].mean():.0%} -> {model.predict_proba(Xc)[:, 1].mean():.0%}")
fresh = LogisticRegression(max_iter=3000).fit(Xc[:3000], yc[:3000])
print(f"retrained on sale-week labels: AUC {roc_auc_score(yc[3000:], fresh.predict_proba(Xc[3000:])[:, 1]):.3f} (old model on the same rows: {roc_auc_score(yc[3000:], model.predict_proba(Xc[3000:])[:, 1]):.3f})")` },
    prod: { colab: true, why: 'A reusable weekly drift report (PSI for numeric features, chi-square for the category mix) run on a normal week and a sale week, plus a retraining decision that needs labels before it acts. Tools such as Evidently produce the same report as HTML.', src: `${DATA9}
import numpy as np, pandas as pd
from scipy.stats import ks_2samp, chi2_contingency

# A weekly drift report: numeric features with PSI and KS, the category mix with a chi-square test, and a decision
def psi(ref, cur, bins=10):
    vals = np.unique(np.concatenate([ref, cur]))
    if len(vals) <= 12:                                   # discrete feature: compare the share of each value
        r = np.array([np.mean(ref == v) for v in vals]) + 1e-4
        c = np.array([np.mean(cur == v) for v in vals]) + 1e-4
    else:                                                 # continuous: compare shares in reference-quantile bins
        edges = np.unique(np.quantile(ref, np.linspace(0, 1, bins + 1)))
        r = np.histogram(np.clip(ref, edges[0], edges[-1]), edges)[0] / len(ref) + 1e-4
        c = np.histogram(np.clip(cur, edges[0], edges[-1]), edges)[0] / len(cur) + 1e-4
    return float(np.sum((c - r) * np.log(c / r)))


def drift_report(ref, cur, numeric, cats_ref, cats_cur):
    rows = [{"feature": f, "psi": round(psi(ref[f], cur[f]), 3), "ks_p": float(ks_2samp(ref[f], cur[f]).pvalue)} for f in numeric]
    table = np.array([np.bincount(cats_ref, minlength=5), np.bincount(cats_cur, minlength=5)])
    rows.append({"feature": "category mix", "psi": np.nan, "ks_p": float(chi2_contingency(table)[1])})
    rep = pd.DataFrame(rows)
    # with thousands of rows KS flags tiny, harmless shifts; use PSI for size and the test only for the category mix
    rep["drift"] = (rep["psi"] > 0.2) | ((rep["feature"] == "category mix") & (rep["ks_p"] < 0.001))
    return rep


Xr, yr, cr = make_orders(4000, seed=0)
weeks = {"week 1 (normal)": dict(seed=21), "week 6 (sale)": dict(seed=26, footwear_share=0.4, shift=0.8)}
for name, kw in weeks.items():
    Xc, yc, cc = make_orders(4000, **kw)
    if "sale" in name:
        Xc[:, 1] = np.clip(Xc[:, 1] + 0.15, 0, 0.7)
    rep = drift_report(pd.DataFrame(Xr, columns=FEATURES), pd.DataFrame(Xc, columns=FEATURES), ["price", "discount", "delivery_days", "past_returns"], cr, cc)
    drifted = rep.loc[rep["drift"], "feature"].tolist()
    print(f"{name}: drifted features -> {drifted or 'none'}")
    if "sale" in name:
        print(rep.assign(ks_p=rep["ks_p"].map(lambda p: f"{p:.1e}")).to_string(index=False))

def retrain_decision(drifted_features, auc_drop, labels_available):
    if auc_drop > 0.03 and labels_available >= 2000:
        return "retrain now on recent labelled orders, then the normal gates and canary"
    if drifted_features:
        return "investigate: inputs moved; wait for labels or retrain with a person's approval"
    return "no action"

print("\\ndecision:", retrain_decision(["discount", "category mix"], auc_drop=0.0, labels_available=0))
print("decision two weeks later:", retrain_decision(["discount", "category mix"], auc_drop=0.05, labels_available=3500))` },
  },
  industry: {
    when: ['Every model in production, and before every big event that changes customer behaviour.'],
    baseline: 'A reference window saved with each model; weekly (or daily) drift reports on inputs and predictions; PSI thresholds per feature; delayed quality metrics as labels arrive; retraining triggered by measured quality loss, with gates and a canary.',
    tools: ['scipy and pandas for PSI, KS and chi-square', 'Evidently, NannyML, WhyLabs, Arize for drift reports', 'Cloud model monitoring (SageMaker Model Monitor, Vertex AI)'],
    tradeoffs: ['Sensitive thresholds catch drift early but cause noisy alerts.', 'Frequent retraining adapts fast but can learn from broken data.'],
    failures: ['Using KS p-values on huge samples and alerting on every tiny shift.', 'Retraining automatically on data from a broken pipeline.', 'Watching inputs only and missing concept drift.'],
    shopsense: 'ShopSense saves an October reference with every model; the sale-week report flagged discount (PSI 3.2) and the footwear mix, and retraining waited for two weeks of return labels.',
    interview: [
      ['What is the difference between data drift and concept drift?', 'Data drift is a change in the input distribution; concept drift is a change in the relationship between inputs and the outcome.'],
      ['How do you detect concept drift when labels are delayed?', 'Watch proxies (prediction distribution, business metrics) now, and compute true quality as labels arrive.'],
    ],
  },
  quiz: [
    { q: 'Sale-week discounts are much larger than in October. This is…', opts: ['Concept drift', 'Data drift', 'A bug', 'Overfitting'], a: 1, why: 'The inputs changed.' },
    { q: 'A PSI of 0.30 means…', opts: ['Stable', 'Moderate', 'Major drift', 'Perfect model'], a: 2, why: 'Above 0.25.' },
    { q: 'To see concept drift you need…', opts: ['Only inputs', 'Outcome labels', 'More GPUs', 'A larger cache'], a: 1, why: 'The input–outcome link.' },
    { q: 'With 1 million rows the KS test flags a tiny shift. Best response?', opts: ['Retrain now', 'Check the size of the change with PSI', 'Ignore all drift forever', 'Delete the feature'], a: 1, why: 'Large samples make everything “significant”.' },
    { q: 'Drift appears and no labels exist yet. Safest action?', opts: ['Retrain automatically', 'Investigate and retrain with approval', 'Turn off monitoring', 'Roll back the database'], a: 1, why: 'Drift can also be a broken pipeline.' },
  ],
  exercise: {
    task: ['Write <code>psi_from_shares(ref, cur)</code>: given two lists of bucket shares, return Σ (cur − ref) × ln((cur + ε) ÷ (ref + ε)) with ε = 0.0001.'],
    starter: `import math


def psi_from_shares(ref, cur, eps=1e-4):
    pass


print(round(psi_from_shares([0.5, 0.3, 0.2], [0.5, 0.3, 0.2]), 4), round(psi_from_shares([0.6, 0.3, 0.1], [0.2, 0.3, 0.5]), 3))`,
    check: `assert abs(psi_from_shares([0.5, 0.3, 0.2], [0.5, 0.3, 0.2])) < 1e-9
assert abs(psi_from_shares([0.6, 0.3, 0.1], [0.2, 0.3, 0.5]) - 1.083) < 0.01
assert psi_from_shares([0.5, 0.5], [0.4, 0.6]) > 0`,
    solution: `import math


def psi_from_shares(ref, cur, eps=1e-4):
    return sum((c - r) * math.log((c + eps) / (r + eps)) for r, c in zip(ref, cur))


print(round(psi_from_shares([0.5, 0.3, 0.2], [0.5, 0.3, 0.2]), 4), round(psi_from_shares([0.6, 0.3, 0.1], [0.2, 0.3, 0.5]), 3))`,
    hint: 'Loop over zip(ref, cur) and add (c − r) * math.log((c + eps) / (r + eps)).',
  },
};

// ===================================================================== P9.15
const l15 = {
  id: 'p9-15', title: 'LLMOps: prompts, versions and observability', time: '40 minutes',
  sub: 'For an LLM feature, the prompt is part of the program. A one-line edit can change answers, cost and safety. This lesson treats prompts like code: every version has an id and a history, every version is evaluated on the same test set for quality and cost, production loads a named alias, and a bad edit is caught by a gate or rolled back in seconds. It uses the MLflow Prompt Registry and builds on tracing from P8.13.',
  plain: 'A restaurant’s recipe card is not changed by whoever is at the stove. New versions are written down, tasted by the head chef against the standard dishes, priced, and only then pinned up as “today’s recipe”. If a new version turns out too expensive, the old card goes back up in a minute.',
  terms: [
    ['Prompt version', 'One saved, immutable text of a prompt, with an id and a commit message.'],
    ['Prompt registry', 'A store of prompt versions with aliases (MLflow, Langfuse, PromptLayer and others).'],
    ['Alias (label)', 'A name such as “production” that points to one version and can be moved.'],
    ['Evaluation suite', 'A fixed set of questions with checks run against every prompt version (P8.14).'],
    ['Token cost', 'Input plus output tokens × price; longer prompts and answers cost more.'],
    ['LLM observability', 'Traces of every call with prompt version, tokens, latency and cost (P8.13).'],
  ],
  learn: ['Version prompts with ids, history and diffs', 'Evaluate every prompt version for quality and cost before it reaches production', 'Serve prompts by alias from the MLflow Prompt Registry and roll back in seconds'],
  legend: [[DATA, 'prompt version'], [SIGNAL, 'evaluation'], [GOOD, 'production'], [BAD, 'blocked'], [MODEL, 'LLM']],
  steps: [
    {
      lv: 'f', t: 'A prompt edit is a code change', b: ['Someone edited the support prompt in production: “answer briefly” became “answer in detail, list every related policy and offer three alternatives”. Nobody reviewed it.', 'Answers got three times longer, so the LLM bill tripled overnight. In Phase 8 we built the agent; here we stop this from happening.'],
      n: 'One unreviewed sentence, three times the cost.',
      s: mg(row('e', ['“answer\nbriefly”', '“answer in\ndetail, list\neverything”', 'bill × 3'], { x: 0, y: 0, dx: 3.4, c: 'blue', w: 2.8, d: 1.8, top: 1, fs: 10.5 }), { e1: { c: 'amber' }, e2: { c: 'coral' } }, {}),
    },
    {
      lv: 'f', t: 'Give every version an id and keep the history', b: ['Each saved prompt text gets an id (a hash or a number) and a note about why it changed. Old versions are never overwritten, and a diff shows exactly what changed.', 'Now “which prompt answered this customer?” has an answer.'],
      n: 'Versions with ids and notes.',
      clear: true,
      s: mg(row('v', ['v1\nbrief', 'v2\nbrief + cite', 'v3\nin detail'], { x: 0, y: 0, dx: 3.2, c: 'blue', w: 2.6, d: 1.6, top: 1, fs: 10.5 }), {}, {}),
    },
    {
      lv: 'i', t: 'Evaluate every version the same way', b: ['Run each version on the same evaluation suite and record correctness, whether it cites the policy source, and tokens per chat. v1 and v2 are both correct; v2 also cites sources. v3 is correct too but costs 3.3 times more than v2.', 'Quality and cost are measured together, before release.'],
      n: 'Quality and cost per version.',
      clear: true,
      s: mg(bars('t', [21, 27, 90].map((v) => v / 22 + 0.2), { x: 0, y: 0, dx: 2.2, c: 'blue', w: 1.3, d: 1.3, labels: ['v1: 21 tokens', 'v2: 27 + cites', 'v3: 90 tokens'] }), { t1: { c: 'green' }, t2: { c: 'coral' } }),
    },
    {
      lv: 'i', t: 'Production points to an alias', b: ['The app never contains the prompt text. It loads “order-help@production”. Moving the alias from v1 to v2 changes what customers get without a deploy, and every change is recorded.', 'A gate in CI (P9.11) refuses to move the alias if quality drops or cost per chat rises beyond a budget.'],
      n: 'The app reads the alias; the alias points to a version.',
      clear: true,
      s: {
        a: Tl('app loads\norder-help\n@production', 0, 1.4, { top: 1, c: 'green', w: 3.0, d: 1.8, fs: 10 }),
        v2: B('v2', 5.6, 0.2, { c: 'green', w: 1.6, d: 1.2, h: 0.7, fs: 11 }),
        v3: B('v3', 5.6, 3.2, { c: 'coral', w: 1.6, d: 1.2, h: 0.7, fs: 11 }),
        g: T('gate: v3 blocked\n(cost × 3.3)', 9.0, 3.6, { z: 0.1, fs: 10.5, b: 1, c: 'coral' }),
      },
      l: { a: L('a', 'v2', { flow: 1, c: 'green' }), b: L('a', 'v3', { dash: 1, c: 'coral' }) },
    },
    {
      lv: 'a', t: 'Trace every call with its prompt version', b: ['Each LLM call is traced with the prompt version, model, tokens, latency and cost (P8.13). A dashboard shows cost per conversation by version; an alert fires if it jumps.', 'When a bad version slips through, the trace says which one, and moving the alias back is the rollback.'],
      n: 'Version-tagged traces feed cost alerts.',
      clear: true,
      s: {
        c: B('LLM call\nprompt v2', 0, 1.4, { c: 'violet', w: 2.8, d: 1.6, h: 0.9, fs: 10 }),
        t: Tl('trace: version,\ntokens, latency,\ncost', 4.8, 1.4, { top: 1, c: 'amber', w: 3.2, d: 1.8, fs: 10 }),
        d: Tl('alert: cost per\nchat × 2 in 1 h', 10.0, 1.4, { top: 1, c: 'coral', w: 3.0, d: 1.6, fs: 10 }),
      },
      l: { a: L('c', 't', { flow: 1 }), b: L('t', 'd', { flow: 1 }) },
    },
    {
      lv: 'a', t: 'What LLMOps adds to MLOps', b: ['The model may belong to a provider and change under you, so pin model versions and re-run evaluations when they change. Prompts, retrieval settings and tools all count as versions to track.', 'Safety checks (P8.08 guardrails) and cost budgets become release gates, just like accuracy.'],
      n: 'Everything that changes behaviour is versioned.',
      clear: true,
      s: mg(row('x', ['prompt\nversion', 'model\nversion', 'retrieval\nsettings', 'tools'], { x: 0, y: 0, dx: 3.0, c: 'blue', w: 2.4, d: 1.5, top: 1, fs: 10.5 }), { x1: { c: 'violet' } }, {
        g: T('all evaluated before release', 4.4, 3.4, { z: 0.1, fs: 11.5, b: 1, c: 'green' }),
      }),
    },
  ],
  math: {
    blocks: [
      { h: 'Cost per conversation', f: 'cost = (input tokens × input price + output tokens × output price) × turns' },
      { h: 'Monthly impact', f: 'Δcost per month = Δcost per chat × chats per month' },
      { h: 'Release gate', f: 'ship if quality ≥ baseline and cost ≤ budget' },
    ],
    example: {
      intro: 'v2 costs ₹1.64 per 1,000 chats and v3 ₹5.38 (stand-in prices); ShopSense expects 3 million chats in sale month.',
      steps: ['Difference per 1,000 chats: 5.38 − 1.64 = ₹3.74.', '3 million chats = 3,000 × 1,000: 3,000 × 3.74 = <b>₹11,220</b> extra for the month.', 'Correctness is the same, so the gate blocks v3.'],
    },
  },
  code: {
    scratch: { why: 'Saves prompt versions under a content hash with a note, and prints a diff between them: the core of any prompt registry.', src: `import hashlib, difflib

# A prompt is code: give every version an id, keep the history, and look at the diff before shipping
versions = {}
def save(text, note):
    vid = hashlib.sha1(text.encode()).hexdigest()[:7]
    versions[vid] = {"text": text, "note": note}
    return vid

v1 = save("You are ShopSense support. Answer briefly. Use the policy.", "first version")
v2 = save("You are ShopSense support. Answer in detail, list every related policy and offer three alternatives.", "edited in production by hand")
print("versions:", {k: v["note"] for k, v in versions.items()})
for line in difflib.ndiff([versions[v1]["text"]], [versions[v2]["text"]]):
    if line[0] in "+-":
        print(line[:100])
print("words:", len(versions[v1]["text"].split()), "->", len(versions[v2]["text"].split()), "| longer instructions usually mean longer, costlier answers")` },
    library: { why: 'A small prompt registry with a production label, an evaluation suite that scores every version for correctness, citations and token cost, and a gate that blocks the expensive edit.', src: `import re

# A prompt registry with labels, an evaluation suite per version, and cost per version
REGISTRY = {}
LABELS = {}


def register(name, text):
    v = len(REGISTRY.get(name, [])) + 1
    REGISTRY.setdefault(name, []).append({"v": v, "text": text})
    return v


def fake_llm(prompt, question):                     # stand-in model: obeys "briefly" / "in detail" and policy hints
    detail = "in detail" in prompt
    answer = "Silk sarees can be exchanged within 7 days of delivery." if "silk" in question.lower() else "Cotton items: 30 days."
    if detail:
        answer += " You may also consider store credit, a different size, or contacting support. Refunds take 5-7 days. " * 3
    if "cite" in prompt:
        answer += " [returns-v2]"
    return answer


SUITE = [("Can I exchange a silk saree?", "7 days"), ("Can I return a cotton kurta?", "30 days")]


def evaluate(name, v, price_per_1k_tokens=0.06):
    text = REGISTRY[name][v - 1]["text"]
    answers = [fake_llm(text, q) for q, _ in SUITE]
    correct = sum(must in a for a, (_, must) in zip(answers, SUITE)) / len(SUITE)
    tokens = sum(len(a.split()) * 1.3 + len(text.split()) * 1.3 for a in answers) / len(SUITE)
    cites = sum("[returns-v2]" in a for a in answers) / len(SUITE)
    return {"version": v, "correct": correct, "cites_source": cites, "tokens": round(tokens), "rs_per_1k_chats": round(tokens * price_per_1k_tokens, 2)}


register("order-help", "You are ShopSense support. Answer briefly using the policy.")
register("order-help", "You are ShopSense support. Answer briefly using the policy and cite the source.")
register("order-help", "You are ShopSense support. Answer in detail and list every related policy and alternative.")
results = [evaluate("order-help", v) for v in (1, 2, 3)]
for r in results:
    print(r)
LABELS["order-help"] = {"production": 2}
print("production label ->", LABELS["order-help"])
bad = results[2]
print(f"v3 would cost {bad['rs_per_1k_chats'] / results[1]['rs_per_1k_chats']:.1f}x more per chat for no gain in correctness: blocked by the gate")` },
    prod: { colab: true, why: 'The MLflow Prompt Registry: register two versions, point the “production” alias at one, evaluate each version and log quality and cost as runs, then serve by alias. Uses OpenAI when OPENAI_API_KEY is set, a stand-in model otherwise.', src: `import json, logging, os, tempfile, warnings
os.environ["MLFLOW_DISABLE_AGENT_HINT"] = "1"
logging.getLogger("mlflow").setLevel(logging.ERROR); warnings.filterwarnings("ignore")
import mlflow

mlflow.set_tracking_uri(f"sqlite:///{tempfile.mkdtemp()}/mlflow.db")
mlflow.set_experiment("order-help-prompts")

# 1. Prompts versioned in the MLflow Prompt Registry, with an alias for production
for text, msg in [("You are ShopSense support. Answer briefly using the policy. Question: {{question}}", "v1"),
                  ("You are ShopSense support. Answer briefly using the policy and cite the source. Question: {{question}}", "v2: cite sources")]:
    mlflow.genai.register_prompt(name="order-help", template=text, commit_message=msg)
mlflow.genai.set_prompt_alias("order-help", alias="production", version=2)


def llm(prompt_text):                                   # real model with a key, stand-in otherwise
    key = os.environ.get("OPENAI_API_KEY")
    if key:
        from openai import OpenAI
        r = OpenAI(api_key=key).chat.completions.create(model="gpt-4o-mini", temperature=0, messages=[{"role": "user", "content": prompt_text}])
        return r.choices[0].message.content, r.usage.total_tokens
    ans = ("Silk sarees can be exchanged within 7 days of delivery" if "silk" in prompt_text else "Cotton items can be returned within 30 days")
    ans += " [returns-v2]." if "cite" in prompt_text else "."
    return ans, len(prompt_text.split()) + len(ans.split())


# 2. Evaluate every version on the same suite and log quality and cost as runs
SUITE = [("Can I exchange a silk saree?", "7 days"), ("Can I return a cotton kurta?", "30 days")]
for v in (1, 2):
    p = mlflow.genai.load_prompt(f"prompts:/order-help/{v}")
    with mlflow.start_run(run_name=f"order-help v{v}"):
        outs = [llm(p.format(question=q)) for q, _ in SUITE]
        correct = sum(must in a for (a, _), (_, must) in zip(outs, SUITE)) / len(SUITE)
        cites = sum("[returns-v2]" in a for a, _ in outs) / len(SUITE)
        mlflow.log_params({"prompt_version": v})
        mlflow.log_metrics({"correct": correct, "cites_source": cites, "tokens_per_chat": sum(t for _, t in outs) / len(SUITE)})
runs = mlflow.search_runs(order_by=["params.prompt_version"])
print(runs[["params.prompt_version", "metrics.correct", "metrics.cites_source", "metrics.tokens_per_chat"]].to_string(index=False))

# 3. The app always loads the production alias; changing prompts needs no deploy, and every change is versioned
prod = mlflow.genai.load_prompt("prompts:/order-help@production")
print("serving prompt version", prod.version, "->", prod.format(question="Can I exchange a silk saree?"))` },
  },
  industry: {
    when: ['Any product feature built on an LLM, from the first version in production.'],
    baseline: 'Prompts in a registry with versions, aliases and commit messages; an evaluation suite for quality, safety and cost run in CI; model versions pinned; every call traced with prompt version, tokens and cost; cost alerts; rollback by moving the alias.',
    tools: ['MLflow Prompt Registry and tracing', 'Langfuse, LangSmith, PromptLayer, Arize Phoenix', 'OpenTelemetry for traces (P8.13)'],
    tradeoffs: ['Prompts outside the code ship fast but need their own review and gates.', 'Bigger evaluation suites catch more but slow every change.'],
    failures: ['Prompts edited directly in production.', 'Provider model updated silently and nobody re-ran evaluations.', 'No cost per version, so a cost spike is found on the monthly bill.'],
    shopsense: 'ShopSense stores the assistant’s prompts in a registry; a production edit that doubled tokens before the sale was caught within an hour by a cost alert and rolled back by moving the alias.',
    interview: [
      ['How do you manage prompts in production?', 'Version them in a registry, evaluate each version for quality, safety and cost, serve by alias, trace calls with the version, and roll back by moving the alias.'],
      ['What is different about LLMOps compared with MLOps?', 'Prompts and provider models are extra versioned parts, quality is harder to measure, and token cost is a first-class metric.'],
    ],
  },
  quiz: [
    { q: 'Why should production load a prompt by alias?', opts: ['It is faster', 'Changes are versioned and reversible without a deploy', 'Aliases are free', 'It hides the prompt from users'], a: 1, why: 'Move the alias to roll back.' },
    { q: 'A new prompt is equally correct but 3× longer answers. The gate should…', opts: ['Ship it', 'Block it on cost', 'Delete v1', 'Ignore cost'], a: 1, why: 'Same quality, much higher cost.' },
    { q: 'What should every LLM trace record?', opts: ['Only the answer', 'Prompt version, model, tokens, latency, cost', 'The user’s password', 'Nothing'], a: 1, why: 'Debugging and cost alerts.' },
    { q: 'The provider updated its model. You should…', opts: ['Do nothing', 'Re-run the evaluation suite', 'Rewrite the app', 'Disable tracing'], a: 1, why: 'Behaviour may change.' },
    { q: 'Rollback of a bad prompt version is…', opts: ['Rebuilding the container', 'Moving the alias back', 'Retraining the model', 'Restarting the cluster'], a: 1, why: 'Seconds, recorded.' },
  ],
  exercise: {
    task: ['Write <code>pick_prompt(results, min_correct=1.0)</code>: from a list of dicts with <code>version</code>, <code>correct</code> and <code>tokens</code>, return the version with the fewest tokens among those with <code>correct ≥ min_correct</code>, or <code>None</code> if none qualify.'],
    starter: `def pick_prompt(results, min_correct=1.0):
    pass


print(pick_prompt([{"version": 1, "correct": 1.0, "tokens": 40}, {"version": 2, "correct": 1.0, "tokens": 44}, {"version": 3, "correct": 0.5, "tokens": 20}]))`,
    check: `R = [{"version": 1, "correct": 1.0, "tokens": 40}, {"version": 2, "correct": 1.0, "tokens": 44}, {"version": 3, "correct": 0.5, "tokens": 20}]
assert pick_prompt(R) == 1
assert pick_prompt(R, 0.5) == 3
assert pick_prompt([{"version": 1, "correct": 0.2, "tokens": 5}]) is None`,
    solution: `def pick_prompt(results, min_correct=1.0):
    ok = [r for r in results if r["correct"] >= min_correct]
    return min(ok, key=lambda r: r["tokens"])["version"] if ok else None


print(pick_prompt([{"version": 1, "correct": 1.0, "tokens": 40}, {"version": 2, "correct": 1.0, "tokens": 44}, {"version": 3, "correct": 0.5, "tokens": 20}]))`,
    hint: 'Filter first, then use min(..., key=lambda r: r["tokens"]).',
  },
};

// ===================================================================== P9.16
const l16 = {
  id: 'p9-16', title: 'Load testing and capacity planning', time: '40 minutes',
  sub: 'A service that is fast for one user can collapse at sale-day traffic. This lesson explains why response time explodes as a server nears full, runs a ramp test to find the breaking point, plans capacity with headroom and Little’s law, and load-tests a real HTTP service with an async client. Locust is shown for full-size tests from another machine.',
  plain: 'Before Diwali, a sweet shop does a trial run: friends crowd in as customers, faster and faster, to find out how many the counter can serve before the queue goes out the door. Then the owner plans counters for the expected crowd plus extra, because a counter that is busy every second has no slack when a big order arrives.',
  terms: [
    ['Load test', 'Sending realistic traffic at increasing rates to measure latency and errors.'],
    ['Breaking point', 'The traffic level where latency or errors cross the target.'],
    ['Utilisation', 'The share of time a worker is busy; above about 70–80%, queues grow fast.'],
    ['Little’s law', 'Requests in the system = arrival rate × time each spends in it (L = λW).'],
    ['Headroom', 'Spare capacity kept for spikes, slow requests and a lost machine.'],
    ['Locust', 'An open-source load-testing tool where simulated users are written in Python.'],
  ],
  learn: ['Explain why latency rises sharply near full utilisation', 'Run a ramp test and find the breaking point', 'Plan workers for a peak with headroom, and load-test a real HTTP service'],
  legend: [[DATA, 'traffic'], [SIGNAL, 'latency'], [GOOD, 'within target'], [BAD, 'over target'], [MODEL, 'service']],
  steps: [
    {
      lv: 'f', t: 'Fast for one is not fast for many', b: ['One request takes 20 ms, so a worker can serve 50 per second. At 25 per second the average response is 40 ms. At 49.5 per second it is 2 seconds, although each request still needs only 20 ms of work.', 'The extra time is waiting in the queue.'],
      n: 'Waiting time explodes as the worker fills up.',
      s: mg(bars('q', [25, 40, 100, 200, 500, 2000].map((v) => Math.log10(v) * 1.5 - 1.6), { x: 0, y: 0, dx: 1.8, c: 'green', w: 1.1, d: 1.1, labels: ['20%', '50%', '80%', '90%', '96%', '99%'] }), { q3: { c: 'amber' }, q4: { c: 'coral' }, q5: { c: 'coral' } }, {
        t: T('busy share → response time', 3.0, -3.2, { z: 0.1, fs: 11.5, b: 1, c: 'amber' }),
      }),
    },
    {
      lv: 'f', t: 'A load test is a rehearsal', b: ['Before the sale, send fake traffic at the service: 40 requests per second, then 80, 120 and more. At each step record p50 and p95 latency and the error rate.', 'Test against a copy of production (staging), never by surprising the real one.'],
      n: 'Ramp up traffic step by step and measure.',
      clear: true,
      s: mg(row('r', ['40\nreq/s', '80', '120', '140', '150', '170'], { x: 0, y: 0, dx: 2.0, c: 'blue', w: 1.6, d: 1.2, top: 1, fs: 10.5 }), { r4: { c: 'amber' }, r5: { c: 'coral' } }, {}),
    },
    {
      lv: 'i', t: 'Find the breaking point', b: ['Against 4 workers (about 37 requests per second each), p95 stays under 100 ms up to 120 req/s, reaches 225 ms at 140, 570 ms at 150, and at 170 more than half the requests time out.', 'Pure capacity is about 4 × 37 = 148 req/s, and the p95 target breaks at 150. Latency degrades well before 100% busy, so plan to stay far below it.'],
      n: 'p95 latency per traffic step (log scale).',
      clear: true,
      s: mg(bars('b', [49, 52, 87, 225, 570, 4147].map((v) => Math.log10(v) * 1.5 - 1.8), { x: 0, y: 0, dx: 1.8, c: 'green', w: 1.1, d: 1.1, labels: ['40', '80', '120', '140', '150', '170'] }), { b3: { c: 'amber' }, b4: { c: 'coral' }, b5: { c: 'coral' } }, {
        t: T('target p95 < 300 ms', 3.0, -3.4, { z: 0.1, fs: 11.5, b: 1, c: 'coral' }),
      }),
    },
    {
      lv: 'i', t: 'Plan capacity with headroom', b: ['The sale peak is forecast at 640 req/s. Running each worker at most 60% busy leaves room for spikes and a lost node: 640 ÷ (37 × 0.6) = 28.8, so 29 workers. The simulation at that size gives p95 48 ms with no timeouts.', 'The autoscaler (P9.08) adds workers, but its minimum must already cover the first minutes of the peak.'],
      n: 'Peak ÷ (capacity per worker × max busy share).',
      clear: true,
      s: {
        p: Tl('peak\n640 req/s', 0, 1.4, { top: 1, c: 'blue', w: 2.6, d: 1.6, fs: 10.5 }),
        c: Tl('per worker\n37 req/s\n× 60% busy', 4.4, 1.4, { top: 1, c: 'amber', w: 3.0, d: 1.8, fs: 10 }),
        w: Tl('29 workers\np95 48 ms', 9.4, 1.4, { top: 1, c: 'green', w: 2.8, d: 1.6, fs: 10.5 }),
      },
      l: { a: L('p', 'c', { flow: 1 }), b: L('c', 'w', { flow: 1 }) },
    },
    {
      lv: 'a', t: 'Little’s law checks your numbers', b: ['L = λ × W: requests in flight = arrival rate × time in system. At 640 req/s and 50 ms, 32 requests are in flight at any moment; with 29 workers that is about one each, so queues stay short.', 'If W grows to 2 s at the same rate, 1,280 requests pile up: memory, connections and timeouts follow.'],
      n: 'In flight = rate × time.',
      clear: true,
      s: mg(row('l', ['λ = 640/s', 'W = 0.05 s', 'L = 32\nin flight'], { x: 0, y: 0, dx: 3.4, c: 'blue', w: 2.8, d: 1.6, top: 1, fs: 10.5 }), { l1: { c: 'amber' }, l2: { c: 'green' } }, {}),
    },
    {
      lv: 'a', t: 'Test the real service, then at full size', b: ['In Colab, an async client ramps 5, 20 and 60 simulated users against a real FastAPI server and measures throughput and p95. For sale-size tests, run Locust from separate machines against staging, for 10 minutes or more, with realistic think time.', 'Test dependencies too: the feature store or LLM provider is often the real limit.'],
      n: 'Local async test, then Locust at scale.',
      clear: true,
      s: {
        u: Tl('Locust users\n(other machines)', 0, 1.4, { top: 1, c: 'blue', w: 3.0, d: 1.6, fs: 10 }),
        s: B('staging\nservice', 5.0, 1.4, { c: 'violet', w: 2.6, d: 1.6, h: 0.9, fs: 10 }),
        d: Cy('feature store,\nLLM provider', 10.0, 2.0, { c: 'amber', r: 1.3, h: 1.1, fs: 9.5 }),
      },
      l: { a: L('u', 's', { flow: 1 }), b: L('s', 'd', { flow: 1 }) },
    },
  ],
  math: {
    blocks: [
      { h: 'Single-queue response time', f: 'W = S ÷ (1 − ρ), with S the service time and ρ = λS the utilisation' },
      { h: 'Little’s law', f: 'L = λ · W' },
      { h: 'Workers needed', f: 'n = ⌈ peak ÷ (capacity per worker × max utilisation) ⌉' },
    ],
    example: {
      intro: 'Service time 20 ms; traffic 40 req/s on one worker.',
      steps: ['ρ = 40 × 0.02 = 0.8 (80% busy).', 'W = 20 ÷ (1 − 0.8) = <b>100 ms</b>, five times the work time.', 'At 45 req/s: ρ = 0.9, W = 200 ms. Ten percent more traffic doubled the response time.'],
    },
  },
  code: {
    scratch: { why: 'The single-queue formula at rising traffic: see the response time stay flat, then explode as the worker nears 100% busy.', src: `# Waiting time explodes as a server gets close to full (a single-queue model)
SERVICE_MS = 20                               # one request takes 20 ms, so the server can do 50 per second
for rps in (10, 25, 40, 45, 48, 49.5):
    utilisation = rps * SERVICE_MS / 1000
    wait = SERVICE_MS / (1 - utilisation)      # average time in system for a simple M/M/1 queue
    print(f"{rps:5} req/s  busy {utilisation:4.0%}  average response {wait:6.0f} ms")
print("going from 80% to 99% busy makes responses 20 times slower: always keep headroom")` },
    library: { why: 'A discrete-event simulation of 4 workers under a ramp test (p50, p95, timeouts per step and the breaking point), then a capacity plan for the 640 req/s sale peak checked by simulation.', src: `import heapq
import numpy as np

rng = np.random.default_rng(1)


def load_test(rps, workers, seconds=30, service_ms=25):
    """Simulate a service with \`workers\` parallel workers; returns p50/p95 latency and the share of requests timing out (> 2 s)."""
    arrivals = np.cumsum(rng.exponential(1 / rps, int(rps * seconds)))
    free = [0.0] * workers
    lat = []
    for t in arrivals:
        start = max(t, heapq.heappop(free))
        dur = rng.lognormal(np.log(service_ms / 1000), 0.4)
        heapq.heappush(free, start + dur)
        lat.append(start + dur - t)
    lat = np.array(lat)
    return np.percentile(lat, 50) * 1000, np.percentile(lat, 95) * 1000, np.mean(lat > 2)


print("ramp test against 4 workers (each handles ~37 requests/s):")
for rps in (40, 80, 120, 140, 150, 170):
    p50, p95, to = load_test(rps, 4)
    flag = "  <- breaking point" if p95 > 300 and to < 0.5 else ""
    print(f"  {rps:4} req/s  p50 {p50:6.0f} ms  p95 {p95:7.0f} ms  timeouts {to:5.1%}{flag}")

peak, per_worker, headroom = 640, 37, 0.6               # sale peak, capacity per worker, run at <= 60% busy
need = int(np.ceil(peak / (per_worker * headroom)))
p50, p95, to = load_test(peak, need)
print(f"\\nsale plan: {peak} req/s at <= 60% busy needs {need} workers -> simulated p95 {p95:.0f} ms, timeouts {to:.1%}")` },
    prod: { colab: true, why: 'A real FastAPI server on a background thread and an httpx async load generator ramping 5, 20 and 60 users, reporting throughput and p95; then a Locust file and command for full-size tests. Numbers vary with the machine.', src: `import asyncio, socket, threading, time
import httpx, numpy as np, uvicorn
from fastapi import FastAPI

app = FastAPI()


@app.get("/v1/predict")
async def predict(price: float, size_issue: int):
    await asyncio.sleep(0.02)                              # stands in for 20 ms of feature lookup and model work
    return {"return_risk": round(1 / (1 + np.exp(-(1.8 * size_issue - 1.2))), 3)}


sock = socket.socket(); sock.bind(("127.0.0.1", 0)); port = sock.getsockname()[1]; sock.close()
server = uvicorn.Server(uvicorn.Config(app, host="127.0.0.1", port=port, log_level="error"))
threading.Thread(target=server.run, daemon=True).start()
while not server.started:
    time.sleep(0.05)


async def run_stage(users, seconds=3):
    lat, errors = [], 0
    async with httpx.AsyncClient(base_url=f"http://127.0.0.1:{port}", timeout=2.0) as c:
        async def user():
            nonlocal errors
            end = time.perf_counter() + seconds
            while time.perf_counter() < end:
                t = time.perf_counter()
                try:
                    r = await c.get("/v1/predict", params={"price": 1899, "size_issue": 1}); r.raise_for_status()
                    lat.append((time.perf_counter() - t) * 1000)
                except Exception:
                    errors += 1
        await asyncio.gather(*[user() for _ in range(users)])
    return len(lat) / seconds, np.percentile(lat, 50), np.percentile(lat, 95), errors


def run(coro):
    try:
        asyncio.get_running_loop()
    except RuntimeError:
        return asyncio.run(coro)
    import concurrent.futures
    with concurrent.futures.ThreadPoolExecutor(1) as pool:
        return pool.submit(asyncio.run, coro).result()


print("ramp test against a real HTTP server (one process):")
for users in (5, 20, 60):
    rps, p50, p95, err = run(run_stage(users))
    print(f"  {users:3} users -> {rps:6.0f} req/s  p50 {p50:5.0f} ms  p95 {p95:5.0f} ms  errors {err}")
server.should_exit = True

LOCUSTFILE = '''from locust import HttpUser, task, between
class Shopper(HttpUser):
    wait_time = between(0.5, 2)
    @task
    def predict(self):
        self.client.get("/v1/predict", params={"price": 1899, "size_issue": 1})'''
print("\\nfor bigger tests use Locust from another machine:\\n" + LOCUSTFILE)
print("locust -f locustfile.py --host https://staging.shopsense.example --users 2000 --spawn-rate 50 --headless -t 10m")` },
  },
  industry: {
    when: ['Before launches, big sales and major releases, and regularly as traffic grows.'],
    baseline: 'Ramp and soak tests against staging with realistic traffic mix; p95/p99 and errors per step; breaking point recorded; capacity planned at 50–70% utilisation for the forecast peak; autoscaler minimums set for the first minutes; dependencies tested.',
    tools: ['Locust, k6, JMeter, Gatling', 'httpx/asyncio for quick tests', 'Grafana dashboards during tests (P9.13)'],
    tradeoffs: ['More headroom costs money every hour; less headroom risks an outage at the peak.', 'Synthetic traffic is controllable but may miss real user patterns.'],
    failures: ['Testing a single endpoint with identical requests (all cache hits).', 'Running the load generator on the same machine as the service.', 'Ignoring a slow dependency until the sale.'],
    shopsense: 'ShopSense load-tests at 3× and 5× the forecast peak two weeks before the sale; the first 3× test failed at the feature store, not the model, which led to its cache and a higher autoscaler minimum.',
    interview: [
      ['Why does latency rise sharply near full utilisation?', 'Requests wait in a queue; the waiting time grows like 1 ÷ (1 − utilisation), so it explodes near 100%.'],
      ['How would you plan capacity for a sale?', 'Forecast the peak, measure capacity per worker with a load test, divide by a safe utilisation (about 60%), and set autoscaler minimums to cover the start.'],
    ],
  },
  quiz: [
    { q: 'Service time 20 ms at 90% utilisation: average response?', opts: ['22 ms', '200 ms', '20 ms', '2 s'], a: 1, why: '20 ÷ (1 − 0.9).' },
    { q: 'Little’s law: 200 req/s, 0.1 s each. Requests in flight?', opts: ['2', '20', '200', '2,000'], a: 1, why: 'L = λW.' },
    { q: 'Peak 300 req/s, 50 per worker, max 60% busy. Workers?', opts: ['6', '10', '5', '18'], a: 1, why: '300 ÷ 30.' },
    { q: 'Where should the load generator run?', opts: ['On the service machine', 'On separate machines', 'In the database', 'Nowhere'], a: 1, why: 'Otherwise it steals CPU from the service.' },
    { q: 'Why keep headroom?', opts: ['To waste money', 'For spikes, slow requests and a lost node', 'Kubernetes requires it', 'For logging'], a: 1, why: 'Slack absorbs surprises.' },
  ],
  exercise: {
    task: ['Write <code>workers_needed(peak_rps, per_worker_rps, max_busy=0.6)</code>: the smallest whole number of workers so that each runs at most <code>max_busy</code> of its capacity at the peak.'],
    starter: `import math


def workers_needed(peak_rps, per_worker_rps, max_busy=0.6):
    pass


print(workers_needed(640, 37), workers_needed(100, 50, 1.0))`,
    check: `assert workers_needed(640, 37) == 29
assert workers_needed(100, 50, 1.0) == 2
assert workers_needed(300, 50) == 10
assert workers_needed(1, 100) == 1`,
    solution: `import math


def workers_needed(peak_rps, per_worker_rps, max_busy=0.6):
    return math.ceil(peak_rps / (per_worker_rps * max_busy))


print(workers_needed(640, 37), workers_needed(100, 50, 1.0))`,
    hint: 'Divide the peak by per-worker capacity times max_busy and round up with math.ceil.',
  },
};

// ===================================================================== P9.17
const l17 = {
  id: 'p9-17', title: 'Caching, rate limits, latency and cost', time: '40 minutes',
  sub: 'The cheapest and fastest model call is the one you do not make. This lesson builds an exact cache, a semantic cache that reuses answers for questions with the same meaning (and shows where it goes wrong), a token-bucket rate limiter that protects the service from bursts, and a router that sends easy questions to a small model. A FastAPI service combines all three and reports cost over simulated sale traffic.',
  plain: 'During the festival rush the sweet shop packs the most-asked boxes in advance (cache), answers “do you have kaju katli?” the same way whether asked in English or Tamil (semantic cache), lets each customer order a few boxes at a time so one bulk buyer cannot empty the shelf (rate limit), and sends simple orders to the junior counter while the senior confectioner handles custom orders (routing).',
  terms: [
    ['Exact cache', 'Stores answers keyed by the exact (normalised) request.'],
    ['Semantic cache', 'Reuses an answer when a new question is similar enough in meaning to a cached one.'],
    ['Hit rate', 'The share of requests answered from the cache.'],
    ['Token bucket', 'A rate limiter: each user has a bucket of tokens refilled at a fixed rate; each request spends one.'],
    ['HTTP 429', '“Too Many Requests”: the response a rate limiter sends.'],
    ['Model routing', 'Choosing a small or large model per request by difficulty, to save cost (P8.15 cascades).'],
  ],
  learn: ['Add exact and semantic caches and choose a safe similarity threshold', 'Protect a service with a per-user token-bucket rate limit', 'Cut LLM cost with routing and estimate the monthly bill'],
  legend: [[DATA, 'request'], [GOOD, 'cache hit / allowed'], [BAD, 'blocked / miss'], [SIGNAL, 'small model'], [MODEL, 'large model']],
  steps: [
    {
      lv: 'f', t: 'The same question, asked again and again', b: ['In sale week thousands of shoppers ask “Can I exchange a silk saree?”. Calling the LLM for each costs money and seconds. An exact cache stores the answer the first time and returns it instantly after that.', 'Normalise first (lower case, trimmed spaces) so trivial differences still hit.'],
      n: 'The second identical question is answered from memory.',
      s: mg(row('c', ['Q1 → model', 'same Q →\ncache', 'new Q →\nmodel', 'same Q →\ncache'], { x: 0, y: 0, dx: 3.0, c: 'violet', w: 2.4, d: 1.5, top: 1, fs: 10 }), { c1: { c: 'green' }, c3: { c: 'green' } }, {}),
    },
    {
      lv: 'f', t: 'Same meaning, different words', b: ['“Is a silk saree exchange possible?” is the same question in other words. A semantic cache compares meaning (here word overlap; in production, embeddings) and reuses the answer when similarity is above a threshold.', 'Danger: “Can I exchange a silk saree after 10 days?” scores 0.82 but needs a different answer. Set the threshold from tests and never cache personal answers like order status.'],
      n: 'Similarity decides reuse, and can be wrong.',
      clear: true,
      s: mg(row('s', ['same meaning\n0.67 → reuse', 'after 10 days\n0.82 → wrong\nreuse!', 'order SS-4400\n→ never cache'], { x: 0, y: 0, dx: 3.6, c: 'green', w: 3.0, d: 1.8, top: 1, fs: 10 }), { s1: { c: 'coral' }, s2: { c: 'amber' } }, {}),
    },
    {
      lv: 'i', t: 'Rate limits protect everyone', b: ['A token bucket gives each user 5 tokens, refilled at 1 per second. A script firing 10 requests in one second gets 5 through and 5 HTTP 429 responses; a normal shopper never notices.', 'Without limits, one buggy client or bot can use the capacity planned for the whole sale.'],
      n: '10 requests in 1 second: 5 allowed, 5 refused.',
      clear: true,
      s: mg(row('k', ['✓', '✓', '✓', '✓', '✓', '✗', '✗', '✗', '✗', '✗'], { x: 0, y: 0, dx: 1.3, c: 'green', w: 1.0, d: 1.0, top: 1, fs: 12 }), { k5: { c: 'coral' }, k6: { c: 'coral' }, k7: { c: 'coral' }, k8: { c: 'coral' }, k9: { c: 'coral' } }, {
        t: T('bucket: 5 tokens, +1 per second', 4.0, 2.4, { z: 0.1, fs: 11.5, b: 1, c: 'amber' }),
      }),
    },
    {
      lv: 'i', t: 'Route easy questions to a small model', b: ['Of 100 assistant requests, 70 are order tracking and 20 simple policy questions; only 10 are complex complaints. Sending only the complex ones to the large model costs ₹2.10 instead of ₹12, 82% less.', 'Check quality on each route with the evaluation suite (P8.14) before switching.'],
      n: 'Cost of 100 requests: all large vs routed.',
      clear: true,
      s: mg(bars('r', [12, 2.1].map((v) => v / 3 + 0.3), { x: 0, y: 0, dx: 2.6, c: 'violet', w: 1.5, d: 1.5, labels: ['all large ₹12', 'routed ₹2.10'] }), { r1: { c: 'green' } }),
    },
    {
      lv: 'a', t: 'Put it together in the service', b: ['The FastAPI service checks the rate limit, normalises the question, picks a model with a simple router and looks up the cache. On 80 simulated sale requests it makes 12 model calls (68 cache hits) and costs ₹1.22 instead of ₹9.60.', 'In production the cache lives in Redis, shared by all pods, with an expiry so policy changes appear.'],
      n: 'Limit → normalise → route → cache → model.',
      clear: true,
      s: mg(row('p', ['rate\nlimit', 'normalise', 'router', 'cache', 'model'], { x: 0, y: 0, dx: 2.6, c: 'blue', w: 2.1, d: 1.4, top: 1, fs: 10.5 }), { p0: { c: 'coral' }, p2: { c: 'amber' }, p3: { c: 'green' }, p4: { c: 'violet' } }, {}),
    },
    {
      lv: 'a', t: 'Budget the bill before it arrives', b: ['Monthly cost = requests × (1 − hit rate) × (share large × price large + share small × price small). For 1 million requests with a 40% hit rate and 10% routed to the large model: about ₹12,600.', 'Set a budget per conversation (the project target is ₹1) and alert when the daily trend would exceed it.'],
      n: 'Cache and routing multiply their savings.',
      clear: true,
      s: mg(bars('m', [120000, 12600].map((v) => Math.log10(v) * 1.2 - 3.8), { x: 0, y: 0, dx: 2.8, c: 'coral', w: 1.6, d: 1.6, labels: ['no cache, all large ₹1.2 lakh', 'cache + routing ₹12,600'] }), { m1: { c: 'green' } }),
    },
  ],
  math: {
    blocks: [
      { h: 'Model calls', f: 'calls = requests × (1 − hit rate)' },
      { h: 'Monthly cost', f: 'cost = calls × (s<sub>large</sub> · p<sub>large</sub> + (1 − s<sub>large</sub>) · p<sub>small</sub>)' },
      { h: 'Token bucket', f: 'tokens(t) = min(capacity, tokens + rate × Δt); allow if tokens ≥ 1' },
    ],
    example: {
      intro: '1,000,000 requests a month, hit rate 40%, 10% to the large model at ₹0.12, the rest to the small model at ₹0.01.',
      steps: ['Model calls: 1,000,000 × 0.6 = 600,000.', 'Average price per call: 0.1 × 0.12 + 0.9 × 0.01 = ₹0.021.', 'Monthly cost: 600,000 × 0.021 = <b>₹12,600</b> (versus ₹1,20,000 with no cache, all large).'],
    },
  },
  code: {
    scratch: { why: 'An exact cache with normalisation in a dictionary: count how many model calls it saves.', src: `# An exact cache: the same question twice is answered from memory the second time
cache, calls = {}, 0


def answer(question):
    global calls
    key = question.strip().lower()
    if key in cache:
        return cache[key], "cache"
    calls += 1
    cache[key] = f"answer to '{key}'"
    return cache[key], "model"


for q in ["Can I exchange silk?", "can i exchange silk?", "What is the cotton return window?", "Can I exchange silk?"]:
    print(f"{q:36} -> {answer(q)[1]}")
print("model calls:", calls, "of 4 questions")` },
    library: { why: 'A semantic cache using word-overlap cosine similarity (and the question it gets wrong), a token-bucket rate limiter against a burst, and the cost of routing 100 requests.', src: `import math, time
from collections import Counter

# 1. Semantic cache: reuse an answer when a new question means the same thing
def vec(t): return Counter(w.strip("?.,!").lower() for w in t.split())
def cos(a, b):
    d = sum(a[w] * b[w] for w in a)
    return d / (math.sqrt(sum(v * v for v in a.values())) * math.sqrt(sum(v * v for v in b.values())) or 1)

semantic = []
def ask(q, threshold=0.6):
    v = vec(q)
    best = max(semantic, key=lambda e: cos(v, e[0]), default=None)
    if best and cos(v, best[0]) >= threshold:
        return "cache", round(cos(v, best[0]), 2)
    semantic.append((v, f"answer to {q}"))
    return "model", None

for q in ["Can I exchange a silk saree?", "Is a silk saree exchange possible?", "How long is the silk saree exchange window?",
          "Can I exchange a silk saree after 10 days?", "Where is my order SS-4400?"]:
    print(f"{q:46} -> {ask(q)}")
print("careful: 'after 10 days' is a different question; set the threshold from tests, and never cache personal answers")

# 2. Token bucket rate limit: each user gets 5 requests, refilled at 1 per second
class Bucket:
    def __init__(self, capacity=5, rate=1.0):
        self.cap, self.rate, self.tokens, self.t = capacity, rate, capacity, 0.0
    def allow(self, now):
        self.tokens = min(self.cap, self.tokens + (now - self.t) * self.rate); self.t = now
        if self.tokens >= 1:
            self.tokens -= 1; return True
        return False

b = Bucket()
burst = [b.allow(0.1 * i) for i in range(10)]                 # a script fires 10 requests in one second
print("\\nrate limit, 10 requests in 1 second:", "".join("✓" if a else "✗" for a in burst), "(429 Too Many Requests for the ✗)")

# 3. Routing: send easy questions to a small model, hard ones to a large one
PRICE = {"small": 0.01, "large": 0.12}                         # Rs per request (illustrative)
qs = ["track order"] * 70 + ["policy question"] * 20 + ["complex complaint"] * 10
route = lambda q: "large" if q == "complex complaint" else "small"
all_large = len(qs) * PRICE["large"]; routed = sum(PRICE[route(q)] for q in qs)
print(f"\\n100 requests: all large Rs {all_large:.2f} | routed Rs {routed:.2f} ({1 - routed / all_large:.0%} cheaper)")` },
    prod: { colab: true, why: 'A FastAPI endpoint with a per-user token bucket returning 429, a simple length-based router, and an LRU cache, measured over 80 simulated sale requests plus a bot burst. In production the cache would be Redis and the router a small classifier.', src: `import time
from functools import lru_cache
from fastapi import FastAPI, Header, HTTPException
from fastapi.testclient import TestClient

app = FastAPI()
COST = {"calls": {"small": 0, "large": 0}, "cache_hits": 0}
BUCKETS = {}
PRICE = {"small": 0.01, "large": 0.12}


def rate_limited(user, capacity=5, rate=1.0, now=None):
    now = now if now is not None else time.monotonic()
    tokens, t = BUCKETS.get(user, (capacity, now))
    tokens = min(capacity, tokens + (now - t) * rate)
    if tokens < 1:
        BUCKETS[user] = (tokens, now); return True
    BUCKETS[user] = (tokens - 1, now); return False


@lru_cache(maxsize=10_000)                                   # in production: Redis, shared by all pods, with expiry
def cached_answer(question: str, model: str):
    COST["calls"][model] += 1
    return f"[{model}] answer to: {question}"


@app.get("/v1/ask")
def ask(q: str, x_user: str = Header(default="anon")):
    if rate_limited(x_user):
        raise HTTPException(429, "too many requests: try again shortly")
    key = " ".join(q.lower().split())
    model = "large" if len(key.split()) > 12 else "small"     # simple router: long questions go to the large model
    before = sum(COST["calls"].values())
    ans = cached_answer(key, model)
    if sum(COST["calls"].values()) == before:
        COST["cache_hits"] += 1
    return {"answer": ans, "model": model}


c = TestClient(app)
traffic = ["Can I exchange a silk saree?"] * 40 + ["What is the cotton return window?"] * 30 + \\
          [f"My order SS-44{i:02d} arrived with a torn blouse piece and the wrong colour, what are all my options please?" for i in range(10)]
for i, q in enumerate(traffic):
    c.get("/v1/ask", params={"q": q}, headers={"x-user": f"user{i}"})
spent = sum(PRICE[m] * n for m, n in COST["calls"].items())
print(f"80 requests: {COST['cache_hits']} cache hits, model calls {COST['calls']}, cost Rs {spent:.2f} vs Rs {80 * PRICE['large']:.2f} uncached on the large model")
codes = [c.get("/v1/ask", params={"q": "hi"}, headers={"x-user": "bot-7"}).status_code for _ in range(8)]
print("a bot sending 8 requests at once gets:", codes)` },
  },
  industry: {
    when: ['Any high-traffic service, and every LLM feature where cost or latency matters.'],
    baseline: 'Exact caching with expiry; semantic caching only for public, non-personal answers with a tested threshold; per-user and global rate limits with clear 429 messages; routing by difficulty checked by evaluation; cost per conversation tracked with a budget alert.',
    tools: ['Redis (cache and rate-limit counters)', 'API gateways (Kong, Envoy, cloud gateways) for rate limits', 'GPTCache, LiteLLM, provider prompt caching'],
    tradeoffs: ['A lower semantic threshold saves more but returns wrong answers more often.', 'Strict rate limits protect capacity but may block legitimate bursts.'],
    failures: ['Caching personal answers and showing one customer another’s order.', 'Stale cached answers after a policy change (no expiry).', 'Routing to a small model without checking quality on that route.'],
    shopsense: 'ShopSense caches policy answers for 1 hour in Redis, never caches order-specific replies, limits each user to 5 requests per second, and routes order tracking to a small model, keeping assistant cost under ₹1 per conversation.',
    interview: [
      ['What are the risks of a semantic cache?', 'Similar-looking questions with different answers, and leaking personal answers; mitigate with tested thresholds, expiry and never caching personal data.'],
      ['How does a token-bucket rate limiter work?', 'Each client has a bucket refilled at a fixed rate up to a capacity; each request spends a token, and requests with no token get 429.'],
    ],
  },
  quiz: [
    { q: '1,000 requests, 60% hit rate. Model calls?', opts: ['600', '400', '1,000', '60'], a: 1, why: '1,000 × 0.4.' },
    { q: 'Which answer must never be cached across users?', opts: ['Return policy for silk', 'Status of order SS-4400', 'Store opening hours', 'Shipping zones'], a: 1, why: 'Personal data.' },
    { q: 'A rate limiter refuses a request with HTTP…', opts: ['200', '404', '429', '500'], a: 2, why: 'Too Many Requests.' },
    { q: 'Lowering the semantic-cache threshold…', opts: ['Gives fewer hits', 'Gives more hits and more wrong reuse', 'Has no effect', 'Removes rate limits'], a: 1, why: 'Looser matching.' },
    { q: 'Why give cached entries an expiry?', opts: ['To save memory only', 'So answers update after policy changes', 'Redis needs it', 'To slow requests'], a: 1, why: 'Stale answers are wrong answers.' },
  ],
  exercise: {
    task: ['Write <code>monthly_cost(requests, hit_rate, share_large, price_small, price_large)</code>: model calls are the requests not served from cache, and each call costs the large price for the share routed large and the small price otherwise.'],
    starter: `def monthly_cost(requests, hit_rate, share_large, price_small, price_large):
    pass


print(round(monthly_cost(1_000_000, 0.4, 0.1, 0.01, 0.12), 2))`,
    check: `assert abs(monthly_cost(1_000_000, 0.4, 0.1, 0.01, 0.12) - 12600) < 1e-6
assert monthly_cost(1000, 1.0, 0.5, 0.01, 0.12) == 0
assert abs(monthly_cost(100, 0, 1.0, 0.01, 0.12) - 12) < 1e-9`,
    solution: `def monthly_cost(requests, hit_rate, share_large, price_small, price_large):
    calls = requests * (1 - hit_rate)
    return calls * (share_large * price_large + (1 - share_large) * price_small)


print(round(monthly_cost(1_000_000, 0.4, 0.1, 0.01, 0.12), 2))`,
    hint: 'calls = requests × (1 − hit_rate); multiply by the weighted average price.',
  },
};

export default [l14, l15, l16, l17];
