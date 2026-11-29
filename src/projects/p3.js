// Phase 3 project: Review Insights and Semantic Search
import { B, Tl, O, T, Z, Cy, L } from '../kit.js';

const L1 = `import numpy as np

COLOURS = ["pink", "red", "green", "blue", "yellow", "white"]
FABRICS = {"silk": ["silk", "pattu"], "cotton": ["cotton", "paruthi"], "linen": ["linen", "linen"]}
PRODUCTS = {"saree": ["saree", "sari", "pudavai"], "kurta": ["kurta", "kurti", "kurta"], "bedsheet": ["bedsheet", "bed sheet", "bedspread"]}
EXTRAS = {"saree": ["with zari border", "for weddings", "with contrast blouse", "for daily wear"],
          "kurta": ["for office wear", "with straight cut", "with pockets", "for festivals"],
          "bedsheet": ["king size", "with two pillow covers", "floral print", "double bed"]}


def make_catalogue(n=600, seed=0):
    """Listings written by sellers in standard English words."""
    rng = np.random.default_rng(seed)
    rows = []
    for i in range(n):
        p = rng.choice(list(PRODUCTS)); c = rng.choice(COLOURS); f = rng.choice(list(FABRICS))
        rows.append({"id": i, "product": p, "colour": c, "fabric": f,
                     "title": f"{c} {f} {p} {rng.choice(EXTRAS[p])}"})
    return rows


def make_queries(catalogue, n=200, seed=1):
    """Shopper queries: often local words (pattu, pudavai, kurti), sometimes misspelt or code-mixed."""
    rng = np.random.default_rng(seed)
    out = []
    for _ in range(n):
        p = rng.choice(list(PRODUCTS)); c = rng.choice(COLOURS); f = rng.choice(list(FABRICS))
        local = rng.random() < 0.5
        pw = PRODUCTS[p][rng.integers(1, 3)] if local else p
        fw = FABRICS[f][1] if local else f
        words = [c, fw, pw]
        if rng.random() < 0.3:
            words.append(rng.choice(["semma", "under 2000", "for amma", "nice"]))
        relevant = {r["id"] for r in catalogue if (r["product"], r["colour"], r["fabric"]) == (p, c, f)}
        if relevant:
            out.append({"text": " ".join(words), "relevant": relevant, "local": bool(local)})
    return out


ASPECTS = {
    "colour": (["colour is rich", "colour semma", "lovely shade", "bright colour"], ["colour faded after wash", "colour different from photo", "colour mosam", "dull colour"]),
    "fabric": (["soft fabric", "pure silk feel", "good quality cloth", "fabric super"], ["rough fabric", "thin cloth", "stitching came loose", "fabric not soft"]),
    "delivery": (["fast delivery", "arrived early", "quick shipping", "delivery on time"], ["arrived late", "box was torn", "delivery very slow", "came after diwali"]),
    "completeness": (["blouse piece included", "all items received", "came with pillow covers", "nothing missing"], ["blouse piece missing", "pillow cover missing", "wrong size sent", "one piece short"]),
}
SARCASM = ["great, arrived after diwali", "wonderful, colour gone in one wash", "super fast delivery, only two weeks"]


def typo(text, rng):
    """Real reviews: doubled letters, dropped vowels, phone-keyboard slips ("semmaa", "colr", "delivry")."""
    out = []
    for w in text.split():
        if len(w) > 3 and rng.random() < 0.5:
            i = rng.integers(1, len(w) - 1)
            w = w[:i] + w[i] + w[i:] if rng.random() < 0.5 else w[:i] + w[i + 1:]
        out.append(w)
    return " ".join(out)


def make_reviews(n=2000, seed=2, next_month=False):
    """Each review mentions 1-2 aspects. next_month=True adds what real new reviews bring:
    misspellings and Tanglish spelling variants, plus some sarcasm."""
    rng = np.random.default_rng(seed)
    rows = []
    for _ in range(n):
        if next_month and rng.random() < 0.08:
            rows.append({"text": str(rng.choice(SARCASM)), "aspects": {}, "positive": 0}); continue
        aspects = rng.choice(list(ASPECTS), size=rng.integers(1, 3), replace=False)
        parts, labels = [], {}
        for a in aspects:
            good = rng.random() < 0.65
            options = ASPECTS[a][0 if good else 1]
            phrase = str(rng.choice(options))
            parts.append(typo(phrase, rng) if next_month else phrase); labels[a] = int(good)
        joiner = ", but " if len(set(labels.values())) == 2 else " and "
        rows.append({"text": joiner.join(parts), "aspects": labels, "positive": int(all(labels.values()))})
    return rows


import numpy as np
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import f1_score

catalogue = make_catalogue()
queries = make_queries(catalogue)
reviews = make_reviews()
print(f"listings {len(catalogue)}, test queries {len(queries)}, reviews {len(reviews)}")
print("example query:", queries[0]["text"], "| relevant listings:", len(queries[0]["relevant"]))

# Keyword search baseline: TF-IDF over listing titles, cosine similarity.
titles = [r["title"] for r in catalogue]
vec = TfidfVectorizer().fit(titles)
L = vec.transform(titles)


def evaluate(search, qs, k=10):
    recall, rr = [], []
    for q in qs:
        ranked = search(q["text"])[:k]
        recall.append(len(set(ranked) & q["relevant"]) / min(len(q["relevant"]), k))
        rr.append(next((1 / (i + 1) for i, x in enumerate(ranked) if x in q["relevant"]), 0.0))
    return np.mean(recall), np.mean(rr)


def keyword_search(text):
    return list(np.argsort(-(vec.transform([text]) @ L.T).toarray()[0]))


for name, qs in [("all queries", queries), ("standard words", [q for q in queries if not q["local"]]), ("local words", [q for q in queries if q["local"]])]:
    r, m = evaluate(keyword_search, qs)
    print(f"keyword search, {name:15s} recall@10 {r:.2f}  MRR {m:.2f}")

# Review sentiment baseline: TF-IDF + logistic regression. Train on last month, test on this month's reviews,
# which include phrases never seen in training and some sarcasm.
train, test = make_reviews(2000, seed=2), make_reviews(500, seed=3, next_month=True)
tv = TfidfVectorizer(ngram_range=(1, 2)).fit([r["text"] for r in train])
clf = LogisticRegression(max_iter=1000).fit(tv.transform([r["text"] for r in train]), [r["positive"] for r in train])
y_te = np.array([r["positive"] for r in test])
pred = clf.predict(tv.transform([r["text"] for r in test]))
print(f"review sentiment (TF-IDF + logistic), next month's reviews: macro-F1 {f1_score(y_te, pred, average='macro'):.2f}")
sarcastic = [i for i, r in enumerate(test) if not r["aspects"]]
print(f"   sarcastic reviews scored positive: {np.mean(pred[sarcastic] == 1):.0%} of {len(sarcastic)}")
`;

const L2 = `import numpy as np

COLOURS = ["pink", "red", "green", "blue", "yellow", "white"]
FABRICS = {"silk": ["silk", "pattu"], "cotton": ["cotton", "paruthi"], "linen": ["linen", "linen"]}
PRODUCTS = {"saree": ["saree", "sari", "pudavai"], "kurta": ["kurta", "kurti", "kurta"], "bedsheet": ["bedsheet", "bed sheet", "bedspread"]}
EXTRAS = {"saree": ["with zari border", "for weddings", "with contrast blouse", "for daily wear"],
          "kurta": ["for office wear", "with straight cut", "with pockets", "for festivals"],
          "bedsheet": ["king size", "with two pillow covers", "floral print", "double bed"]}


def make_catalogue(n=600, seed=0):
    """Listings written by sellers in standard English words."""
    rng = np.random.default_rng(seed)
    rows = []
    for i in range(n):
        p = rng.choice(list(PRODUCTS)); c = rng.choice(COLOURS); f = rng.choice(list(FABRICS))
        rows.append({"id": i, "product": p, "colour": c, "fabric": f,
                     "title": f"{c} {f} {p} {rng.choice(EXTRAS[p])}"})
    return rows


def make_queries(catalogue, n=200, seed=1):
    """Shopper queries: often local words (pattu, pudavai, kurti), sometimes misspelt or code-mixed."""
    rng = np.random.default_rng(seed)
    out = []
    for _ in range(n):
        p = rng.choice(list(PRODUCTS)); c = rng.choice(COLOURS); f = rng.choice(list(FABRICS))
        local = rng.random() < 0.5
        pw = PRODUCTS[p][rng.integers(1, 3)] if local else p
        fw = FABRICS[f][1] if local else f
        words = [c, fw, pw]
        if rng.random() < 0.3:
            words.append(rng.choice(["semma", "under 2000", "for amma", "nice"]))
        relevant = {r["id"] for r in catalogue if (r["product"], r["colour"], r["fabric"]) == (p, c, f)}
        if relevant:
            out.append({"text": " ".join(words), "relevant": relevant, "local": bool(local)})
    return out


ASPECTS = {
    "colour": (["colour is rich", "colour semma", "lovely shade", "bright colour"], ["colour faded after wash", "colour different from photo", "colour mosam", "dull colour"]),
    "fabric": (["soft fabric", "pure silk feel", "good quality cloth", "fabric super"], ["rough fabric", "thin cloth", "stitching came loose", "fabric not soft"]),
    "delivery": (["fast delivery", "arrived early", "quick shipping", "delivery on time"], ["arrived late", "box was torn", "delivery very slow", "came after diwali"]),
    "completeness": (["blouse piece included", "all items received", "came with pillow covers", "nothing missing"], ["blouse piece missing", "pillow cover missing", "wrong size sent", "one piece short"]),
}
SARCASM = ["great, arrived after diwali", "wonderful, colour gone in one wash", "super fast delivery, only two weeks"]


def typo(text, rng):
    """Real reviews: doubled letters, dropped vowels, phone-keyboard slips ("semmaa", "colr", "delivry")."""
    out = []
    for w in text.split():
        if len(w) > 3 and rng.random() < 0.5:
            i = rng.integers(1, len(w) - 1)
            w = w[:i] + w[i] + w[i:] if rng.random() < 0.5 else w[:i] + w[i + 1:]
        out.append(w)
    return " ".join(out)


def make_reviews(n=2000, seed=2, next_month=False):
    """Each review mentions 1-2 aspects. next_month=True adds what real new reviews bring:
    misspellings and Tanglish spelling variants, plus some sarcasm."""
    rng = np.random.default_rng(seed)
    rows = []
    for _ in range(n):
        if next_month and rng.random() < 0.08:
            rows.append({"text": str(rng.choice(SARCASM)), "aspects": {}, "positive": 0}); continue
        aspects = rng.choice(list(ASPECTS), size=rng.integers(1, 3), replace=False)
        parts, labels = [], {}
        for a in aspects:
            good = rng.random() < 0.65
            options = ASPECTS[a][0 if good else 1]
            phrase = str(rng.choice(options))
            parts.append(typo(phrase, rng) if next_month else phrase); labels[a] = int(good)
        joiner = ", but " if len(set(labels.values())) == 2 else " and "
        rows.append({"text": joiner.join(parts), "aspects": labels, "positive": int(all(labels.values()))})
    return rows


from collections import Counter, defaultdict

import numpy as np
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import f1_score

catalogue = make_catalogue()
titles = [r["title"] for r in catalogue]
queries = make_queries(catalogue)                          # this month's test queries
history = make_queries(catalogue, n=3000, seed=9)          # last quarter's searches, each with a clicked listing

# 1. Learn the shoppers' words from clicks: which listing words follow a query word far more often than chance?
rng = np.random.default_rng(0)
listing_words = {w for t in titles for w in t.split()}
pair, q_count, t_count = defaultdict(Counter), Counter(), Counter()
for q in history:
    clicked = set(titles[rng.choice(sorted(q["relevant"]))].split())
    for w in set(q["text"].split()):
        q_count[w] += 1
        pair[w].update(clicked)
    t_count.update(clicked)


def learned_synonym(w):
    if w in listing_words or q_count[w] < 5:
        return w
    linked = {u: c / q_count[w] for u, c in pair[w].items() if (c / q_count[w]) / (t_count[u] / len(history)) > 2}
    best = max(linked, key=linked.get, default=None)
    return best if best and linked[best] > 0.8 else w


print("learned from clicks:", {w: learned_synonym(w) for w in ["pattu", "pudavai", "kurti", "paruthi", "semma"]})
expand = lambda text: " ".join(dict.fromkeys(text.split() + [learned_synonym(w) for w in text.split()]))

vec = TfidfVectorizer().fit(titles); L = vec.transform(titles)
def keyword(t): return (vec.transform([t]) @ L.T).toarray()[0]
def expanded(t): return keyword(expand(t))


def recall_at_10(score, qs):
    return np.mean([len(set(np.argsort(-score(q["text"]))[:10]) & q["relevant"]) / min(len(q["relevant"]), 10) for q in qs])


local = [q for q in queries if q["local"]]; standard = [q for q in queries if not q["local"]]
print(f"recall@10       all   standard   local words")
for name, f in [("keyword", keyword), ("+ synonyms", expanded)]:
    print(f"{name:12s} {recall_at_10(f, queries):6.2f} {recall_at_10(f, standard):8.2f} {recall_at_10(f, local):11.2f}")
example = next(q["text"] for q in local if expand(q["text"]) != q["text"])
print("example:", repr(example), "->", repr(expand(example)))

# 2. Aspect sentiment, robust to misspellings: character n-grams vs words, on next month's reviews.
train, test = make_reviews(2000, seed=2), make_reviews(500, seed=3, next_month=True)
print("\\naspect        words  characters   (macro-F1, next month's reviews)")
models = {}
for aspect in ASPECTS:
    tr = [r for r in train if aspect in r["aspects"]]; te = [r for r in test if aspect in r["aspects"]]
    row = []
    for analyzer, ngrams in [("word", (1, 2)), ("char_wb", (2, 5))]:
        v = TfidfVectorizer(analyzer=analyzer, ngram_range=ngrams).fit([r["text"] for r in tr])
        m = LogisticRegression(max_iter=2000, C=5).fit(v.transform([r["text"] for r in tr]), [r["aspects"][aspect] for r in tr])
        row.append(f1_score([r["aspects"][aspect] for r in te], m.predict(v.transform([r["text"] for r in te])), average="macro"))
        models[aspect] = (v, m)
    print(f"{aspect:12s} {row[0]:6.2f} {row[1]:10.2f}")

# 3. Sarcasm: positive words next to a complaint signal. Flag for a person rather than trusting the score.
POSITIVE, TROUBLE = {"great", "wonderful", "super"}, {"after", "gone", "only", "weeks"}
flag = lambda t: bool(set(t.replace(",", "").split()) & POSITIVE and set(t.replace(",", "").split()) & TROUBLE)
sarcastic = [r for r in test if not r["aspects"]]
print(f"\\nsarcasm flag: catches {np.mean([flag(r['text']) for r in sarcastic]):.0%} of sarcastic reviews, "
      f"flags {np.mean([flag(r['text']) for r in test if r['aspects']]):.1%} of the others")
print("(a rule written for these examples; on real reviews, flag likely sarcasm for a person and measure it)")
`;

const L3 = `import numpy as np

COLOURS = ["pink", "red", "green", "blue", "yellow", "white"]
FABRICS = {"silk": ["silk", "pattu"], "cotton": ["cotton", "paruthi"], "linen": ["linen", "linen"]}
PRODUCTS = {"saree": ["saree", "sari", "pudavai"], "kurta": ["kurta", "kurti", "kurta"], "bedsheet": ["bedsheet", "bed sheet", "bedspread"]}
EXTRAS = {"saree": ["with zari border", "for weddings", "with contrast blouse", "for daily wear"],
          "kurta": ["for office wear", "with straight cut", "with pockets", "for festivals"],
          "bedsheet": ["king size", "with two pillow covers", "floral print", "double bed"]}


def make_catalogue(n=600, seed=0):
    """Listings written by sellers in standard English words."""
    rng = np.random.default_rng(seed)
    rows = []
    for i in range(n):
        p = rng.choice(list(PRODUCTS)); c = rng.choice(COLOURS); f = rng.choice(list(FABRICS))
        rows.append({"id": i, "product": p, "colour": c, "fabric": f,
                     "title": f"{c} {f} {p} {rng.choice(EXTRAS[p])}"})
    return rows


def make_queries(catalogue, n=200, seed=1):
    """Shopper queries: often local words (pattu, pudavai, kurti), sometimes misspelt or code-mixed."""
    rng = np.random.default_rng(seed)
    out = []
    for _ in range(n):
        p = rng.choice(list(PRODUCTS)); c = rng.choice(COLOURS); f = rng.choice(list(FABRICS))
        local = rng.random() < 0.5
        pw = PRODUCTS[p][rng.integers(1, 3)] if local else p
        fw = FABRICS[f][1] if local else f
        words = [c, fw, pw]
        if rng.random() < 0.3:
            words.append(rng.choice(["semma", "under 2000", "for amma", "nice"]))
        relevant = {r["id"] for r in catalogue if (r["product"], r["colour"], r["fabric"]) == (p, c, f)}
        if relevant:
            out.append({"text": " ".join(words), "relevant": relevant, "local": bool(local)})
    return out


ASPECTS = {
    "colour": (["colour is rich", "colour semma", "lovely shade", "bright colour"], ["colour faded after wash", "colour different from photo", "colour mosam", "dull colour"]),
    "fabric": (["soft fabric", "pure silk feel", "good quality cloth", "fabric super"], ["rough fabric", "thin cloth", "stitching came loose", "fabric not soft"]),
    "delivery": (["fast delivery", "arrived early", "quick shipping", "delivery on time"], ["arrived late", "box was torn", "delivery very slow", "came after diwali"]),
    "completeness": (["blouse piece included", "all items received", "came with pillow covers", "nothing missing"], ["blouse piece missing", "pillow cover missing", "wrong size sent", "one piece short"]),
}
SARCASM = ["great, arrived after diwali", "wonderful, colour gone in one wash", "super fast delivery, only two weeks"]


def typo(text, rng):
    """Real reviews: doubled letters, dropped vowels, phone-keyboard slips ("semmaa", "colr", "delivry")."""
    out = []
    for w in text.split():
        if len(w) > 3 and rng.random() < 0.5:
            i = rng.integers(1, len(w) - 1)
            w = w[:i] + w[i] + w[i:] if rng.random() < 0.5 else w[:i] + w[i + 1:]
        out.append(w)
    return " ".join(out)


def make_reviews(n=2000, seed=2, next_month=False):
    """Each review mentions 1-2 aspects. next_month=True adds what real new reviews bring:
    misspellings and Tanglish spelling variants, plus some sarcasm."""
    rng = np.random.default_rng(seed)
    rows = []
    for _ in range(n):
        if next_month and rng.random() < 0.08:
            rows.append({"text": str(rng.choice(SARCASM)), "aspects": {}, "positive": 0}); continue
        aspects = rng.choice(list(ASPECTS), size=rng.integers(1, 3), replace=False)
        parts, labels = [], {}
        for a in aspects:
            good = rng.random() < 0.65
            options = ASPECTS[a][0 if good else 1]
            phrase = str(rng.choice(options))
            parts.append(typo(phrase, rng) if next_month else phrase); labels[a] = int(good)
        joiner = ", but " if len(set(labels.values())) == 2 else " and "
        rows.append({"text": joiner.join(parts), "aspects": labels, "positive": int(all(labels.values()))})
    return rows


import time

import numpy as np
from sklearn.cluster import KMeans
from sklearn.feature_extraction.text import TfidfVectorizer

# 1. Keyword index over 100,000 listings: p95 latency per query against a 200 ms budget.
catalogue = make_catalogue(100_000, seed=5)
titles = [r["title"] for r in catalogue]
t0 = time.perf_counter()
vec = TfidfVectorizer().fit(titles); L = vec.transform(titles).T.tocsr()
print(f"indexed {len(titles):,} listings in {time.perf_counter() - t0:.1f} s")
qs = [q["text"] for q in make_queries(catalogue[:2000], n=300, seed=6)]
times = []
for q in qs:
    t0 = time.perf_counter()
    scores = (vec.transform([q]) @ L).toarray()[0]
    top = np.argpartition(-scores, 10)[:10]
    times.append((time.perf_counter() - t0) * 1000)
times.sort()
print(f"keyword search: p50 {times[len(times) // 2]:.1f} ms, p95 {times[int(len(times) * 0.95)]:.1f} ms (budget 200 ms)")

# 2. Dense vectors at scale: exact search vs an inverted-file index (cluster first, then search a few clusters).
rng = np.random.default_rng(0)
centres = rng.normal(size=(200, 64))
X = centres[rng.integers(0, 200, 50_000)] + rng.normal(0, 0.6, (50_000, 64))
X /= np.linalg.norm(X, axis=1, keepdims=True)
Q = X[rng.choice(50_000, 200)] + rng.normal(0, 0.05, (200, 64)); Q /= np.linalg.norm(Q, axis=1, keepdims=True)
t0 = time.perf_counter(); exact = np.argsort(-(Q @ X.T), axis=1)[:, :10]; t_exact = (time.perf_counter() - t0) / len(Q) * 1000
km = KMeans(n_clusters=100, n_init=1, random_state=0).fit(X[:10_000])
lists = [np.where(km.predict(X) == c)[0] for c in range(100)]
for probe in (1, 4, 10):
    found, t0 = [], time.perf_counter()
    for qi, q in enumerate(Q):
        cand = np.concatenate([lists[c] for c in np.argsort(-(km.cluster_centers_ @ q))[:probe]])
        top = cand[np.argsort(-(X[cand] @ q))[:10]]
        found.append(len(set(top) & set(exact[qi])) / 10)
    t_ivf = (time.perf_counter() - t0) / len(Q) * 1000
    print(f"IVF, search {probe:2d} of 100 clusters: recall@10 vs exact {np.mean(found):.2f}, {t_ivf:.2f} ms per query (exact: {t_exact:.2f} ms)")

# 3. Monitoring: the share of searches with no good result, and new words nobody has mapped yet.
known = ({w for t in titles[:5000] for w in t.split()}                     # listing words
         | {w for words in list(PRODUCTS.values()) + list(FABRICS.values()) for p in words for w in p.split()}   # mapped local words
         | {"semma", "under", "for", "amma", "nice"})
for week, new_slang in enumerate([0.0, 0.02, 0.06, 0.15], start=1):
    texts = [q["text"] for q in make_queries(catalogue[:2000], n=300, seed=20 + week)]
    texts = [t + " vibe" if rng.random() < new_slang else t for t in texts]
    unknown = np.mean([any(w not in known and not w.isdigit() for w in t.split()) for t in texts])
    print(f"week {week}: queries with unmapped words {unknown:.0%}" + ("   <- alert: review new words, refresh synonyms" if unknown > 0.05 else ""))
`;

// ---------- stress-lab model (illustrative figures) ----------
const pct = (x) => `${Math.round(x * 100)}%`;
function outcome(on, guarded) {
  const local = on.tanglish ? 0.45 : 0.2;                  // share of searches in local words
  let recall, zero, p95, f1, notes = [];
  if (!guarded) {                                          // keyword search, one server, word-level sentiment, no monitoring
    recall = 0.96 * (1 - local) + 0.34 * local - (on.slang ? 0.06 : 0);
    zero = 0.03 + local * 0.25 + (on.slang ? 0.05 : 0);
    p95 = on.sale ? 900 : 60;
    f1 = on.sarcasm ? 0.74 : 0.85;
    notes.push('matches letters only');
    if (on.tanglish) notes.push('"pattu" and "pudavai" find nothing');
    if (on.sale) notes.push('one server saturates; searches time out');
    if (on.slang) notes.push('new words go unnoticed for weeks');
    if (on.sarcasm) notes.push('"great, arrived after Diwali" counted as praise');
  } else {                                                 // synonyms from clicks + embeddings, cache + autoscaling, char n-grams, alerts
    recall = 0.96 * (1 - local) + 0.89 * local - (on.slang ? 0.02 : 0);
    zero = 0.01 + local * 0.03 + (on.slang ? 0.01 : 0);
    p95 = on.sale ? 75 : 45;
    f1 = on.sarcasm ? 0.92 : 0.96;
    notes.push('hybrid search with synonyms learned from clicks');
    if (on.tanglish) notes.push('local words mapped to listing words');
    if (on.sale) notes.push('cache serves 40% of searches; servers scale 2 → 8');
    if (on.slang) notes.push('weekly alert on unmapped words; synonyms refreshed');
    if (on.sarcasm) notes.push('likely sarcasm sent to a person');
  }
  return { recall, zero, p95, f1, status: notes.join('; ') + '.', bad: !guarded };
}

function stressScene(on, guarded) {
  const r = outcome(on, guarded);
  const slow = r.p95 > 200;
  const s = {
    zone: Z(guarded ? 'search and reviews with L2/L3 guards' : 'naive search and reviews', 6.2, 1.8, 15.6, 10.0, { c: guarded ? 'teal' : 'slate' }),
    q: Cy('searches', 0, 0, { c: 'violet', r: 0.6, h: 0.9, fs: 10, sub: on.sale ? 'sale: × 5' : 'normal day' }),
    tg: on.tanglish ? Tl('Tanglish\n45%', 0, -3.0, { top: 1, c: 'coral', w: 1.8, d: 1.4, fs: 10 }) : null,
    sl: on.slang ? Tl('new\nslang', 2.6, -3.0, { top: 1, c: 'coral', w: 1.8, d: 1.4, fs: 10 }) : null,
    sale: on.sale ? Tl('sale\ntraffic', 5.2, -3.0, { top: 1, c: 'coral', w: 1.8, d: 1.4, fs: 10 }) : null,
    sc: on.sarcasm ? Tl('sarcastic\nreviews', 7.8, -3.0, { top: 1, c: 'coral', w: 1.8, d: 1.4, fs: 10 }) : null,
    syn: B(guarded ? 'synonyms\n+ cache' : 'exact\nwords', 3.2, 0, { c: guarded ? 'teal' : 'slate', w: 1.8, d: 1.4, h: 0.6, fs: 10 }),
    idx: B(guarded ? 'hybrid\nindex' : 'keyword\nindex', 6.4, 0, { c: slow ? 'coral' : 'brand', w: 1.7, d: 1.4, h: 1.0, fs: 10 }),
    res: Tl(`recall@10\n${pct(r.recall)}`, 9.8, 0, { top: 1, c: r.recall < 0.85 ? 'coral' : 'green', w: 2.2, d: 1.6, fs: 10 }),
    lat: Tl(`p95\n${r.p95} ms`, 6.4, 3.4, { top: 1, c: slow ? 'coral' : 'green', w: 1.9, d: 1.6, fs: 10 }),
    rv: Cy('reviews', 0, 6.2, { c: 'amber', r: 0.6, h: 0.9, fs: 10 }),
    asp: B(guarded ? 'aspect\nmodels' : 'one word\nmodel', 3.2, 6.2, { c: guarded ? 'teal' : 'slate', w: 1.8, d: 1.4, h: 0.8, fs: 10 }),
    ins: Tl(`insights\nF1 ${r.f1.toFixed(2)}`, 9.8, 6.2, { top: 1, c: r.f1 < 0.8 ? 'coral' : 'green', w: 2.2, d: 1.6, fs: 10 }),
  };
  const l = {
    a: L('q', 'syn', { flow: 1 }), b: L('syn', 'idx', { flow: 1 }), c: L('idx', 'res', { flow: 1, c: r.recall < 0.85 ? 'coral' : 'green' }),
    d: L('idx', 'lat', { dash: 1, c: slow ? 'coral' : 'muted' }),
    e: L('rv', 'asp', { flow: 1 }), f: L('asp', 'ins', { flow: 1, c: r.f1 < 0.8 ? 'coral' : 'green' }),
  };
  return { s, l };
}

// ---------- system design sandbox: serving search for 1M listings ----------
const RET = {                                               // ms per query on one core, recall@10 on real test queries
  keyword: { ms: 8, recall: 0.84, name: 'Keyword' },
  synonyms: { ms: 9, recall: 0.93, name: 'Keyword + synonyms' },
  exact: { ms: 135, recall: 0.94, name: 'Embeddings, exact' },
  ivf: { ms: 27, recall: 0.92, name: 'Embeddings, IVF index' },
  hybrid: { ms: 32, recall: 0.96, name: 'Hybrid' },
};
function sandboxCompute(v) {
  const m = RET[v.retrieval];
  const rate = v.traffic === 'sale' ? 1000 : 200;                       // searches per second at peak
  const hit = v.cache === 'on' ? 0.4 : 0;
  const capacity = v.servers * 8 * 1000 / m.ms;                         // 8 cores per server
  const rho = rate * (1 - hit) / capacity, over = rho >= 0.9;
  const p95 = over ? Infinity : m.ms * 1.6 + m.ms * rho / (1 - rho) * 1.5;
  const cost = v.servers * 60 * 24;                                     // ₹60 per server-hour
  const ok = !over && p95 <= 200 && m.recall >= 0.85;
  let verdict;
  if (over) verdict = `${v.servers} server${v.servers > 1 ? 's' : ''} can handle about ${Math.round(capacity / (1 - hit))} searches a second${hit ? ' with the cache' : ''}, but the peak is ${rate}. Queues grow and searches time out. Add servers, turn on the cache or choose a faster retrieval method.`;
  else if (p95 > 200) verdict = `p95 is ${Math.round(p95)} ms, over the 200 ms budget: servers are ${Math.round(rho * 100)}% busy, so searches wait. Add servers or cache popular searches.`;
  else if (m.recall < 0.85) verdict = `Fast (${Math.round(p95)} ms) but recall@10 is only ${pct(m.recall)}: shoppers using local words like "pattu" still miss what they want.`;
  else verdict = `recall@10 ${pct(m.recall)}, p95 ${Math.round(p95)} ms at the ${v.traffic === 'sale' ? 'sale' : 'normal'} peak, servers ${Math.round(rho * 100)}% busy, ₹${cost.toLocaleString('en-IN')} a day.`;
  const rows = [
    ['Recall@10 on test queries', pct(m.recall), 'at least 85%', m.recall < 0.85],
    ['Time per search on one core', `${m.ms} ms`, m.name, m.ms > 100],
    ['Servers busy at peak', over ? 'over 90%: overloaded' : pct(rho), `under 90% (peak ${rate} searches a second)`, over],
    ['Latency p95', over ? 'time-outs' : `${Math.round(p95)} ms`, 'under 200 ms', over || p95 > 200],
    ['Cost per day', `₹${cost.toLocaleString('en-IN')}`, '₹60 per server-hour', false],
  ];
  const bad = over || p95 > 200;
  const s = {
    zone: Z(`search · ${v.traffic === 'sale' ? 'sale peak 1,000/s' : 'normal peak 200/s'}`, 5.0, 2.6, 13.4, 8.2, { c: ok ? 'teal' : 'slate' }),
    src: Cy('searches', -0.4, 2.6, { c: 'violet', r: 0.6, h: 0.9, fs: 10 }),
    ca: v.cache === 'on' ? B('cache\n40% hits', 2.4, 2.6, { c: 'teal', w: 1.6, d: 1.4, h: 0.6, fs: 10 }) : B('no cache', 2.4, 2.6, { c: 'slate', w: 1.6, d: 1.4, h: 0.4, fs: 10 }),
    wl: T(`${v.servers} × ${m.name}`, 4.2, 7.6, { z: 0.2, fs: 12, b: 1, c: bad ? 'coral' : 'violet' }),
    out: Tl(over ? 'time-outs' : `p95\n${Math.round(p95)} ms`, 10.2, 1.4, { top: 1, c: bad ? 'coral' : 'green', w: 2.0, d: 1.6, fs: 10.5 }),
    rc: Tl(`recall@10\n${pct(m.recall)}`, 10.2, 4.0, { top: 1, c: m.recall < 0.85 ? 'coral' : 'green', w: 2.2, d: 1.6, fs: 10 }),
  };
  for (let i = 0; i < 8; i++) s['w' + i] = i < v.servers ? B('', 5.4 + (i % 2) * 1.4, 0.2 + Math.floor(i / 2) * 1.6, { c: over ? 'coral' : 'brand', w: 0.9, d: 1.0, h: 0.4 + Math.min(rho, 1) * 0.8, deco: 'server' }) : null;
  const l = { a: L('src', 'ca', { flow: 1 }), b: L('ca', 'w0', { flow: 1, c: over ? 'coral' : 'muted' }), c: L('w0', 'out', { flow: 1, c: bad ? 'coral' : 'green' }), d: L('w0', 'rc', { flow: 1, c: m.recall < 0.85 ? 'coral' : 'green' }) };
  return { ok, verdict, rows, scene: { s, l } };
}

export default {
  id: 'p3-project', phase: 3, phaseName: 'NLP and transformers',
  title: 'Project: Review Insights and Semantic Search',
  sub: 'Make search understand what shoppers mean, in the words they actually use, and turn 40,000 reviews a month into a weekly list of problems by seller and aspect.',
  time: '16–22 hours across three levels',
  outcomes: ['A search evaluation set and a keyword baseline, with recall@10 reported by query type', 'Search that handles local words and misspellings (recall@10 at least 0.85), plus aspect sentiment for reviews (macro-F1 at least 0.80)', 'Search answering in under 200 ms at p95 at sale peaks, with monitoring for new words and drift'],
  brief: {
    goal: 'Help shoppers like Priya find what they mean, whatever words they use, and give category managers a weekly, seller-by-seller view of what customers complain about.',
    users: [['Priya, shopper', 'Searches in her own words, often mixing Tamil and English. Wants the right sarees in the first results.'], ['Jones, category manager', 'Wants to know each week which sellers have rising complaints, and about what.'], ['David, on-call engineer', 'Runs search. Needs p95 under 200 ms at sale peaks and an alert before quality drops.']],
    data: 'A provided generator creates listings written in standard English, shopper queries that often use local words (pattu, pudavai, kurti) with the listings known to be relevant, a click log of past searches, and reviews with per-aspect sentiment, misspellings and sarcasm. In Colab, try a pretrained multilingual sentence-embedding model on the same evaluation.',
    metric: 'Search: recall@10 and MRR on held-out test queries, reported separately for standard and local-word queries. Reviews: macro-F1 per aspect on next month’s reviews. System: p95 latency under 200 ms.',
    nfr: ['p95 search latency under 200 ms at the sale peak.', 'Recall@10 of at least 0.85 on the test queries, and no query type below 0.80.', 'Review insights refreshed weekly, by seller and aspect.', 'Every model, synonym table and index has a version, and changes are compared on the same test set before release.'],
    deliverables: ['Repository with a README', 'Search evaluation set (queries with relevant listings) and an evaluation script', 'Search pipeline: keyword baseline, learned synonyms or embeddings, and the chosen hybrid', 'Aspect sentiment models with per-aspect macro-F1', 'Latency benchmark at the sale peak', 'Weekly insights report sample (top complaints by seller and aspect)', 'Decision log: retrieval method, thresholds and why'],
    uses: ['P3.01 TF-IDF baselines', 'P3.03–P3.04 tokens and vocabularies', 'P3.05–P3.07 embeddings and similarity, recall@k and MRR', 'P3.09–P3.13 attention and transformers', 'P3.16 fine-tuning encoders for classification', 'P3.18 multilingual and code-mixed text'],
  },
  studio: [
    { h: 'Empathise and define', p: 'Read the three interview snippets. What problem do they describe?', quotes: [['Priya, shopper', 'I searched "pink pattu saree" and got a bedsheet. I thought the app had no silk sarees at all.'], ['Rohit, seller', 'My listing says silk. My customers say pattu. We never meet.'], ['Jones, category manager', 'A seller’s colour complaints doubled for a month before anyone noticed. They were all there in the reviews.']], out: '<b>Output:</b> a problem statement: "Return relevant listings for queries in shoppers’ own words within 200 ms, and surface review complaints by seller and aspect every week."' },
    { h: 'Ideate and frame', p: 'Compare three approaches before choosing one.', choice: { q: 'Which approach should you start with?', opts: [['Send every search to a large LLM', 'It understands Priya, but costs far more per search and takes seconds, against a 200 ms budget and millions of searches.'], ['Build a test set, measure keyword search, then add learned synonyms and embeddings and compare', 'Correct. Without a labelled test set you cannot tell if a change helps; measured step by step, you keep the simplest method that meets the target.'], ['Ask sellers to add every local word to their titles', 'Helpful at the edges, but slow, inconsistent and impossible to keep up with new words.']], a: 1 } },
    { h: 'Construction', p: 'Write tests first: the evaluation must use queries that were not used to learn synonyms; a synonym table change must not reduce recall on standard queries; review models must handle empty and very long reviews.', out: '<b>Output:</b> tests such as <code>test_eval_queries_not_in_click_log</code> and <code>test_standard_query_recall_not_worse</code> passing.' },
    { h: 'Validate', p: 'Run the four stress scenarios and the two failure drills, in the stress lab and in your pipeline. Choose a retrieval method, cache and number of servers in the system design sandbox.', out: '<b>Output:</b> a report with recall@10, p95 and review F1 for each scenario, and a serving design that meets 200 ms at the sale peak.' },
    { h: 'Retrospective', p: 'Write down which retrieval method you chose and why, how you handle new words, and what you would monitor after launch.', out: '<b>Output:</b> decision-log entries for each choice, with evidence.' },
  ],
  decision: {
    when: 'After the next sale',
    q: 'A large LLM understands every query perfectly in a demo, but costs about ₹2 per search and takes 2 seconds. The budget is 200 ms. What do you do?',
    opts: [
      ['Send every search to the LLM', 'During the sale, search takes seconds and the bill runs into lakhs per day. Shoppers leave before results appear.', 'bad'],
      ['Keep keyword search: it is fast', 'Search stays fast, but Priya and every shopper using local words still find nothing. Recall@10 on local-word queries stays near 0.34.', 'bad'],
      ['Measure a hybrid: keyword + synonyms learned from clicks + embeddings, against recall@10 and p95', 'The hybrid reaches about 0.96 recall@10 at under 100 ms p95. The LLM is kept for a small share of hard queries the hybrid cannot answer, and the decision log records the trade-off.', 'good'],
    ],
  },
  levels: [
    {
      n: 'L1', h: 'Make it work', time: '5–7 hours',
      goal: 'Build an evaluation set, measure keyword search by query type, and train a review-sentiment baseline.',
      checks: ['Generate listings, test queries with relevant listings, and reviews; read twenty of each', 'Measure keyword search with recall@10 and MRR, overall and for standard vs local-word queries', 'Train a TF-IDF sentiment baseline and test it on next month’s reviews', 'Find where each baseline fails: local words, praise-plus-complaint reviews, sarcasm', 'In Colab, embed the same queries with a pretrained multilingual sentence model and compare recall@10'],
      code: { why: 'Starter: the data generator, a keyword-search evaluation by query type, and a review-sentiment baseline. Runs in the browser.', src: L1 },
      hint: 'Always split results by query type. An overall number hides that local-word queries fail (P3.07, P3.18).',
    },
    {
      n: 'L2', h: 'Make it robust', time: '6–8 hours',
      goal: 'Handle local words, misspellings and mixed reviews: learned synonyms or embeddings for search, aspect sentiment with character n-grams, and a sarcasm safeguard.',
      checks: ['Learn query words from click logs (or embeddings) and measure recall@10 again by query type', 'Check that standard-word queries did not get worse', 'Train one sentiment model per aspect; compare word and character n-grams on misspelt reviews', 'Flag likely sarcasm for a person and measure how much you catch and how much you over-flag', 'Fine-tune a multilingual encoder in Colab (P3.16) and compare with the character n-gram models'],
      code: { why: 'Starter: synonyms learned from clicks, a search re-evaluation, per-aspect sentiment with word vs character features, and a sarcasm flag. Runs in the browser.', src: L2 },
      hint: 'Never learn synonyms from your test queries: use a separate click log, or the improvement is fake (P3.07).',
    },
    {
      n: 'L3', h: 'Make it scale', time: '5–7 hours',
      goal: 'Serve search under 200 ms at the sale peak, scale vector search with an index, and monitor for new words.',
      checks: ['Index 100,000 listings and measure p50 and p95 latency per search', 'Compare exact vector search with an inverted-file (IVF) index: recall against exact and speed', 'Size servers and caching for the sale peak in the sandbox', 'Track the weekly share of searches with unmapped words and alert on jumps', 'Version the synonym table and index; compare every change on the same test set before release'],
      code: { why: 'Starter: a 100,000-listing keyword index with latency, an IVF index for vectors, and a new-word monitor. Runs in the browser.', src: L3 },
      hint: 'Approximate indexes trade a little recall for a lot of speed; measure that recall against exact search, not just against the labels (Phase 5 uses vector databases).',
    },
  ],
  stressSub: 'Turn on the hard days and compare a naive pipeline with a guarded one',
  stressCols: ['Naive pipeline', 'With L2/L3 guards'],
  stressDefault: { tanglish: true },
  stressRows(on) {
    const a = outcome(on, false), b = outcome(on, true);
    return [
      ['Search recall@10', [pct(a.recall), a.recall < 0.85], [pct(b.recall), b.recall < 0.85, b.recall >= 0.85]],
      ['Searches with no useful result', [pct(a.zero), a.zero > 0.05], [pct(b.zero), false, true]],
      ['Search latency p95', [`${a.p95} ms`, a.p95 > 200], [`${b.p95} ms`, false, true]],
      ['Review insights macro-F1', [a.f1.toFixed(2), a.f1 < 0.8], [b.f1.toFixed(2), false, true]],
      ['Complaints reach Jones', ['monthly, read by hand', true], ['weekly, by seller and aspect', false, true]],
      ['What happened', [a.status, true], [b.status, false, true]],
    ];
  },
  stressScene,
  stress: [
    { id: 'tanglish', h: 'Pongal week: local words', p: 'Almost half the searches use Tamil words in English letters: "pattu", "pudavai", "semma".' },
    { id: 'sale', h: 'Sale traffic × 5', p: 'A flash sale brings five times the usual searches per second.' },
    { id: 'slang', h: 'New slang', p: 'A new word trends on social media and appears in thousands of searches overnight.' },
    { id: 'sarcasm', h: 'Sarcastic reviews', p: 'After late festival deliveries, reviews like "great, arrived after Diwali" pour in.' },
  ],
  sandbox: {
    sub: 'Serve search over 1 million listings: recall@10 at least 85% and p95 under 200 ms at the peak',
    aria: 'Search serving pipeline',
    howto: 'Pick one option in each box. The picture, verdict and table update. Meet both targets at the lowest cost, then switch traffic to the sale peak. Figures are illustrative.',
    controls: [
      { id: 'retrieval', label: 'Retrieval', def: 'keyword', opts: [['keyword', 'Keyword'], ['synonyms', '+ synonyms'], ['exact', 'Embeddings, exact'], ['ivf', 'Embeddings, IVF'], ['hybrid', 'Hybrid']], help: 'Exact vector search compares the query with every listing; an IVF index searches a few clusters only.' },
      { id: 'servers', label: 'Servers', def: 1, opts: [[1, '1'], [2, '2'], [4, '4'], [8, '8']], help: 'Each server has 8 cores and costs ₹60 an hour.' },
      { id: 'cache', label: 'Cache', def: 'off', opts: [['off', 'Off'], ['on', 'On']], help: 'Popular searches ("silk saree") repeat; a cache answers about 40% of them instantly.' },
      { id: 'traffic', label: 'Traffic', def: 'normal', opts: [['normal', 'Normal peak'], ['sale', 'Sale peak']], help: 'Peak searches per second: 200 normally, 1,000 during a sale.' },
    ],
    compute: sandboxCompute,
    frames: [{ retrieval: 'exact', servers: 2, cache: 'off', traffic: 'sale' }, { retrieval: 'hybrid', servers: 4, cache: 'on', traffic: 'sale' }],
    note: 'Model: time per search on one core from 8 ms (keyword) to 135 ms (exact search over 1M 384-number vectors); p95 1.6× the average; waiting time from a simple queue model; recall@10 on real test queries 84% (keyword) to 96% (hybrid).',
  },
  drills: [
    { h: 'Synonyms learned from bad clicks', p: 'After a sale, "saree" starts expanding to "bedsheet", because a bundle offer made many saree searchers click bedsheets. What now?', a: 'Treat it as a data issue: roll back to the previous synonym table version (every table is versioned), exclude promotion-driven clicks from learning, add a minimum-evidence threshold, and add a test that standard queries keep their recall. Compare the fixed table on the same test set before releasing it.' },
    { h: 'Review sentiment collapses for one seller', p: 'One seller suddenly shows 90% negative reviews overnight, mostly very short and similar. What should happen?', a: 'Do not act on it automatically. Check for review bombing or a bulk-upload error: look at timing, accounts and near-duplicate texts (P2.18-style fingerprints work for text too). Hold the insight for a person to confirm, and add an anomaly alert on sudden per-seller swings.' },
  ],
  review: [
    ['Why not just use an LLM for every search?', 'Cost and latency: millions of searches at about ₹2 and 2 seconds each break both the budget and the 200 ms target. A hybrid of keyword search, learned synonyms and embeddings meets the targets; an LLM can still handle a small share of hard queries.'],
    ['How do you know search got better?', 'A fixed test set of real queries with known relevant listings, kept separate from anything used for learning, with recall@10 and MRR reported by query type. Every change is compared on that same set.'],
    ['How do you handle words you have never seen?', 'Monitor the share of searches containing unmapped words, alert on jumps, learn new synonyms from fresh clicks with a minimum-evidence rule, and use character-level and multilingual models that degrade gracefully on spelling variants.'],
  ],
  side: { h: 'Side lab: support-ticket routing (2–3 hours)', p: 'Use a public customer-support dataset. Build a TF-IDF baseline and a fine-tuned small encoder to route tickets to teams, report macro-F1 per team, add a confidence threshold that sends unsure tickets to a person, and extract order numbers and dates with token labelling.' },
  next: 'Phase 4 opens up generative AI: how LLMs generate text, how they are trained and adapted, and how image generation works.',
};
