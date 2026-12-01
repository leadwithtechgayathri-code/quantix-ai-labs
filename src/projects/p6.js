// Phase 6 project: Similar Items and Duplicate Listings
import { B, Tl, Z, Cy, L } from '../kit.js';

const L1 = `# ---- A small stand-in embedding model (NumPy only), so this runs in the browser. Colab uses a real model. ----
import re, zlib
from functools import lru_cache
import numpy as np

DIM = 384
CONCEPTS = {
    "silk": "silk pattu kanchipuram kanjivaram banarasi mysore",
    "cotton": "cotton paruthi handloom khadi chettinad",
    "saree": "saree sari sarees pudavai pudavai",
    "wedding": "wedding marriage kalyanam bridal muhurtham reception",
    "red": "red maroon arakku sivappu wine crimson",
    "blue": "blue neelam navy peacock",
    "green": "green pachai bottle parrot",
    "gold": "gold zari golden",
    "kurta": "kurta kurti tunic",
    "dhoti": "dhoti veshti vesti mundu",
    "daily": "daily office casual everyday regular",
    "festival": "festival diwali deepavali pongal puja",
    "cheap": "cheap budget affordable low-price offer",
    "kids": "kids children girls boys pavadai",
    "shirt": "shirt shirts",
    "men": "men mens gents",
    "border": "border",
    "light": "light lightweight soft",
}
WORD2C = {w: c for c, ws in CONCEPTS.items() for w in ws.split()}
_rng = np.random.default_rng(7)
CVEC = {c: _rng.normal(size=DIM) for c in CONCEPTS}


@lru_cache(maxsize=None)
def _hvec(token, salt):
    r = np.random.default_rng(zlib.crc32((salt + token).encode()))
    return r.normal(size=DIM)


def tokens(text):
    return re.findall(r"[a-z0-9\\-]+", text.lower())


def embed_one(text):
    v = np.zeros(DIM)
    for w in tokens(text):
        w2 = w[:-1] if w.endswith("s") and w[:-1] in WORD2C else w
        if w2 in WORD2C:
            v += CVEC[WORD2C[w2]]                     # meaning: words with the same meaning share a direction
        v += 0.35 * _hvec(w2, "w")                    # the exact word still counts a little
        for i in range(len(w2) - 2):
            v += 0.08 * _hvec(w2[i:i + 3], "c")       # letter triples: small spelling changes stay close
    n = np.linalg.norm(v)
    return v / n if n else v


def embed(texts):
    return np.stack([embed_one(t) for t in texts])
# ---- A generated ShopSense catalogue with known duplicates, and labelled search queries ----
import random

FABRIC = {"silk": ["silk", "pattu", "Kanjivaram silk", "soft silk", "Arani"], "cotton": ["cotton", "handloom cotton", "Chettinad cotton", "khadi", "mul"]}
ITEM = {"saree": ["saree", "sari", "pudavai", "selai"], "kurta": ["kurta", "kurti"], "dhoti": ["veshti", "dhoti"]}
COLOUR = {"red": ["red", "maroon", "arakku", "kumkum"], "blue": ["blue", "navy", "peacock blue", "indigo"], "green": ["green", "bottle green", "parrot green", "mehendi"], "gold": ["gold", "golden", "mustard"]}
OCCASION = {"wedding": ["wedding", "bridal", "kalyanam"], "daily": ["daily wear", "office wear", "casual"], "festival": ["festival", "Diwali", "Pongal", "Karthigai"]}
EXTRA = ["zari border", "with blouse piece", "lightweight", "handwoven", "temple border", "checks"]


def make_catalog(n=3000, seed=0):
    rng = random.Random(seed)
    rows, groups = [], {}
    while len(rows) < n:
        f, i, c, o = rng.choice(list(FABRIC)), rng.choice(list(ITEM)), rng.choice(list(COLOUR)), rng.choice(list(OCCASION))
        seller = f"S{rng.randint(1, 120):03d}"
        title = f"{rng.choice(FABRIC[f])} {rng.choice(ITEM[i])}, {rng.choice(COLOUR[c])}, {rng.choice(OCCASION[o])}, {rng.choice(EXTRA)}"
        price = rng.randint(6, 140) * 100 if f == "silk" else rng.randint(4, 30) * 100
        base = dict(id=f"L{len(rows):05d}", title=title, fabric=f, item=i, colour=c, occasion=o, seller=seller,
                    price=price, in_stock=rng.random() > 0.15, dup_of=None)
        rows.append(base)
        if rng.random() < 0.08:                                   # some sellers post the same saree again, reworded
            for _ in range(rng.randint(1, 3)):
                words = title.split(", ")
                rng.shuffle(words)
                again = dict(base, id=f"L{len(rows):05d}", title=", ".join(words) + rng.choice(["", " new", " !!", " best price"]), dup_of=base["id"])
                rows.append(again)
    return rows[:n]


QUERIES = [  # query text -> required attributes (all must match to be relevant)
    ("maroon silk saree for a wedding", dict(fabric="silk", item="saree", colour="red", occasion="wedding")),
    ("pattu pudavai arakku kalyanam", dict(fabric="silk", item="saree", colour="red", occasion="wedding")),
    ("navy cotton saree office", dict(fabric="cotton", item="saree", colour="blue", occasion="daily")),
    ("green silk saree for pongal", dict(fabric="silk", item="saree", colour="green", occasion="festival")),
    ("gold silk kurta festival", dict(fabric="silk", item="kurta", colour="gold", occasion="festival")),
    ("casual blue cotton kurti", dict(fabric="cotton", item="kurta", colour="blue", occasion="daily")),
    ("veshti for wedding gold", dict(item="dhoti", colour="gold", occasion="wedding")),
    ("bridal red sari", dict(item="saree", colour="red", occasion="wedding")),
    ("parrot green handloom saree daily", dict(fabric="cotton", item="saree", colour="green", occasion="daily")),
    ("diwali silk dhoti", dict(fabric="silk", item="dhoti", occasion="festival")),
]


def relevant(row, need):
    return all(row[k] == v for k, v in need.items())
import math, time
import numpy as np

CAT = make_catalog(3000)
titles = [r["title"] for r in CAT]
t = time.perf_counter(); E = embed(titles); print(f"embedded {len(CAT):,} listings in {time.perf_counter() - t:.1f} s -> {E.shape}")


def keyword_rank(q, k=10):
    Q = set(tokens(q))
    return sorted(range(len(CAT)), key=lambda i: -len(Q & set(tokens(titles[i]))))[:k]


def vector_rank(q, k=10):
    s = E @ embed_one(q)
    idx = np.argpartition(-s, k)[:k]
    return list(idx[np.argsort(-s[idx])])


def root_of(i):
    return CAT[i]["dup_of"] or CAT[i]["id"]


def evaluate(rank_fn, k=10):
    P = M = N = D = 0
    for q, need in QUERIES:
        r = rank_fn(q, k)
        rel = [relevant(CAT[i], need) for i in r]
        P += sum(rel) / k
        M += next((1 / p for p, ok in enumerate(rel, 1) if ok), 0)
        n_rel = sum(relevant(x, need) for x in CAT)
        ideal = sum(1 / math.log2(p + 1) for p in range(1, min(k, n_rel) + 1))
        N += sum(ok / math.log2(p + 1) for p, ok in enumerate(rel, 1)) / ideal
        D += k - len({root_of(i) for i in r})                     # repeats of a listing already on the page
    n = len(QUERIES)
    return P / n, M / n, N / n, D / n


print(f"{'method':8} precision@10   MRR   nDCG@10   duplicates on page 1")
for name, fn in [("keyword", keyword_rank), ("vector", vector_rank)]:
    p, m, nd, d = evaluate(fn)
    print(f"{name:8} {p:12.2f} {m:6.2f} {nd:8.2f} {d:12.1f}")

# similar items for one listing, and duplicate candidates from the same seller
i = 7
sims = E @ E[i]
print("listing:", titles[i])
print("similar:", [titles[j] for j in np.argsort(-sims)[1:4]])
pairs = [(a, b) for a in range(len(CAT)) for b in np.where((E[a + 1:] @ E[a]) > 0.9)[0] + a + 1 if CAT[a]["seller"] == CAT[b]["seller"]]
root = {}
for j, r in enumerate(CAT):
    root.setdefault(r["dup_of"] or r["id"], []).append(j)
true = {(a, b) for g in root.values() for x, a in enumerate(g) for b in g[x + 1:]}
found = set(pairs)
print(f"duplicate pairs at threshold 0.90: flagged {len(found)}, true {len(true)}, caught {len(found & true)}, false alarms {len(found - true)}")
`;

const L2 = `# ---- A small stand-in embedding model (NumPy only), so this runs in the browser. Colab uses a real model. ----
import re, zlib
from functools import lru_cache
import numpy as np

DIM = 384
CONCEPTS = {
    "silk": "silk pattu kanchipuram kanjivaram banarasi mysore",
    "cotton": "cotton paruthi handloom khadi chettinad",
    "saree": "saree sari sarees pudavai pudavai",
    "wedding": "wedding marriage kalyanam bridal muhurtham reception",
    "red": "red maroon arakku sivappu wine crimson",
    "blue": "blue neelam navy peacock",
    "green": "green pachai bottle parrot",
    "gold": "gold zari golden",
    "kurta": "kurta kurti tunic",
    "dhoti": "dhoti veshti vesti mundu",
    "daily": "daily office casual everyday regular",
    "festival": "festival diwali deepavali pongal puja",
    "cheap": "cheap budget affordable low-price offer",
    "kids": "kids children girls boys pavadai",
    "shirt": "shirt shirts",
    "men": "men mens gents",
    "border": "border",
    "light": "light lightweight soft",
}
WORD2C = {w: c for c, ws in CONCEPTS.items() for w in ws.split()}
_rng = np.random.default_rng(7)
CVEC = {c: _rng.normal(size=DIM) for c in CONCEPTS}


@lru_cache(maxsize=None)
def _hvec(token, salt):
    r = np.random.default_rng(zlib.crc32((salt + token).encode()))
    return r.normal(size=DIM)


def tokens(text):
    return re.findall(r"[a-z0-9\\-]+", text.lower())


def embed_one(text):
    v = np.zeros(DIM)
    for w in tokens(text):
        w2 = w[:-1] if w.endswith("s") and w[:-1] in WORD2C else w
        if w2 in WORD2C:
            v += CVEC[WORD2C[w2]]                     # meaning: words with the same meaning share a direction
        v += 0.35 * _hvec(w2, "w")                    # the exact word still counts a little
        for i in range(len(w2) - 2):
            v += 0.08 * _hvec(w2[i:i + 3], "c")       # letter triples: small spelling changes stay close
    n = np.linalg.norm(v)
    return v / n if n else v


def embed(texts):
    return np.stack([embed_one(t) for t in texts])
# ---- A stand-in cross-encoder: reads query and listing together (rules), so this runs without a model download. ----
NEG = ("not", "no", "without")


def cross_score(query, doc):
    q, d = tokens(query), tokens(doc)
    qc = [WORD2C.get(w) for w in q]
    dc = {WORD2C.get(w) for w in d}
    s = float(embed_one(query) @ embed_one(doc))
    for i, c in enumerate(qc):
        if c is None:
            continue
        negated = any(w in NEG for w in q[max(0, i - 2):i])
        if negated and c in dc:
            s -= 0.6                                   # the listing has what the shopper said "not" to
        elif not negated and c in dc:
            s += 0.15                                  # each requested attribute actually present
    kinds = {"saree", "kurta", "shirt", "dhoti"}
    want = kinds & {c for c in qc if c}
    if want and not (want & dc):
        s -= 0.5                                       # wrong kind of item (asked for a saree, got a kurta)
    return round(s, 3)
# ---- Embedding model: a real multilingual sentence-transformers model in Colab; the offline stand-in if it cannot be downloaded. ----
import os, warnings, logging
os.environ["HF_HUB_DISABLE_PROGRESS_BARS"] = "1"
warnings.filterwarnings("ignore")
logging.disable(logging.WARNING)
MODEL, encode = "offline stand-in (no model download)", embed
try:
    from sentence_transformers import SentenceTransformer
    _st = SentenceTransformer("sentence-transformers/paraphrase-multilingual-MiniLM-L12-v2")
    encode = lambda texts: _st.encode(list(texts), normalize_embeddings=True, batch_size=64)
    MODEL = "paraphrase-multilingual-MiniLM-L12-v2"
except Exception:
    pass
logging.disable(logging.NOTSET)
print("embedding model:", MODEL)
# ---- A generated ShopSense catalogue with known duplicates, and labelled search queries ----
import random

FABRIC = {"silk": ["silk", "pattu", "Kanjivaram silk", "soft silk", "Arani"], "cotton": ["cotton", "handloom cotton", "Chettinad cotton", "khadi", "mul"]}
ITEM = {"saree": ["saree", "sari", "pudavai", "selai"], "kurta": ["kurta", "kurti"], "dhoti": ["veshti", "dhoti"]}
COLOUR = {"red": ["red", "maroon", "arakku", "kumkum"], "blue": ["blue", "navy", "peacock blue", "indigo"], "green": ["green", "bottle green", "parrot green", "mehendi"], "gold": ["gold", "golden", "mustard"]}
OCCASION = {"wedding": ["wedding", "bridal", "kalyanam"], "daily": ["daily wear", "office wear", "casual"], "festival": ["festival", "Diwali", "Pongal", "Karthigai"]}
EXTRA = ["zari border", "with blouse piece", "lightweight", "handwoven", "temple border", "checks"]


def make_catalog(n=3000, seed=0):
    rng = random.Random(seed)
    rows, groups = [], {}
    while len(rows) < n:
        f, i, c, o = rng.choice(list(FABRIC)), rng.choice(list(ITEM)), rng.choice(list(COLOUR)), rng.choice(list(OCCASION))
        seller = f"S{rng.randint(1, 120):03d}"
        title = f"{rng.choice(FABRIC[f])} {rng.choice(ITEM[i])}, {rng.choice(COLOUR[c])}, {rng.choice(OCCASION[o])}, {rng.choice(EXTRA)}"
        price = rng.randint(6, 140) * 100 if f == "silk" else rng.randint(4, 30) * 100
        base = dict(id=f"L{len(rows):05d}", title=title, fabric=f, item=i, colour=c, occasion=o, seller=seller,
                    price=price, in_stock=rng.random() > 0.15, dup_of=None)
        rows.append(base)
        if rng.random() < 0.08:                                   # some sellers post the same saree again, reworded
            for _ in range(rng.randint(1, 3)):
                words = title.split(", ")
                rng.shuffle(words)
                again = dict(base, id=f"L{len(rows):05d}", title=", ".join(words) + rng.choice(["", " new", " !!", " best price"]), dup_of=base["id"])
                rows.append(again)
    return rows[:n]


QUERIES = [  # query text -> required attributes (all must match to be relevant)
    ("maroon silk saree for a wedding", dict(fabric="silk", item="saree", colour="red", occasion="wedding")),
    ("pattu pudavai arakku kalyanam", dict(fabric="silk", item="saree", colour="red", occasion="wedding")),
    ("navy cotton saree office", dict(fabric="cotton", item="saree", colour="blue", occasion="daily")),
    ("green silk saree for pongal", dict(fabric="silk", item="saree", colour="green", occasion="festival")),
    ("gold silk kurta festival", dict(fabric="silk", item="kurta", colour="gold", occasion="festival")),
    ("casual blue cotton kurti", dict(fabric="cotton", item="kurta", colour="blue", occasion="daily")),
    ("veshti for wedding gold", dict(item="dhoti", colour="gold", occasion="wedding")),
    ("bridal red sari", dict(item="saree", colour="red", occasion="wedding")),
    ("parrot green handloom saree daily", dict(fabric="cotton", item="saree", colour="green", occasion="daily")),
    ("diwali silk dhoti", dict(fabric="silk", item="dhoti", occasion="festival")),
]


def relevant(row, need):
    return all(row[k] == v for k, v in need.items())
import math, re, time
import numpy as np, hnswlib
from rank_bm25 import BM25Okapi

CAT = make_catalog(3000)
titles = [r["title"] for r in CAT]
ids = [r["id"] for r in CAT]
E = np.asarray(encode(titles), dtype="float32")

# 1. approximate index (HNSW) that can filter during the search
index = hnswlib.Index(space="ip", dim=E.shape[1])
index.init_index(max_elements=20_000, M=16, ef_construction=200, random_seed=0)
index.add_items(E, np.arange(len(CAT))); index.set_ef(100)
bm25 = BM25Okapi([tokens(t + " " + i) for t, i in zip(titles, ids)])

# 2. duplicate groups: same seller and cosine >= threshold (threshold chosen on labelled pairs below)
root = {}
for j, r in enumerate(CAT):
    root.setdefault(r["dup_of"] or r["id"], []).append(j)
true_pairs = {(a, b) for g in root.values() for x, a in enumerate(g) for b in g[x + 1:]}
cand = [(a, b, float(E[a] @ E[b])) for a in range(len(CAT)) for b in np.where(E[a + 1:] @ E[a] > 0.8)[0] + a + 1
        if CAT[a]["seller"] == CAT[b]["seller"]]
TH = 0.95
parent = list(range(len(CAT)))
def find(x):
    while parent[x] != x:
        parent[x] = parent[parent[x]]; x = parent[x]
    return x
for a, b, s in cand:
    if s >= TH:
        parent[find(b)] = find(a)


# 3. the search pipeline: parse filters -> hybrid retrieval with filters -> fuse -> collapse duplicates -> rerank
def parse(q):
    m = re.search(r"under\\s*(?:rs\\.?|₹)?\\s*(\\d[\\d,]*)", q.lower())
    limit = int(m.group(1).replace(",", "")) if m else None
    return re.sub(r"under\\s*(?:rs\\.?|₹)?\\s*\\d[\\d,]*", "", q, flags=re.I).strip(), limit


KW_WEIGHT = 0.3                                              # chosen on the labelled queries


def search(q, k=10, in_stock_only=True):
    if re.fullmatch(r"L\\d{5}", q.strip(), re.I):              # a listing code: exact lookup, no vectors needed
        return [ids.index(q.strip().upper())]
    text, limit = parse(q)
    ok = lambda i: (not in_stock_only or CAT[i]["in_stock"]) and (limit is None or CAT[i]["price"] <= limit)
    vec_ids, _ = index.knn_query(np.asarray(encode([text]), dtype="float32"), k=100, filter=lambda i: ok(int(i)))
    kw = bm25.get_scores(tokens(text))
    kw_ids = [i for i in np.argsort(-kw)[:300] if ok(i) and kw[i] > 0][:100]
    fused = {}
    for ranking, w in ((list(vec_ids[0]), 1.0), (kw_ids, KW_WEIGHT)):    # weighted RRF: meaning first, words help
        for p, i in enumerate(ranking, 1):
            fused[int(i)] = fused.get(int(i), 0) + w / (60 + p)
    seen, shortlist = set(), []
    for i in sorted(fused, key=lambda i: -fused[i]):
        if find(i) not in seen:                              # one listing per duplicate group
            seen.add(find(i)); shortlist.append(i)
        if len(shortlist) == 30:
            break
    return sorted(shortlist, key=lambda i: -cross_score(text, titles[i]))[:k]


print("duplicate threshold on labelled pairs (same seller):")
for th in [0.85, 0.90, 0.95]:
    flagged = {(a, b) for a, b, s in cand if s >= th}
    tp = len(flagged & true_pairs)
    print(f"  {th:.2f}: precision {tp / max(1, len(flagged)):.2f}, recall {tp / len(true_pairs):.2f}")

def naive(q, k=10):                                          # L1: exact vector search, nothing else
    s = E @ np.asarray(encode([q]), dtype="float32")[0]
    return list(np.argsort(-s)[:k])


def report(name, fn):
    P = D = V = 0
    for q, need in QUERIES + [("silk saree for a wedding under 3000", dict(fabric="silk", item="saree", occasion="wedding"))]:
        r = fn(q)
        _, limit = parse(q)
        P += sum(relevant(CAT[i], need) for i in r) / len(r)
        D += len(r) - len({CAT[i]["dup_of"] or CAT[i]["id"] for i in r})
        V += sum((limit is not None and CAT[i]["price"] > limit) or not CAT[i]["in_stock"] for i in r)
    n = len(QUERIES) + 1
    code_hit = ids.index("L00042") in fn("L00042")[:1]
    print(f"{name:9} precision@10 {P / n:.2f} | duplicates/page {D / n:.1f} | rule breaks/page {V / n:.1f} | finds code L00042: {code_hit}")


report("L1 naive", naive)
report("L2", search)
t = time.perf_counter()
for q, _ in QUERIES * 5:
    search(q)
print(f"L2 search: {(time.perf_counter() - t) / (len(QUERIES) * 5) * 1000:.0f} ms per query on {len(CAT):,} listings")
print("top 3 for 'pattu pudavai arakku kalyanam under 5000':", [titles[i] for i in search("pattu pudavai arakku kalyanam under 5000")[:3]])
`;

const L3 = `# ---- A small stand-in embedding model (NumPy only), so this runs in the browser. Colab uses a real model. ----
import re, zlib
from functools import lru_cache
import numpy as np

DIM = 384
CONCEPTS = {
    "silk": "silk pattu kanchipuram kanjivaram banarasi mysore",
    "cotton": "cotton paruthi handloom khadi chettinad",
    "saree": "saree sari sarees pudavai pudavai",
    "wedding": "wedding marriage kalyanam bridal muhurtham reception",
    "red": "red maroon arakku sivappu wine crimson",
    "blue": "blue neelam navy peacock",
    "green": "green pachai bottle parrot",
    "gold": "gold zari golden",
    "kurta": "kurta kurti tunic",
    "dhoti": "dhoti veshti vesti mundu",
    "daily": "daily office casual everyday regular",
    "festival": "festival diwali deepavali pongal puja",
    "cheap": "cheap budget affordable low-price offer",
    "kids": "kids children girls boys pavadai",
    "shirt": "shirt shirts",
    "men": "men mens gents",
    "border": "border",
    "light": "light lightweight soft",
}
WORD2C = {w: c for c, ws in CONCEPTS.items() for w in ws.split()}
_rng = np.random.default_rng(7)
CVEC = {c: _rng.normal(size=DIM) for c in CONCEPTS}


@lru_cache(maxsize=None)
def _hvec(token, salt):
    r = np.random.default_rng(zlib.crc32((salt + token).encode()))
    return r.normal(size=DIM)


def tokens(text):
    return re.findall(r"[a-z0-9\\-]+", text.lower())


def embed_one(text):
    v = np.zeros(DIM)
    for w in tokens(text):
        w2 = w[:-1] if w.endswith("s") and w[:-1] in WORD2C else w
        if w2 in WORD2C:
            v += CVEC[WORD2C[w2]]                     # meaning: words with the same meaning share a direction
        v += 0.35 * _hvec(w2, "w")                    # the exact word still counts a little
        for i in range(len(w2) - 2):
            v += 0.08 * _hvec(w2[i:i + 3], "c")       # letter triples: small spelling changes stay close
    n = np.linalg.norm(v)
    return v / n if n else v


def embed(texts):
    return np.stack([embed_one(t) for t in texts])
# ---- A stand-in cross-encoder: reads query and listing together (rules), so this runs without a model download. ----
NEG = ("not", "no", "without")


def cross_score(query, doc):
    q, d = tokens(query), tokens(doc)
    qc = [WORD2C.get(w) for w in q]
    dc = {WORD2C.get(w) for w in d}
    s = float(embed_one(query) @ embed_one(doc))
    for i, c in enumerate(qc):
        if c is None:
            continue
        negated = any(w in NEG for w in q[max(0, i - 2):i])
        if negated and c in dc:
            s -= 0.6                                   # the listing has what the shopper said "not" to
        elif not negated and c in dc:
            s += 0.15                                  # each requested attribute actually present
    kinds = {"saree", "kurta", "shirt", "dhoti"}
    want = kinds & {c for c in qc if c}
    if want and not (want & dc):
        s -= 0.5                                       # wrong kind of item (asked for a saree, got a kurta)
    return round(s, 3)
# ---- Embedding model: a real multilingual sentence-transformers model in Colab; the offline stand-in if it cannot be downloaded. ----
import os, warnings, logging
os.environ["HF_HUB_DISABLE_PROGRESS_BARS"] = "1"
warnings.filterwarnings("ignore")
logging.disable(logging.WARNING)
MODEL, encode = "offline stand-in (no model download)", embed
try:
    from sentence_transformers import SentenceTransformer
    _st = SentenceTransformer("sentence-transformers/paraphrase-multilingual-MiniLM-L12-v2")
    encode = lambda texts: _st.encode(list(texts), normalize_embeddings=True, batch_size=64)
    MODEL = "paraphrase-multilingual-MiniLM-L12-v2"
except Exception:
    pass
logging.disable(logging.NOTSET)
print("embedding model:", MODEL)
# ---- A generated ShopSense catalogue with known duplicates, and labelled search queries ----
import random

FABRIC = {"silk": ["silk", "pattu", "Kanjivaram silk", "soft silk", "Arani"], "cotton": ["cotton", "handloom cotton", "Chettinad cotton", "khadi", "mul"]}
ITEM = {"saree": ["saree", "sari", "pudavai", "selai"], "kurta": ["kurta", "kurti"], "dhoti": ["veshti", "dhoti"]}
COLOUR = {"red": ["red", "maroon", "arakku", "kumkum"], "blue": ["blue", "navy", "peacock blue", "indigo"], "green": ["green", "bottle green", "parrot green", "mehendi"], "gold": ["gold", "golden", "mustard"]}
OCCASION = {"wedding": ["wedding", "bridal", "kalyanam"], "daily": ["daily wear", "office wear", "casual"], "festival": ["festival", "Diwali", "Pongal", "Karthigai"]}
EXTRA = ["zari border", "with blouse piece", "lightweight", "handwoven", "temple border", "checks"]


def make_catalog(n=3000, seed=0):
    rng = random.Random(seed)
    rows, groups = [], {}
    while len(rows) < n:
        f, i, c, o = rng.choice(list(FABRIC)), rng.choice(list(ITEM)), rng.choice(list(COLOUR)), rng.choice(list(OCCASION))
        seller = f"S{rng.randint(1, 120):03d}"
        title = f"{rng.choice(FABRIC[f])} {rng.choice(ITEM[i])}, {rng.choice(COLOUR[c])}, {rng.choice(OCCASION[o])}, {rng.choice(EXTRA)}"
        price = rng.randint(6, 140) * 100 if f == "silk" else rng.randint(4, 30) * 100
        base = dict(id=f"L{len(rows):05d}", title=title, fabric=f, item=i, colour=c, occasion=o, seller=seller,
                    price=price, in_stock=rng.random() > 0.15, dup_of=None)
        rows.append(base)
        if rng.random() < 0.08:                                   # some sellers post the same saree again, reworded
            for _ in range(rng.randint(1, 3)):
                words = title.split(", ")
                rng.shuffle(words)
                again = dict(base, id=f"L{len(rows):05d}", title=", ".join(words) + rng.choice(["", " new", " !!", " best price"]), dup_of=base["id"])
                rows.append(again)
    return rows[:n]


QUERIES = [  # query text -> required attributes (all must match to be relevant)
    ("maroon silk saree for a wedding", dict(fabric="silk", item="saree", colour="red", occasion="wedding")),
    ("pattu pudavai arakku kalyanam", dict(fabric="silk", item="saree", colour="red", occasion="wedding")),
    ("navy cotton saree office", dict(fabric="cotton", item="saree", colour="blue", occasion="daily")),
    ("green silk saree for pongal", dict(fabric="silk", item="saree", colour="green", occasion="festival")),
    ("gold silk kurta festival", dict(fabric="silk", item="kurta", colour="gold", occasion="festival")),
    ("casual blue cotton kurti", dict(fabric="cotton", item="kurta", colour="blue", occasion="daily")),
    ("veshti for wedding gold", dict(item="dhoti", colour="gold", occasion="wedding")),
    ("bridal red sari", dict(item="saree", colour="red", occasion="wedding")),
    ("parrot green handloom saree daily", dict(fabric="cotton", item="saree", colour="green", occasion="daily")),
    ("diwali silk dhoti", dict(fabric="silk", item="dhoti", occasion="festival")),
]


def relevant(row, need):
    return all(row[k] == v for k, v in need.items())
import math, re, time
import numpy as np, hnswlib
from rank_bm25 import BM25Okapi

CAT = make_catalog(3000)
titles = [r["title"] for r in CAT]
ids = [r["id"] for r in CAT]
E = np.asarray(encode(titles), dtype="float32")

# 1. approximate index (HNSW) that can filter during the search
index = hnswlib.Index(space="ip", dim=E.shape[1])
index.init_index(max_elements=20_000, M=16, ef_construction=200, random_seed=0)
index.add_items(E, np.arange(len(CAT))); index.set_ef(100)
bm25 = BM25Okapi([tokens(t + " " + i) for t, i in zip(titles, ids)])

# 2. duplicate groups: same seller and cosine >= threshold (threshold chosen on labelled pairs below)
root = {}
for j, r in enumerate(CAT):
    root.setdefault(r["dup_of"] or r["id"], []).append(j)
true_pairs = {(a, b) for g in root.values() for x, a in enumerate(g) for b in g[x + 1:]}
cand = [(a, b, float(E[a] @ E[b])) for a in range(len(CAT)) for b in np.where(E[a + 1:] @ E[a] > 0.8)[0] + a + 1
        if CAT[a]["seller"] == CAT[b]["seller"]]
TH = 0.95
parent = list(range(len(CAT)))
def find(x):
    while parent[x] != x:
        parent[x] = parent[parent[x]]; x = parent[x]
    return x
for a, b, s in cand:
    if s >= TH:
        parent[find(b)] = find(a)


# 3. the search pipeline: parse filters -> hybrid retrieval with filters -> fuse -> collapse duplicates -> rerank
def parse(q):
    m = re.search(r"under\\s*(?:rs\\.?|₹)?\\s*(\\d[\\d,]*)", q.lower())
    limit = int(m.group(1).replace(",", "")) if m else None
    return re.sub(r"under\\s*(?:rs\\.?|₹)?\\s*\\d[\\d,]*", "", q, flags=re.I).strip(), limit


KW_WEIGHT = 0.3                                              # chosen on the labelled queries


def search(q, k=10, in_stock_only=True):
    if re.fullmatch(r"L\\d{5}", q.strip(), re.I):              # a listing code: exact lookup, no vectors needed
        return [ids.index(q.strip().upper())]
    text, limit = parse(q)
    ok = lambda i: (not in_stock_only or CAT[i]["in_stock"]) and (limit is None or CAT[i]["price"] <= limit)
    vec_ids, _ = index.knn_query(np.asarray(encode([text]), dtype="float32"), k=100, filter=lambda i: ok(int(i)))
    kw = bm25.get_scores(tokens(text))
    kw_ids = [i for i in np.argsort(-kw)[:300] if ok(i) and kw[i] > 0][:100]
    fused = {}
    for ranking, w in ((list(vec_ids[0]), 1.0), (kw_ids, KW_WEIGHT)):    # weighted RRF: meaning first, words help
        for p, i in enumerate(ranking, 1):
            fused[int(i)] = fused.get(int(i), 0) + w / (60 + p)
    seen, shortlist = set(), []
    for i in sorted(fused, key=lambda i: -fused[i]):
        if find(i) not in seen:                              # one listing per duplicate group
            seen.add(find(i)); shortlist.append(i)
        if len(shortlist) == 30:
            break
    return sorted(shortlist, key=lambda i: -cross_score(text, titles[i]))[:k]


import time
from fastapi import FastAPI, HTTPException
from fastapi.testclient import TestClient
from pydantic import BaseModel, Field

app = FastAPI(title="ShopSense search")
INDEX_VERSION = "listings_v1 (model: " + MODEL.split(" ")[0] + ")"


class Listing(BaseModel):
    id: str = Field(pattern=r"^L\\d{5}$")
    title: str = Field(min_length=3, max_length=200)
    seller: str
    price: int = Field(gt=0)
    in_stock: bool = True


@app.get("/health")
def health():
    return {"status": "ok", "listings": index.get_current_count() - len(DELETED), "index": INDEX_VERSION}


@app.get("/search")
def api_search(q: str, k: int = 10):
    if not 1 <= k <= 50:
        raise HTTPException(400, "k must be 1-50")
    return {"q": q, "results": [{"id": ids[i], "title": titles[i], "price": CAT[i]["price"]} for i in search(q, k)]}


@app.get("/similar/{listing_id}")
def api_similar(listing_id: str, k: int = 5):
    if listing_id not in ids:
        raise HTTPException(404, "unknown listing")
    i = ids.index(listing_id)
    got, _ = index.knn_query(E[i:i + 1], k=k + 10, filter=lambda j: int(j) not in DELETED and find(int(j)) != find(i))
    return {"id": listing_id, "similar": [ids[j] for j in got[0][:k]]}


DELETED = set()


@app.post("/listings")
def api_upsert(item: Listing):
    v = np.asarray(encode([item.title]), dtype="float32")
    same_seller = [j for j in range(len(CAT)) if CAT[j]["seller"] == item.seller and j not in DELETED]
    dup = next((ids[j] for j in same_seller if float(E[j] @ v[0]) >= TH), None)
    if dup:                                                    # stop duplicates at upload time
        return {"status": "duplicate", "of": dup}
    j = len(CAT)
    CAT.append(dict(item.model_dump(), fabric=None, item=None, colour=None, occasion=None, dup_of=None))
    titles.append(item.title); ids.append(item.id); parent.append(j)
    E.resize((j + 1, E.shape[1]), refcheck=False); E[j] = v[0]
    index.add_items(v, [j])                                    # added to HNSW without a rebuild
    return {"status": "added", "id": item.id}


@app.delete("/listings/{listing_id}")
def api_delete(listing_id: str):
    j = ids.index(listing_id)
    index.mark_deleted(j); DELETED.add(j)                     # HNSW marks deletes; rebuild later to reclaim space
    CAT[j]["in_stock"] = False
    return {"status": "deleted"}


client = TestClient(app)
print("health:", client.get("/health").json())
print("search:", [r["title"][:34] for r in client.get("/search", params={"q": "maroon silk saree for a wedding under 6000"}).json()["results"][:3]])
print("code  :", client.get("/search", params={"q": "L00042"}).json()["results"][0]["id"])
print("similar to L00007:", client.get("/similar/L00007").json()["similar"])
copy = CAT[100]
print("upload a reworded copy:", client.post("/listings", json={"id": "L09001", "title": copy["title"] + " new", "seller": copy["seller"], "price": copy["price"]}).json())
print("upload a new saree:", client.post("/listings", json={"id": "L09002", "title": "Arani silk saree, mehendi green, Karthigai", "seller": "S007", "price": 4200}).json())
print("found right away:", "L09002" in [r["id"] for r in client.get("/search", params={"q": "mehendi Arani saree"}).json()["results"]])
print("delete:", client.delete("/listings/L09002").json(), "| bad request:", client.post("/listings", json={"id": "X1", "title": "a", "seller": "S1", "price": 0}).status_code)

lat = []
for q, _ in QUERIES * 30:
    t = time.perf_counter(); client.get("/search", params={"q": q}); lat.append((time.perf_counter() - t) * 1000)
lat.sort()
print(f"300 searches: p50 {lat[149]:.0f} ms, p95 {lat[284]:.0f} ms (target p95 < 50 ms)")

n, d, M = 6_000_000, E.shape[1], 16
gb = n * (d * 4 + 2 * M * 4) / 1e9
print(f"memory for 6M listings, HNSW M={M}: {gb:.1f} GB vectors+links -> fits a 32 GB node with room for metadata")
`;

// ---------- stress-lab model (illustrative figures) ----------
const pct = (x) => `${Math.round(x * 100)}%`;
function outcome(on, designed) {
  let p95, ndcg, dupes, zero, notes = [];
  if (!designed) {                                   // first version: exact vector search, post-filter, one collection, no duplicate check
    p95 = on.growth ? 420 : 45;
    ndcg = 0.86 - (on.tanglish ? 0.12 : 0) - (on.upgrade ? 0.3 : 0);
    dupes = on.spam ? 6.0 : 1.2;
    zero = on.filter ? 0.15 : 0.02;
    notes.push('exact vector search over every listing, filters applied afterwards');
    if (on.growth) notes.push('10× listings: every search scans 10× more vectors');
    if (on.tanglish) notes.push('Tanglish words the model does not know land poorly');
    if (on.spam) notes.push('reworded copies fill the first page');
    if (on.filter) notes.push('"under ₹3,000, in stock" empties many pages');
    if (on.upgrade) notes.push('new-model vectors mixed with old ones: rankings scramble');
  } else {                                           // HNSW with in-search filters, hybrid + rerank, duplicate check at upload, versioned collections
    p95 = on.growth ? 16 : 12;
    ndcg = 0.92 - (on.tanglish ? 0.03 : 0);
    dupes = on.spam ? 0.2 : 0.05;
    zero = on.filter ? 0.006 : 0.01;
    notes.push('HNSW with filters inside the search, hybrid + rerank, duplicate check at upload');
    if (on.growth) notes.push('HNSW grows with log n; memory planned for 10×');
    if (on.tanglish) notes.push('keyword search and a word map catch Tanglish');
    if (on.spam) notes.push('copies stopped at upload, the rest collapsed into one result');
    if (on.filter) notes.push('filters applied during the graph walk');
    if (on.upgrade) notes.push('re-embedded into listings_v2, tested, then switched');
  }
  return { p95, ndcg, dupes, zero, status: notes.join('; ') + '.' };
}

function stressScene(on, designed) {
  const r = outcome(on, designed);
  const slow = r.p95 > 50, weak = r.ndcg < 0.85, dup = r.dupes > 0.5, empty = r.zero > 0.03;
  const s = {
    zone: Z(designed ? 'search with L2/L3 design' : 'first version', 6.4, 1.8, 16.0, 8.4, { c: designed ? 'teal' : 'slate' }),
    src: Cy('searches', 0, 1.6, { c: 'violet', r: 0.6, h: 0.9, fs: 10, sub: on.growth ? '10× listings' : '6M listings' }),
    g: on.growth ? Tl('catalogue\n× 10', 0, -2.4, { top: 1, c: 'coral', w: 1.8, d: 1.4, fs: 10 }) : null,
    t: on.tanglish ? Tl('Tanglish', 2.6, -2.4, { top: 1, c: 'coral', w: 1.8, d: 1.4, fs: 10 }) : null,
    sp: on.spam ? Tl('copied\nlistings', 5.2, -2.4, { top: 1, c: 'coral', w: 1.8, d: 1.4, fs: 10 }) : null,
    f: on.filter ? Tl('narrow\nfilter', 7.8, -2.4, { top: 1, c: 'coral', w: 1.8, d: 1.4, fs: 10 }) : null,
    u: on.upgrade ? Tl('new\nmodel', 10.4, -2.4, { top: 1, c: 'coral', w: 1.8, d: 1.4, fs: 10 }) : null,
    qe: B(designed ? 'embed +\nkeywords' : 'embed', 3.2, 1.6, { c: designed ? 'teal' : 'slate', w: 1.8, d: 1.4, h: 0.6, fs: 10 }),
    ix: B(designed ? 'HNSW +\nfilters' : 'scan all,\nfilter after', 6.4, 1.6, { c: slow ? 'coral' : 'blue', w: 2.0, d: 1.6, h: 1.0, fs: 10 }),
    rr: B(designed ? 'fuse +\nrerank' : 'no rerank', 9.6, 1.6, { c: designed ? 'teal' : 'slate', w: 1.8, d: 1.4, h: 0.6, fs: 10 }),
    lat: Tl(`p95\n${r.p95} ms`, 12.8, 0.2, { top: 1, c: slow ? 'coral' : 'green', w: 2.2, d: 1.6, fs: 10 }),
    q: Tl(`nDCG@10\n${r.ndcg.toFixed(2)}`, 12.8, 2.8, { top: 1, c: weak ? 'coral' : 'green', w: 2.2, d: 1.6, fs: 10 }),
    du: Tl(`copies per\npage ${r.dupes.toFixed(1)}`, 6.4, 4.8, { top: 1, c: dup ? 'coral' : 'green', w: 2.4, d: 1.6, fs: 10 }),
    ze: Tl(`zero results\n${pct(r.zero)}`, 9.6, 4.8, { top: 1, c: empty ? 'coral' : 'green', w: 2.4, d: 1.6, fs: 10 }),
  };
  const l = {
    a: L('src', 'qe', { flow: 1 }), b: L('qe', 'ix', { flow: 1 }), c: L('ix', 'rr', { flow: 1 }),
    d: L('rr', 'lat', { flow: 1, c: slow ? 'coral' : 'green' }), e: L('rr', 'q', { flow: 1, c: weak ? 'coral' : 'green' }),
    f: L('ix', 'du', { dash: 1, c: 'muted' }), g: L('rr', 'ze', { dash: 1, c: 'muted' }),
  };
  return { s, l };
}

// ---------- system design sandbox: choose the index ----------
const OPS_PER_MS = 2.5e6;                           // useful multiply-adds per millisecond on one core (illustrative)
function sandboxCompute(v) {
  const n = { s: 5e4, m: 1e6, l: 2e7 }[v.size];
  const d = Number(v.dims);
  const narrow = v.filter === 'narrow';
  let mem, ms, recall;
  if (v.index === 'flat') { mem = n * d * 4; ms = (narrow ? n * 0.01 : n) * d / OPS_PER_MS; recall = 1.0; }
  else if (v.index === 'ivf') { mem = n * d * 4 * 1.02; ms = 0.03 * n * d / OPS_PER_MS + 1; recall = narrow ? 0.55 : 0.95; }
  else if (v.index === 'hnsw') { mem = n * (d * 4 + 256); ms = (0.5 + 0.25 * Math.log2(Math.max(1, n / 1e4))) * Math.sqrt(d / 384) * (narrow ? 4 : 1); recall = narrow ? 0.95 : 0.98; }
  else { mem = n * d / 6; ms = 0.03 * n * d / 16 / OPS_PER_MS + 0.5; recall = narrow ? 0.6 : 0.95; }
  const p95 = ms * 1.3 + 8;                         // + query embedding and network
  const gb = mem / 1e9;
  const slow = p95 > 50, weak = recall < 0.95, big = gb > 32;
  const ok = !slow && !weak && !big;
  const name = { flat: 'Flat (exact)', ivf: 'IVF', hnsw: 'HNSW', ivfpq: 'IVF-PQ + re-rank' }[v.index];
  let verdict;
  if (big) verdict = `${name} needs about ${gb.toFixed(0)} GB of memory, over the 32 GB node. Use compression (IVF-PQ) or fewer dimensions.`;
  else if (slow) verdict = `p95 is about ${p95.toFixed(0)} ms, over 50 ms: ${v.index === 'flat' ? 'exact search scans every vector' : 'the index scans too much'} at this size. Use an approximate index.`;
  else if (weak) verdict = `Fast, but recall@10 is about ${recall.toFixed(2)}${narrow ? ': this index loses results when a narrow filter is applied afterwards' : ''}. Choose an index that filters during the search, or exact search on the filtered subset.`;
  else verdict = `${name}: p95 about ${p95.toFixed(0)} ms, recall@10 ${recall.toFixed(2)}, ${gb < 1 ? (gb * 1000).toFixed(0) + ' MB' : gb.toFixed(1) + ' GB'} of memory. Meets every target.`;
  const rows = [
    ['Search time p95', `${p95.toFixed(0)} ms`, 'under 50 ms', slow],
    ['Recall@10 vs exact', recall.toFixed(2), 'at least 0.95', weak],
    ['Memory', gb < 1 ? `${(gb * 1000).toFixed(0)} MB` : `${gb.toFixed(1)} GB`, 'at most 32 GB per node', big],
    ['Vectors scanned per query', v.index === 'flat' ? (narrow ? '1% (filtered subset)' : 'all') : v.index === 'hnsw' ? 'a few thousand' : '3%', 'as few as possible', false],
  ];
  const s = {
    zone: Z(`${{ s: '50k', m: '1M', l: '20M' }[v.size]} listings · ${d} dims${narrow ? ' · narrow filter' : ''}`, 5.0, 2.6, 13.4, 8.2, { c: ok ? 'teal' : 'slate' }),
    q: Cy('query', -0.4, 2.6, { c: 'violet', r: 0.6, h: 0.9, fs: 10 }),
    ix: B(name, 4.0, 2.6, { c: slow || weak ? 'coral' : 'blue', w: 2.6, d: 2.0, h: 0.4 + Math.min(1.4, gb / 20), fs: 10 }),
    lat: Tl(`p95\n${p95.toFixed(0)} ms`, 9.6, 0.6, { top: 1, c: slow ? 'coral' : 'green', w: 2.2, d: 1.6, fs: 10.5 }),
    rc: Tl(`recall\n${recall.toFixed(2)}`, 9.6, 2.8, { top: 1, c: weak ? 'coral' : 'green', w: 2.2, d: 1.6, fs: 10.5 }),
    mm: Tl(`memory\n${gb < 1 ? (gb * 1000).toFixed(0) + ' MB' : gb.toFixed(1) + ' GB'}`, 9.6, 5.0, { top: 1, c: big ? 'coral' : 'green', w: 2.2, d: 1.6, fs: 10.5 }),
  };
  const l = { a: L('q', 'ix', { flow: 1 }), b: L('ix', 'lat', { flow: 1, c: slow ? 'coral' : 'green' }), c: L('ix', 'rc', { flow: 1, c: weak ? 'coral' : 'green' }), d: L('ix', 'mm', { dash: 1, c: big ? 'coral' : 'muted' }) };
  return { ok, verdict, rows, scene: { s, l } };
}

export default {
  id: 'p6-project', phase: 6, phaseName: 'Embeddings and vector databases',
  title: 'Project: Similar Items and Duplicate Listings',
  sub: 'Make ShopSense search understand meaning, keep prices, stock and codes exact, stop duplicate listings, and stay fast on millions of listings within a memory budget.',
  time: '16–22 hours across three levels',
  outcomes: ['A labelled query set and an evaluation of keyword and vector search (precision, MRR, nDCG, duplicates per page)', 'A search pipeline with an HNSW index, filters during the search, hybrid fusion, duplicate grouping and reranking, plus a duplicate threshold chosen on labelled pairs', 'A FastAPI search service with /search, /similar and listing upload with duplicate checks, measured for p95 latency and sized for six million listings'],
  brief: {
    goal: 'Help shoppers like Priya find what they mean in their own words, show each saree once, respect filters exactly, and let sellers like Arun be found in theirs.',
    users: [['Priya, shopper', 'Types English, Tamil or Tanglish, often with a budget. Wants the right sarees on the first page, each once.'], ['Jones, category manager', 'Wants fewer zero-result searches and no walls of duplicates; measures add-to-cart.'], ['David, search engineer', 'Runs it: needs p95 under 50 ms, predictable memory, safe model upgrades.']],
    data: 'A generated catalogue of 3,000 listings with known duplicate groups, prices, stock and sellers, and labelled queries described by required attributes. Browser code uses the stand-in embedding model; Colab code uses a real multilingual model, or the stand-in without a download.',
    metric: 'Offline: precision@10, MRR and nDCG@10 on labelled queries, duplicates per page, filter violations per page, and duplicate-detection precision and recall. Service: p95 latency, memory per million listings.',
    nfr: ['Search p95 under 50 ms with no filter violations on the page.', 'Recall@10 of the index at least 0.95 against exact search.', 'Duplicate check precision at least 0.98, so honest sellers are not blocked.', 'Embedding model and index versioned together; switching models without downtime.'],
    deliverables: ['Repository with a README', 'Labelled query set and evaluation script', 'Embedding job and versioned collection', 'HNSW index with filtering, hybrid fusion and reranking', 'Duplicate detection with a chosen threshold and tests', 'FastAPI service: /search, /similar/{id}, POST /listings, DELETE /listings/{id}, /health', 'Index choice and memory plan from the sandbox, decision log'],
    uses: ['P6.01–P6.04 embeddings, similarity and thresholds', 'P6.05–P6.07 exact and approximate search, index types', 'P6.08 vector databases', 'P6.09 metadata filtering', 'P6.10–P6.11 hybrid search and reranking', 'P6.12 evaluation', 'P5.15 serving with FastAPI'],
  },
  studio: [
    { h: 'Empathise and define', p: 'Read the three interview snippets. What problem do they describe?', quotes: [['Priya, shopper', 'I typed "wedding silk saree, maroon" and got nothing. Then "silk saree" showed me the same saree forty times.'], ['Jones, category manager', 'Six percent of searches end at zero results. Duplicates push real sellers off the first page.'], ['David, search engineer', 'We have six million listings and a 50 ms budget. Price filters must never show a ₹9,000 saree to someone who asked for under ₹3,000.']], out: '<b>Output:</b> a problem statement: "Return relevant listings by meaning, each once, exactly within filters, in under 50 ms at p95 for six million listings, and stop duplicate uploads."' },
    { h: 'Ideate and frame', p: 'Compare three approaches before choosing one.', choice: { q: 'Which approach should you start with?', opts: [['Add more synonyms to keyword search', 'It helps common words, but shoppers and sellers write thousands of variations; it never catches up and does nothing for duplicates.'], ['Build the labelled query set first; then embeddings with exact search, then an ANN index, filters, hybrid fusion, duplicate grouping and reranking, measuring each step', 'Correct. Each addition fixes a measured failure: missed meaning, slowness, filter violations, codes, copies, ordering. Then make it a service and size it.'], ['Buy a managed vector database and send it everything', 'It stores vectors, but it does not choose your model, labels, filters, duplicate rule or evaluation; and it may not be needed at this size.']], a: 1 } },
    { h: 'Construction', p: 'Write tests first: a search with "under 3000" never returns a listing above ₹3,000; a reworded copy from the same seller is rejected at upload; a listing code returns exactly that listing; a deleted listing never appears.', out: '<b>Output:</b> tests such as <code>test_price_filter_never_violated</code>, <code>test_duplicate_upload_rejected</code> and <code>test_code_lookup_exact</code> passing.' },
    { h: 'Validate', p: 'Run the five stress scenarios and the two failure drills, in the stress lab and against your service. Choose the index for 50k, 1M and 20M listings in the sandbox, with and without a narrow filter.', out: '<b>Output:</b> a report with p95, nDCG@10, duplicates per page and zero-result rate per scenario, and an index choice per size that meets every target.' },
    { h: 'Retrospective', p: 'Record the embedding model and version, index type and settings, fusion weights, reranker, duplicate threshold, and what you monitor.', out: '<b>Output:</b> decision-log entries for each choice, with evidence.' },
  ],
  decision: {
    when: 'Before going live with six million listings',
    q: 'ShopSense already runs PostgreSQL for listings. Where should the vectors live?',
    opts: [
      ['A dedicated, distributed vector database cluster from day one', 'It scales far beyond today’s need, but adds a new system to run, a second copy of listing data to keep in sync, and cost before it is needed.', 'bad'],
      ['FAISS inside the search service’s memory', 'Fast, but no persistence, no SQL filters on fresh price and stock, and every restart rebuilds the index; updates and deletes become your problem.', 'bad'],
      ['pgvector with an HNSW index in the existing PostgreSQL, measured against the targets, with a plan to move if they are missed', 'Vectors sit next to price, stock and seller, filters are ordinary SQL, 6M × 384 fits on one node with read replicas, and the decision log records the numbers that would trigger a move to a dedicated database.', 'good'],
    ],
  },
  levels: [
    {
      n: 'L1', h: 'Make it find meaning', time: '5–7 hours',
      goal: 'Build the labelled query set, embed the catalogue, and measure keyword vs exact vector search, similar items and a first duplicate check.',
      checks: ['Write 30+ labelled queries in English, Tanglish and with codes, each with the attributes a relevant listing must have', 'Embed every listing title (normalised) and run exact top-k search', 'Score precision@10, MRR, nDCG@10 and duplicates per page for keyword and vector search', 'Show similar items for a listing, and list same-seller pairs above a similarity threshold', 'In Colab, repeat with a real multilingual model and compare'],
      code: { why: 'Starter: a generated catalogue with known duplicates, the stand-in embedding model, keyword vs exact vector search on labelled queries, similar items and a first duplicate count. Runs in the browser.', src: L1 },
      hint: 'Vector search fixes the missed meaning, but copies still crowd the page, filters are ignored and codes fail. Those are L2’s jobs (P6.09–P6.11).',
    },
    {
      n: 'L2', h: 'Make it right and fast', time: '6–8 hours',
      goal: 'Add an HNSW index that filters during the search, hybrid fusion with keywords, code lookup, duplicate grouping with a chosen threshold, and reranking.',
      checks: ['Build an HNSW index and check recall@10 against exact search', 'Parse price limits and apply price and stock filters inside the search', 'Fuse keyword and vector results (weighted RRF) and send listing codes to an exact lookup', 'Choose the duplicate threshold on labelled pairs (precision ≥ 0.98) and collapse groups to one result', 'Rerank the top 30 and compare L1 and L2 on every metric'],
      code: { colab: true, why: 'Starter: hnswlib with filters, BM25 with rank_bm25, weighted RRF, a duplicate threshold sweep and grouping, reranking, and an L1-vs-L2 report. Uses a real embedding model in Colab (stand-in without a download).', src: L2 },
      hint: 'Fusion weights and thresholds are chosen on labelled data, not by taste: in the starter, equal-weight fusion lowered precision, so keywords get weight 0.3 (P6.10, P6.12).',
    },
    {
      n: 'L3', h: 'Make it a service', time: '5–7 hours',
      goal: 'Serve search with FastAPI, add and delete listings without rebuilding the index, block duplicate uploads, and measure latency and memory.',
      checks: ['Expose /search, /similar/{id}, POST /listings, DELETE /listings/{id} and /health with typed requests', 'Check new listings against the seller’s existing ones before adding them to the index', 'Add new listings to HNSW live; mark deletes and plan periodic rebuilds', 'Measure p50 and p95 over 300 searches, and estimate memory for 6M listings', 'Choose the index for each catalogue size in the sandbox and record the model and index version'],
      code: { colab: true, why: 'Starter: the L2 pipeline behind FastAPI with search, similar items, upload with duplicate check, delete, health, a 300-search latency test and a memory estimate, tested with TestClient.', src: L3 },
      hint: 'Version the collection with the embedding model name; a new model means a new collection and an atomic switch (P6.08).',
    },
  ],
  stressSub: 'Turn on the hard days and compare the first version with the L2/L3 design',
  stressCols: ['First version', 'With L2/L3 design'],
  stressDefault: { spam: true },
  stressRows(on) {
    const a = outcome(on, false), b = outcome(on, true);
    return [
      ['Search time p95', [`${a.p95} ms`, a.p95 > 50], [`${b.p95} ms`, false, true]],
      ['Ranking quality (nDCG@10)', [a.ndcg.toFixed(2), a.ndcg < 0.85], [b.ndcg.toFixed(2), false, true]],
      ['Copies of one listing per page', [a.dupes.toFixed(1), a.dupes > 0.5], [b.dupes.toFixed(1), false, true]],
      ['Searches with zero results', [pct(a.zero), a.zero > 0.03], [pct(b.zero), false, true]],
      ['What happened', [a.status, true], [b.status, false, true]],
    ];
  },
  stressScene,
  stress: [
    { id: 'growth', h: 'Catalogue × 10', p: 'Sale-season onboarding brings ten times the listings.' },
    { id: 'tanglish', h: 'Tanglish searches', p: 'Many shoppers type "arakku pattu pudavai kalyanam".' },
    { id: 'spam', h: 'Copied listings', p: 'A seller uploads the same saree dozens of times, reworded.' },
    { id: 'filter', h: 'Narrow filter', p: '"Silk, under ₹3,000, in stock, delivers to Madurai" passes 1% of listings.' },
    { id: 'upgrade', h: 'New embedding model', p: 'A better model is released; its vectors are not comparable with the old ones.' },
  ],
  sandbox: {
    sub: 'Choose the index: p95 under 50 ms, recall@10 at least 0.95, memory at most 32 GB per node',
    aria: 'Vector index design for ShopSense search',
    howto: 'Pick one option in each box. The picture, verdict and table update. Find an index that meets every target for each catalogue size, then try the narrow filter. Figures are illustrative.',
    controls: [
      { id: 'index', label: 'Index', def: 'flat', opts: [['flat', 'Flat'], ['ivf', 'IVF'], ['hnsw', 'HNSW'], ['ivfpq', 'IVF-PQ']], help: 'Exact, clusters, graph, or compressed codes with re-ranking (P6.07).' },
      { id: 'size', label: 'Listings', def: 'm', opts: [['s', '50k'], ['m', '1M'], ['l', '20M']], help: 'How many vectors the index holds.' },
      { id: 'dims', label: 'Dimensions', def: 384, opts: [[384, '384'], [1024, '1,024']], help: 'Set by the embedding model (P6.02); more dims, more memory and work.' },
      { id: 'filter', label: 'Filter', def: 'none', opts: [['none', 'None'], ['narrow', 'Narrow (1%)']], help: 'A narrow filter passes 1% of listings (P6.09).' },
    ],
    compute: sandboxCompute,
    frames: [{ index: 'flat', size: 'm', dims: 384, filter: 'none' }, { index: 'hnsw', size: 'm', dims: 384, filter: 'none' }],
    note: 'Model: about 2.5 million multiply-adds per millisecond per core; IVF and IVF-PQ scan 3% of vectors; HNSW time grows with log n; p95 = 1.3 × search time + 8 ms for query embedding and network; HNSW adds 256 bytes of links per vector; IVF-PQ keeps about d/6 bytes per vector in RAM with full vectors on disk for re-ranking; post-filtering indexes lose recall under narrow filters.',
  },
  drills: [
    { h: 'Search results changed overnight', p: 'Nothing was deployed, but the next morning nDCG on the labelled set has dropped from 0.92 to 0.71. What happened, and what do you do?', a: 'Check whether vectors from two models ended up in one collection, for example a backfill job that used a newer model. Compare the model version stored with each vector, roll the alias back to the last good collection, re-embed the affected listings with the pinned model, and add a check that refuses writes with a different model version.' },
    { h: 'An honest seller is blocked', p: 'Arun uploads a new saree in a different colour, and it is rejected as a duplicate of his older listing. What now?', a: 'Let him through manually, then look at the pair: the titles differ only in the colour word, so similarity is above the threshold. Add the case to the labelled pairs, compare attributes (colour, price) before blocking, or route borderline scores (0.93–0.97) to review instead of rejecting, and re-check precision on the labelled set.' },
  ],
  review: [
    ['Why not use only vector search?', 'Embeddings miss exact codes, numbers and rare names, and cannot apply price or stock rules; keyword search, metadata filters and code lookup cover those, and a reranker fixes ordering.'],
    ['How do you know the ANN index is good enough?', 'Measure recall@10 against exact search on real queries, together with p95 latency and memory, with and without filters, and tune efSearch or nprobe to the targets.'],
    ['How would you change the embedding model safely?', 'Re-embed into a new versioned collection, evaluate it on the labelled set and slices, switch traffic atomically, keep the old collection for rollback, and never mix models in one collection.'],
  ],
  side: { h: 'Side lab: complete the look (2–3 hours)', p: 'For a saree listing, recommend a matching blouse piece and jewellery: embed listings from other categories, search across categories with filters, and compare "similar" (same kind) with "goes with" (complementary). Label 30 cases by hand and report which approach shoppers would prefer.' },
  next: 'Phase 7 turns search into answers: ingesting documents, chunking, embeddings, vector databases and retrieval feed an LLM that answers with citations (RAG).',
};
