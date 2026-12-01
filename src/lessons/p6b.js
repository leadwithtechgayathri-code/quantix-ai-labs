import { B, Tl, T, L, Cy, row, bars, mg } from '../kit.js';
import { EMB, ST } from './p6shared.js';

const DATA = '#c4cdfb', GOOD = '#c1e4b1', BAD = '#ffc4b1', SIGNAL = '#fddf98', MODEL = '#d9cafb';

// ===================================================================== P6.05
const l05 = {
  id: 'p6-05', title: 'Vector search: exact nearest neighbours', time: '35 minutes',
  sub: 'Exact (brute-force) vector search scores the query against every stored vector and keeps the top k. It is simple, always correct and fast enough for up to about a million vectors, especially with batching. Beyond that, the cost of n × d multiplications per query pushes you to approximate indexes.',
  plain: 'To find the five sarees closest to a request, an assistant could walk past every saree in the warehouse and compare each one. That always finds the true best five, and in a small shop it takes a minute. In a warehouse of ten million sarees, the walk takes all day.',
  terms: [
    ['k-nearest neighbours (k-NN)', 'The k stored vectors most similar to the query.'],
    ['Exact / brute-force search', 'Scoring every vector; always returns the true top k.'],
    ['Top-k selection', 'Keeping the k best scores without sorting everything (heap, argpartition).'],
    ['Batching', 'Scoring many queries at once as one matrix product.'],
    ['Ground truth', 'Exact results used to measure an approximate index (P6.06).'],
    ['Recap', 'Nearest listings with NumPy (P3.07); exact vs IVF in the P3 project.'],
  ],
  learn: ['Implement exact top-k search and explain its cost', 'Speed it up with partial sorting and batching', 'Decide when exact search is enough and when an index is needed'],
  legend: [[SIGNAL, 'query'], [DATA, 'stored vector'], [GOOD, 'top k'], [BAD, 'cost']],
  steps: [
    {
      lv: 'f', t: 'Score every listing', b: ['Exact search compares the query with every stored vector, here with the dot product of unit vectors, and keeps the best k.', 'Nothing is skipped, so the answer is always the true nearest neighbours.'],
      n: 'Every listing gets a score; green: the top 3.',
      s: mg(row('v', ['Banarasi\n0.99', 'pattu\n0.98', 'silk kurta\n0.96', 'soft silk\n0.91', 'Chettinad\n0.55', 'kurti\n0.47'], { x: 4.8, y: -1.6, dx: 0, dy: 1.7, c: 'slate', w: 2.4, d: 1.3, top: 1, fs: 10 }), {
        v0: { c: 'green' }, v1: { c: 'green' }, v2: { c: 'green' },
        q: Tl('query\n[0.92, 0.38]', 0, 2.6, { top: 1, c: 'amber', w: 2.4, d: 1.6, fs: 10 }),
      }),
      l: { a: L('q', 'v0', { flow: 1, c: 'green' }), b: L('q', 'v1', { flow: 1, c: 'green' }), c: L('q', 'v2', { flow: 1, c: 'green' }), d: L('q', 'v4', { dash: 1, c: 'muted' }) },
    },
    {
      lv: 'f', t: 'Keep the top k, do not sort everything', b: ['You need only the best 10 of a million scores. A heap or NumPy’s argpartition finds them in one pass, then you sort just those 10.', 'Same answer as a full sort, with much less work.'],
      n: 'Bars: scores; green: the k = 3 kept.',
      clear: true,
      s: mg(bars('s', [0.55, 0.99, 0.47, 0.96, 0.91, 0.98, 0.3, 0.6].map((v) => v * 2.6), { x: 0, y: 0, dx: 1.0, c: 'slate', w: 0.6, d: 0.6 }), { s1: { c: 'green' }, s3: { c: 'green' }, s5: { c: 'green' },
        t: T('one pass, keep 3', 3.6, 3.2, { z: 0.1, fs: 12, b: 1, c: 'green' }) }),
    },
    {
      lv: 'i', t: 'Cost grows with n × d', b: ['Each query costs n × d multiplications: 20,000 × 64 takes about half a millisecond, but 10M × 384 is 3.8 billion operations and 15 GB of memory read per query.', 'Time grows in a straight line with the catalogue size.'],
      n: 'Bars: time per query, illustrative, one CPU (log scale).',
      clear: true,
      s: mg(bars('c', [0.4, 1.4, 2.4, 3.4], { x: 0, y: 0, dx: 2.0, c: 'amber', w: 1.0, d: 1.0, labels: ['20k: 0.5 ms', '100k: 5 ms', '1M: 50 ms', '10M: 1.6 s'] }), { c3: { c: 'coral' } }),
    },
    {
      lv: 'i', t: 'Batch many queries together', b: ['Scoring 100 queries at once is one matrix product (100 × d) · (d × n), which CPUs and GPUs do far faster than 100 separate loops.', 'Useful for offline jobs: finding duplicates across a whole catalogue, or computing similar items for every listing overnight.'],
      n: 'One matrix product scores every query against every listing.',
      clear: true,
      s: {
        q: B('queries\n100 × 384', 0, 1.4, { c: 'amber', w: 2.0, d: 2.4, h: 0.8, fs: 10 }),
        x: B('listings\n384 × 20,000', 4.0, 1.4, { c: 'blue', w: 2.6, d: 2.4, h: 0.8, fs: 10 }),
        s: B('scores\n100 × 20,000', 8.4, 1.4, { c: 'green', w: 2.6, d: 2.4, h: 0.8, fs: 10 }),
        t: T('0.07 ms per query in a batch', 4.0, 5.0, { z: 0.1, fs: 12, b: 1, c: 'green' }),
      },
      l: { a: L('q', 'x', { flow: 1 }), b: L('x', 's', { flow: 1, c: 'green' }) },
    },
    {
      lv: 'a', t: 'When exact search is the right choice', b: ['Up to roughly 100k–1M vectors, a flat (exact) index answers in milliseconds with perfect recall and no tuning. It is also the ground truth for measuring any approximate index, and the right tool after a filter leaves only a few thousand candidates (P6.09).', 'In FAISS this is <code>IndexFlatIP</code>; every vector database has an exact mode.'],
      n: 'Green: good uses of exact search.',
      clear: true,
      s: mg(row('u', ['up to\n~1M vectors', 'ground truth\nfor recall', 'after a narrow\nfilter', 'offline\nbatch jobs'], { x: 0, y: 0, dx: 2.8, c: 'green', w: 2.4, d: 1.8, top: 1, fs: 10 }), {}),
    },
    {
      lv: 'a', t: 'Where it breaks', b: ['At 10M listings and 200 searches a second during a sale, exact search would need about 320 CPU-seconds of work every second: hundreds of cores, just for search.', 'Approximate nearest neighbour indexes (P6.06–P6.07) scan a small fraction of the vectors and answer in about a millisecond.'],
      n: 'Bars: CPU-seconds needed per second vs available on one 16-core server.',
      warn: true,
      clear: true,
      s: mg(bars('w', [3.2, 0.16], { x: 0, y: 0, dx: 3.0, c: 'coral', w: 1.6, d: 1.6, labels: ['needed: 320', 'have: 16'] }), { w1: { c: 'green' } }),
    },
  ],
  math: {
    blocks: [
      { h: 'Exact k-NN', f: 'top-k { q · xᵢ : i = 1 … n }' },
      { h: 'Cost per query', f: 'n × d multiplications;  memory read: n × d × 4 bytes' },
      { h: 'Batch', f: 'S = Q Xᵀ        Q: b × d, X: n × d, S: b × n' },
    ],
    example: {
      intro: '10M listings, d = 384, 200 queries a second.',
      steps: ['Per query: 10⁷ × 384 = <b>3.84 × 10⁹</b> multiplications, 15.4 GB read', 'Per second: 200 × 3.84 × 10⁹ = 7.7 × 10¹¹ operations', 'At ~2.4 × 10⁹ useful operations per core-second that is about <b>320 cores</b>; an ANN index scanning 1% needs about 3.'],
    },
  },
  code: {
    scratch: { why: 'Exact search over six listings in pure Python: score every one, keep the top 3 with a heap, count the multiplications.', src: `import heapq

listings = {"pattu, arakku": [0.9, 0.4], "Banarasi bridal": [0.95, 0.3], "soft silk": [0.7, 0.7],
            "Chettinad cotton": [0.2, 0.98], "cotton kurti": [0.1, 0.99], "silk kurta": [0.8, 0.6]}
query = [0.92, 0.38]

ops = 0
scores = []
for name, v in listings.items():           # exact search: score every single listing
    s = sum(a * b for a, b in zip(query, v)); ops += len(v)
    scores.append((s, name))
top = heapq.nlargest(3, scores)           # keep only the best k
print("top 3:", [(name, round(s, 3)) for s, name in top])
print(f"multiplications: {ops} = {len(listings)} listings x {len(query)} numbers")
print(f"for 10M listings x 384 numbers: {10_000_000 * 384:,} per query")` },
    library: { why: 'NumPy exact search over 20,000 vectors: full sort vs argpartition, one query vs a batch of 100, and an extrapolation to 10M listings.', src: `${EMB}
import time
rng = np.random.default_rng(0)
n, d = 20_000, 64
centres = rng.normal(size=(50, d))
X = centres[rng.integers(0, 50, n)] + 0.35 * rng.normal(size=(n, d))
X /= np.linalg.norm(X, axis=1, keepdims=True)
q = X[123] + 0.1 * rng.normal(size=d); q /= np.linalg.norm(q)

t = time.perf_counter(); s = X @ q; t_score = time.perf_counter() - t
t = time.perf_counter(); full = np.argsort(-s)[:10]; t_sort = time.perf_counter() - t
t = time.perf_counter(); part = np.argpartition(-s, 10)[:10]; part = part[np.argsort(-s[part])]; t_part = time.perf_counter() - t
print("same top 10 with argpartition:", list(full) == list(part))
print(f"scoring {n:,} vectors: {t_score * 1000:.1f} ms | full sort {t_sort * 1000:.1f} ms | partial {t_part * 1000:.1f} ms")

Q = X[:100] + 0.1 * rng.normal(size=(100, d))          # 100 queries at once: one matrix product
t = time.perf_counter(); S = Q @ X.T; t_batch = time.perf_counter() - t
print(f"100 queries as one batch: {t_batch * 1000:.1f} ms ({t_batch * 10:.2f} ms per query)")
per_vec = t_score / n
print(f"extrapolated, one query over 10M x 384: ~{per_vec * 10_000_000 * 384 / d:.1f} s on this machine")` },
    prod: { colab: true, why: 'FAISS IndexFlatIP: exact search over 100,000 vectors for 200 queries, then the real catalogue searched with a model’s embeddings (outputs shown here are from the offline stand-in).', src: `${EMB}
${ST}
import time
import numpy as np, faiss

rng = np.random.default_rng(0)
n, d = 100_000, 384
X = rng.normal(size=(200, d))[rng.integers(0, 200, n)] + 0.5 * rng.normal(size=(n, d))
X = (X / np.linalg.norm(X, axis=1, keepdims=True)).astype("float32")
Q = X[:200] + 0.01 * rng.normal(size=(200, d)).astype("float32")
faiss.normalize_L2(Q)

index = faiss.IndexFlatIP(d)                 # exact search by inner product (= cosine for unit vectors)
index.add(X)
t = time.perf_counter(); D, I = index.search(Q, 10); dt = time.perf_counter() - t
print(f"exact search: {index.ntotal:,} vectors, 200 queries in {dt * 1000:.0f} ms ({dt / 200 * 1000:.2f} ms per query)")
print("query 0 found itself first:", int(I[0, 0]) == 0, "| score", round(float(D[0, 0]), 3))

cat = np.asarray(encode(CATALOG), dtype="float32")
small = faiss.IndexFlatIP(cat.shape[1]); small.add(cat)
qv = np.asarray(encode(["maroon silk saree for a wedding"]), dtype="float32")
D, I = small.search(qv, 3)
print("catalogue:", [CATALOG[i][:34] for i in I[0]])` },
  },
  industry: {
    when: ['Collections up to about a million vectors.', 'Measuring the recall of approximate indexes; offline batch similarity jobs.'],
    baseline: 'Start with a flat index and measure latency at your real size and traffic; switch to ANN only when exact search misses the latency or cost target.',
    tools: ['NumPy and PyTorch matrix products', 'FAISS IndexFlatIP / IndexFlatL2 (CPU and GPU)', 'Exact mode in vector databases'],
    tradeoffs: ['Exact: perfect recall and no tuning, but cost grows linearly with n.', 'GPUs make exact search fast for millions of vectors, at GPU prices.'],
    failures: ['Sorting all scores for every query.', 'Building a complex ANN index for 20,000 vectors.', 'Measuring ANN recall against nothing, because no exact baseline was kept.'],
    shopsense: 'ShopSense’s nightly "similar items" job uses exact batched search per category (at most 300k listings each); live search over the full 6M catalogue uses an ANN index.',
    interview: [
      ['What is the complexity of brute-force vector search?', 'O(n·d) per query; batched queries become a matrix product.'],
      ['When is exact search preferable to ANN?', 'For small collections, as ground truth, after narrow filters, and when perfect recall matters more than latency.'],
    ],
  },
  quiz: [
    { q: 'Exact search over n vectors of d numbers costs…', opts: ['n + d', 'n × d per query', 'd only', 'log n'], a: 1, why: 'Score every vector.' },
    { q: 'Best way to get the top 10 of a million scores?', opts: ['Sort all', 'argpartition or a heap, then sort 10', 'Random sample', 'Average'], a: 1, why: 'One pass.' },
    { q: 'Batching 100 queries turns search into…', opts: ['A loop', 'One matrix product', 'A database join', 'A hash lookup'], a: 1, why: 'Q·Xᵀ.' },
    { q: 'Which is a good use of exact search?', opts: ['10B vectors at 1 ms', 'Ground truth for ANN recall', 'Mobile phones only', 'Never'], a: 1, why: 'Exact results to compare.' },
    { q: 'Memory read per query for 10M × 384 float32?', opts: ['15 MB', '1.5 GB', 'About 15 GB', '150 GB'], a: 2, why: '10⁷ × 384 × 4 bytes.' },
  ],
  exercise: {
    task: ['Write <code>top_k(scores, k)</code>: return a list of Python ints, the indices of the k largest scores, best first, without sorting the whole array.'],
    starter: `import numpy as np


def top_k(scores, k):
    pass


print(top_k(np.array([0.1, 0.9, 0.4, 0.8, 0.3]), 3))`,
    check: `import numpy as np
assert top_k(np.array([0.1, 0.9, 0.4, 0.8, 0.3]), 3) == [1, 3, 2]
assert top_k(np.array([5.0, 1.0]), 1) == [0]
r = np.random.default_rng(0).random(1000)
assert top_k(r, 5) == [int(i) for i in np.argsort(-r)[:5]]`,
    solution: `import numpy as np


def top_k(scores, k):
    idx = np.argpartition(-scores, k - 1)[:k]
    return [int(i) for i in idx[np.argsort(-scores[idx])]]


print(top_k(np.array([0.1, 0.9, 0.4, 0.8, 0.3]), 3))`,
    hint: 'np.argpartition(-scores, k - 1)[:k], then order those k by score.',
  },
};

// ===================================================================== P6.06
const l06 = {
  id: 'p6-06', title: 'Approximate nearest neighbour search', time: '40 minutes',
  sub: 'Approximate nearest neighbour (ANN) search looks only at the most promising part of the collection, so it answers in about a millisecond instead of seconds, while occasionally missing a true neighbour. You measure how many it misses (recall@k against exact search) and tune the index until speed and recall both meet the target.',
  plain: 'Instead of walking past every saree, the assistant first goes to the right aisle (silk, wedding) and checks only there. Usually the best sarees are in that aisle; once in a while the perfect one was shelved in the next aisle and is missed. Checking two or three aisles catches most of those.',
  terms: [
    ['ANN', 'Approximate nearest neighbour search: fast, usually correct, not guaranteed.'],
    ['Recall@k', 'Share of the true top k (from exact search) that the ANN index returned.'],
    ['IVF', 'Inverted file index: cluster vectors and search only the nearest clusters.'],
    ['HNSW', 'Hierarchical navigable small world: a graph of neighbours searched by walking it.'],
    ['nprobe / efSearch', 'Knobs that make IVF and HNSW search more (slower, higher recall).'],
    ['Operating point', 'The chosen setting on the speed–recall curve.'],
  ],
  learn: ['Explain why ANN trades a little recall for a lot of speed', 'Measure recall@k against exact search', 'Tune nprobe and efSearch to an operating point that meets both targets'],
  legend: [[SIGNAL, 'query'], [DATA, 'vectors'], [GOOD, 'searched / found'], [BAD, 'missed']],
  steps: [
    {
      lv: 'f', t: 'Search only the promising part', b: ['ANN indexes organise vectors in advance, so that a query can jump to the right neighbourhood and score only a few percent of them.', 'Here vectors are grouped into buckets; the query checks only the bucket nearest to it.'],
      n: 'Green: the one bucket searched. Grey: skipped.',
      s: {
        q: Tl('query', 0, 2.4, { top: 1, c: 'amber', w: 1.8, d: 1.4, fs: 10.5 }),
        a: B('silk\nbucket', 4.4, 0, { c: 'green', w: 2.2, d: 1.8, h: 0.8, fs: 10 }),
        b: B('mixed\nbucket', 4.4, 3.0, { c: 'slate', w: 2.2, d: 1.8, h: 0.8, fs: 10 }),
        c: B('cotton\nbucket', 8.4, 1.5, { c: 'slate', w: 2.2, d: 1.8, h: 0.8, fs: 10 }),
        t: T('scanned 2 of 7 vectors', 4.4, 6.0, { z: 0.1, fs: 12, b: 1, c: 'green' }),
      },
      l: { a: L('q', 'a', { flow: 1, c: 'green' }) },
    },
    {
      lv: 'f', t: 'The price: sometimes a miss', b: ['A query near the edge of a bucket may have its true nearest neighbour in the next bucket. In the code below, the approximate answer is "pattu" while the exact answer is "soft silk", which sat in the mixed bucket.', 'Checking more buckets fixes most misses, at the cost of more work.'],
      n: 'Coral: the true neighbour that was skipped.',
      warn: true,
      clear: true,
      s: {
        q: Tl('query near\nthe edge', 0, 1.5, { top: 1, c: 'amber', w: 2.2, d: 1.6, fs: 10 }),
        a: Tl('silk bucket:\nfound "pattu"', 4.8, 0, { top: 1, c: 'green', w: 2.6, d: 1.6, fs: 10 }),
        b: Tl('mixed bucket:\n"soft silk"\n(true nearest)', 4.8, 3.0, { top: 1, c: 'coral', w: 2.6, d: 2.0, fs: 10 }),
      },
      l: { a: L('q', 'a', { flow: 1, c: 'green' }), b: L('q', 'b', { dash: 1, c: 'coral' }) },
    },
    {
      lv: 'i', t: 'Three families of ANN index', b: ['<b>Clustering (IVF):</b> k-means centres, one list per centre; search the nearest few lists. <b>Graphs (HNSW):</b> each vector links to its neighbours; walk the graph towards the query. <b>Compression (PQ):</b> store small codes instead of full vectors, so more fit in memory and scoring is cheaper.', 'Real indexes combine them, such as IVF-PQ. P6.07 shows how each works.'],
      n: 'Three ideas, often combined.',
      clear: true,
      s: mg(row('f', ['clustering\nIVF', 'graphs\nHNSW', 'compression\nPQ'], { x: 0, y: 0, dx: 3.0, c: 'teal', w: 2.6, d: 1.8, top: 1, fs: 11 }), {
        c: Tl('combined:\nIVF-PQ', 3.0, 3.0, { top: 1, c: 'violet', w: 2.6, d: 1.6, fs: 10.5 }),
      }),
      l: { a: L('f0', 'c', { dash: 1, c: 'muted' }), b: L('f2', 'c', { dash: 1, c: 'muted' }) },
    },
    {
      lv: 'i', t: 'Measure recall against exact search', b: ['Run the same queries through exact search and the ANN index; recall@10 is the share of the exact top 10 that the index also returned.', 'With a small IVF index: one bucket scans 1.7% of vectors at recall 0.69; four buckets scan 6% at 0.96; sixteen scan 25% at 1.00.'],
      n: 'Bars: recall@10 for nprobe 1, 2, 4, 8 and 16.',
      clear: true,
      s: mg(bars('r', [0.69, 0.89, 0.96, 0.99, 1.0].map((v) => v * 3), { x: 0, y: 0, dx: 1.6, c: 'green', w: 0.9, d: 0.9, labels: ['1: 1.7%', '2: 3.2%', '4: 6.3%', '8: 12.7%', '16: 24.6%'] }), { r0: { c: 'coral' } }),
    },
    {
      lv: 'a', t: 'Choose an operating point', b: ['Every index has a knob: nprobe for IVF, efSearch for HNSW. Turning it up raises recall and latency together. Plot the curve on your own data and pick the cheapest setting that meets both targets, for example recall@10 ≥ 0.95 and p95 under 20 ms.', 'With HNSW on 100,000 vectors: ef 10 gives recall 0.73, ef 50 gives 0.97 at 0.08 ms, ef 200 gives 0.995 at 0.16 ms.'],
      n: 'Green: the setting that meets recall ≥ 0.95 at the lowest cost.',
      clear: true,
      s: mg(row('o', ['ef 10\nrecall 0.73\n0.04 ms', 'ef 50\nrecall 0.97\n0.08 ms', 'ef 200\nrecall 0.995\n0.16 ms'], { x: 0, y: 0, dx: 3.0, c: 'slate', w: 2.6, d: 2.0, top: 1, fs: 10 }), { o0: { c: 'coral' }, o1: { c: 'green' } }),
    },
    {
      lv: 'a', t: 'Costs beyond query speed', b: ['Indexes also differ in <b>build time</b> (HNSW is slow to build), <b>memory</b> (graphs add links; PQ shrinks vectors), <b>updates and deletes</b> (graph deletes are only marked), and <b>filters</b>, which can break the assumptions ANN relies on (P6.09).', 'Public benchmarks (ann-benchmarks) compare libraries, but your vectors, sizes and filters decide.'],
      n: 'Choose with all five costs in view.',
      clear: true,
      s: mg(row('k', ['query\nspeed', 'recall', 'build\ntime', 'memory', 'updates,\nfilters'], { x: 0, y: 0, dx: 2.4, c: 'amber', w: 2.0, d: 1.6, top: 1, fs: 10 }), {}),
    },
  ],
  math: {
    blocks: [
      { h: 'Recall@k', f: 'recall@k = |ANN top-k ∩ exact top-k| / k        averaged over test queries' },
      { h: 'Work for IVF', f: '≈ nlist × d (find nearest centres) + (nprobe / nlist) × n × d (scan lists)' },
      { h: 'Speed-up', f: '≈ n / vectors scanned' },
    ],
    example: {
      intro: 'n = 1,000,000 vectors in nlist = 1,000 lists; nprobe = 8.',
      steps: ['Centres: 1,000 dot products', 'Lists: 8/1,000 × 1,000,000 = 8,000 vectors', 'Total ≈ 9,000 vs 1,000,000 for exact: about <b>110× less work</b>, typically with recall@10 around 0.95 (measure it).'],
    },
  },
  code: {
    scratch: { why: 'Buckets by hand: assign seven points to the nearest of three centres, search only the query’s bucket, and see it miss the true nearest neighbour.', src: `# Approximate search idea: put points into buckets around 3 centres, then search only the nearest bucket
centres = {"silk": (0.9, 0.3), "cotton": (0.15, 0.95), "mixed": (0.6, 0.7)}
points = {"pattu": (0.92, 0.35), "Banarasi": (0.95, 0.25), "soft silk": (0.75, 0.62),
          "Chettinad": (0.2, 0.97), "kurti": (0.1, 0.99), "silk kurta": (0.65, 0.68), "khadi": (0.3, 0.9)}
d2 = lambda a, b: (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2
bucket = {p: min(centres, key=lambda c: d2(v, centres[c])) for p, v in points.items()}
print("buckets:", bucket)

query = (0.8, 0.5)
qb = min(centres, key=lambda c: d2(query, centres[c]))
candidates = [p for p in points if bucket[p] == qb]
approx = min(candidates, key=lambda p: d2(points[p], query))
exact = min(points, key=lambda p: d2(points[p], query))
print(f"query bucket: {qb} | scanned {len(candidates)} of {len(points)} points")
print("approximate answer:", approx, "| exact answer:", exact, "| match:", approx == exact)` },
    library: { why: 'A small IVF index in NumPy: k-means into 64 lists, then recall@10 and the share of vectors scanned for nprobe 1 to 16.', src: `${EMB}
rng = np.random.default_rng(1)
n, d, k = 20_000, 64, 10
X = rng.normal(size=(50, d))[rng.integers(0, 50, n)] + 0.6 * rng.normal(size=(n, d))
X /= np.linalg.norm(X, axis=1, keepdims=True)
Q = X[rng.integers(0, n, 50)] + 0.3 * rng.normal(size=(50, d)); Q /= np.linalg.norm(Q, axis=1, keepdims=True)

nlist = 64                                          # a tiny IVF index: k-means centres + one bucket per centre
C = X[rng.choice(n, nlist, replace=False)]
for _ in range(8):
    assign = np.argmax(X @ C.T, axis=1)
    C = np.stack([X[assign == j].mean(0) if np.any(assign == j) else C[j] for j in range(nlist)])
    C /= np.linalg.norm(C, axis=1, keepdims=True)
assign = np.argmax(X @ C.T, axis=1)
buckets = [np.where(assign == j)[0] for j in range(nlist)]

exact = [set(np.argsort(-(X @ q))[:k]) for q in Q]
for nprobe in [1, 2, 4, 8, 16]:
    rec, scanned = 0, 0
    for q, ex in zip(Q, exact):
        cand = np.concatenate([buckets[j] for j in np.argsort(-(C @ q))[:nprobe]])
        found = cand[np.argsort(-(X[cand] @ q))[:k]]
        rec += len(ex & set(found)) / k; scanned += len(cand)
    print(f"nprobe {nprobe:2}: recall@10 {rec / len(Q):.2f}, scanned {scanned / len(Q) / n:5.1%} of vectors")` },
    prod: { colab: true, why: 'An HNSW index with hnswlib on 100,000 vectors: build time, then recall@10 and latency at three efSearch values, against exact search.', src: `import time
import numpy as np, hnswlib

rng = np.random.default_rng(1)
n, d, k = 100_000, 384, 10
X = rng.normal(size=(300, d))[rng.integers(0, 300, n)] + 0.6 * rng.normal(size=(n, d))
X = (X / np.linalg.norm(X, axis=1, keepdims=True)).astype("float32")
Q = X[rng.integers(0, n, 200)] + 0.03 * rng.normal(size=(200, d)).astype("float32")
Q /= np.linalg.norm(Q, axis=1, keepdims=True)

t = time.perf_counter(); S = Q @ X.T; exact = np.argsort(-S, axis=1)[:, :k]; t_exact = time.perf_counter() - t
idx = hnswlib.Index(space="ip", dim=d)
t = time.perf_counter()
idx.init_index(max_elements=n, M=16, ef_construction=100, random_seed=1); idx.add_items(X, num_threads=2)
print(f"HNSW built in {time.perf_counter() - t:.1f} s | exact search: {t_exact / 200 * 1000:.2f} ms per query")
for ef in [10, 50, 200]:
    idx.set_ef(ef)
    t = time.perf_counter(); labels, _ = idx.knn_query(Q, k=k, num_threads=1); dt = time.perf_counter() - t
    rec = np.mean([len(set(a) & set(b)) / k for a, b in zip(labels, exact)])
    print(f"ef {ef:3}: recall@10 {rec:.3f}, {dt / 200 * 1000:.2f} ms per query")` },
  },
  industry: {
    when: ['Collections above roughly a million vectors, or strict latency at high traffic.', 'Any search where an occasional near-miss is acceptable.'],
    baseline: 'Keep an exact baseline, build HNSW (or IVF for very large data), and tune efSearch or nprobe until recall@10 ≥ 0.95 on held-out queries at the latency target.',
    tools: ['FAISS (IVF, HNSW, PQ)', 'hnswlib', 'ScaNN, DiskANN, and the indexes inside vector databases'],
    tradeoffs: ['Higher recall costs latency; lower memory costs recall.', 'HNSW: excellent speed and recall, more memory, slower builds. IVF: fast builds, needs training and tuning.'],
    failures: ['Never measuring recall, so a bad setting silently drops good results.', 'Tuning on random vectors instead of real queries.', 'Ignoring how filters and deletes affect the index.'],
    shopsense: 'ShopSense runs HNSW with efSearch = 64 for live search: recall@10 of 0.97 on 2,000 real queries, p95 of 4 ms for the vector step.',
    interview: [
      ['What is the trade-off in ANN search?', 'It scans a fraction of the vectors for large speed-ups at the cost of recall, tuned with parameters such as nprobe or efSearch.'],
      ['How do you evaluate an ANN index?', 'Compare its top-k with exact search on representative queries (recall@k), together with latency, memory and build time.'],
    ],
  },
  quiz: [
    { q: 'ANN search is faster because it…', opts: ['Uses fewer dimensions', 'Scores only promising vectors', 'Skips the query', 'Caches answers'], a: 1, why: 'Scans a fraction.' },
    { q: 'Recall@10 = 0.9 means…', opts: ['90% faster', '9 of the true top 10 were returned', '10% of vectors scanned', 'Top result wrong'], a: 1, why: 'Overlap with exact.' },
    { q: 'Raising nprobe in IVF…', opts: ['Lowers recall', 'Raises recall and latency', 'Saves memory', 'Changes the model'], a: 1, why: 'More lists scanned.' },
    { q: 'HNSW is built from…', opts: ['Clusters', 'A graph of neighbours', 'Hash tables', 'Decision trees'], a: 1, why: 'Navigable small world graph.' },
    { q: 'To pick efSearch you should…', opts: ['Use the default', 'Measure recall and latency on real queries', 'Maximise it', 'Match the dimension'], a: 1, why: 'Choose an operating point.' },
  ],
  exercise: {
    task: ['Write <code>recall_at_k(approx, exact)</code>: the share of ids in <code>exact</code> that also appear in <code>approx</code>.'],
    starter: `def recall_at_k(approx, exact):
    pass


print(recall_at_k([1, 2, 3, 9], [1, 2, 3, 4]))`,
    check: `assert recall_at_k([1, 2, 3, 9], [1, 2, 3, 4]) == 0.75
assert recall_at_k([4, 3, 2, 1], [1, 2, 3, 4]) == 1.0
assert recall_at_k([7, 8], [1, 2]) == 0.0`,
    solution: `def recall_at_k(approx, exact):
    return len(set(approx) & set(exact)) / len(exact)


print(recall_at_k([1, 2, 3, 9], [1, 2, 3, 4]))`,
    hint: 'Order does not matter: use sets.',
  },
};

// ===================================================================== P6.07
const l07 = {
  id: 'p6-07', title: 'Indexing strategies: Flat, IVF, HNSW and PQ', time: '45 minutes',
  sub: 'A flat index scans everything. IVF clusters vectors and scans a few clusters. HNSW builds a layered graph and walks it greedily towards the query. PQ compresses each vector into a few bytes. Each has settings that trade speed, recall, memory and build time, and production systems often combine them, such as IVF-PQ with exact re-ranking.',
  plain: 'Flat is checking every saree. IVF is organising the warehouse into aisles. HNSW is giving every saree a card listing its closest look-alikes, so you can hop from saree to saree towards the right one. PQ is replacing each saree with a short description code, so a whole warehouse fits in a notebook.',
  terms: [
    ['Flat', 'No structure: exact search over all vectors.'],
    ['IVF (nlist, nprobe)', 'Vectors grouped into nlist clusters; a query scans its nprobe nearest clusters.'],
    ['HNSW (M, efConstruction, efSearch)', 'Graph with about M links per node in several layers; ef sets how wide the search is.'],
    ['PQ (m, bits)', 'Each vector split into m parts, each replaced by a codeword id of a few bits.'],
    ['Re-ranking', 'Re-scoring a shortlist from a compressed index with full vectors.'],
    ['Training', 'Learning cluster centres or codebooks from sample vectors before adding data (IVF, PQ).'],
  ],
  learn: ['Describe how Flat, IVF, HNSW and PQ build and search', 'Tune their main parameters and predict the effect', 'Choose an index for a given size, memory budget and recall target'],
  legend: [[DATA, 'vectors'], [MODEL, 'structure'], [GOOD, 'searched'], [SIGNAL, 'setting']],
  steps: [
    {
      lv: 'f', t: 'Flat: no structure', b: ['A flat index is just the vectors in one array. Search scores all of them: perfect recall, no training, no settings.', 'It is the baseline every other index is measured against (P6.05).'],
      n: 'All vectors scanned.',
      s: mg(row('a', ['', '', '', '', ''], { x: 0, y: 0, dx: 1.4, k: 'box', c: 'green', w: 1.0, d: 1.0, h: 0.5 }), row('b', ['', '', '', '', ''], { x: 0, y: 1.6, dx: 1.4, k: 'box', c: 'green', w: 1.0, d: 1.0, h: 0.5 }), {
        t: T('every vector scored', 2.8, 3.8, { z: 0.1, fs: 12, b: 1, c: 'green' }),
      }),
    },
    {
      lv: 'f', t: 'IVF: clusters and lists', b: ['Training runs k-means to find nlist centres; each vector joins the list of its nearest centre. A query finds its nprobe nearest centres and scans only those lists.', 'Rule of thumb: nlist around 4√n (4,000 for 1M vectors); nprobe from 1 to a few percent of nlist.'],
      n: 'Green: the nprobe = 2 lists scanned.',
      clear: true,
      s: {
        q: Tl('query', 0, 2.2, { top: 1, c: 'amber', w: 1.8, d: 1.4, fs: 10.5 }),
        c0: Cy('list 1', 4.4, 0, { c: 'green', r: 0.8, h: 1.0, fs: 10 }), c1: Cy('list 2', 4.4, 3.0, { c: 'green', r: 0.8, h: 1.0, fs: 10 }),
        c2: Cy('list 3', 8.2, 0, { c: 'slate', r: 0.8, h: 1.0, fs: 10 }), c3: Cy('list 4', 8.2, 3.0, { c: 'slate', r: 0.8, h: 1.0, fs: 10 }),
      },
      l: { a: L('q', 'c0', { flow: 1, c: 'green' }), b: L('q', 'c1', { flow: 1, c: 'green' }) },
    },
    {
      lv: 'i', t: 'HNSW: walk a layered graph', b: ['Each vector links to about M near neighbours. Upper layers hold few vectors with long links; layer 0 holds all of them. Search starts at the top, moves greedily to the neighbour closest to the query, drops a layer, and repeats.', 'efSearch is the size of the candidate list kept while walking: bigger means higher recall and slower search.'],
      n: 'Top layer: few long hops. Bottom layer: every vector, short hops.',
      clear: true,
      s: mg(
        row('u', ['', ''], { x: 1.6, y: 0, dx: 3.2, k: 'box', c: 'violet', w: 1.0, d: 1.0, h: 0.4 }),
        row('m', ['', '', ''], { x: 0.8, y: 3.2, dx: 2.4, k: 'box', c: 'violet', w: 1.0, d: 1.0, h: 0.4 }),
        row('b', ['', '', '', '', ''], { x: 0, y: 6.4, dx: 1.6, k: 'box', c: 'green', w: 1.0, d: 1.0, h: 0.4 }),
        { u0: { sub: 'layer 2' }, m0: { sub: 'layer 1' }, b0: { sub: 'layer 0: all' } },
      ),
      l: { a: L('u0', 'u1', { flow: 1 }), b: L('u1', 'm2', { flow: 1 }), c: L('m2', 'b4', { flow: 1, c: 'green' }), d: L('b4', 'b3', { dash: 1, c: 'muted' }) },
    },
    {
      lv: 'i', t: 'PQ: vectors as short codes', b: ['Product quantisation splits each vector into m parts (say 48 parts of 8 numbers) and replaces each part with the id of its nearest codeword from a learned codebook of 256. A 384-number vector (1,536 bytes) becomes 48 bytes: 32× smaller.', 'Scores are computed from a small lookup table per query. They are approximate, so a shortlist is often re-ranked with full vectors.'],
      n: '1,536 bytes → 48 one-byte codes.',
      clear: true,
      s: mg(bars('v', [0.9, 0.4, 1.2, 0.7, 1.0, 0.3, 0.8, 1.1], { x: 0, y: 0, dx: 0.7, c: 'blue', w: 0.45, d: 0.45 }), row('c', ['17', '203', '5', '88'], { x: 7.6, y: -0.6, dx: 0, dy: 1.3, c: 'amber', w: 1.4, d: 1.0, top: 1, fs: 11 }), {
        t: T('4 parts → 4 codes', 2.0, 2.6, { z: 0.1, fs: 12, b: 1, c: 'amber' }),
      }),
    },
    {
      lv: 'a', t: 'The settings that matter', b: ['<b>IVF:</b> nlist (more lists: smaller scans, needs more training data), nprobe. <b>HNSW:</b> M (16–64; more links: better recall, more memory), efConstruction (build quality), efSearch. <b>PQ:</b> m and bits per code (more: better accuracy, more memory).', 'Combine for scale: IVF-PQ to search billions in RAM, plus re-ranking of the top 10 × k with full vectors from disk.'],
      n: 'Each knob moves speed, recall and memory together.',
      clear: true,
      s: mg(row('p', ['IVF\nnlist, nprobe', 'HNSW\nM, efSearch', 'PQ\nm, bits', 'IVF-PQ\n+ re-rank'], { x: 0, y: 0, dx: 2.8, c: 'amber', w: 2.4, d: 1.8, top: 1, fs: 10.5 }), { p3: { c: 'violet' } }),
    },
    {
      lv: 'a', t: 'Comparing them on 100,000 vectors', b: ['Measured below: Flat is exact but slowest (5.7 ms). IVF with nprobe 16 is 15× faster but reaches recall 0.78 on this data. HNSW gives 0.995 recall at 0.2 ms with the most memory and the slowest build. IVF-PQ needs only 5 MB but recall drops to 0.52; re-ranking lifts it to the IVF level.', 'Rough guide: under 100k, Flat; fits in RAM, HNSW; hundreds of millions or more, IVF-PQ or a disk-based index.'],
      n: 'Measured results (CPU, this run); recall depends on your data.',
      clear: true,
      s: mg(row('r', ['Flat\nrecall 1.00\n5.7 ms', 'IVF\nrecall 0.78\n0.4 ms', 'HNSW\nrecall 0.995\n0.2 ms · 179 MB', 'IVF-PQ\nrecall 0.52\n5 MB'], { x: 0, y: 0, dx: 3.0, c: 'slate', w: 2.6, d: 2.0, top: 1, fs: 10 }), { r2: { c: 'green' }, r3: { c: 'amber' } }),
    },
  ],
  math: {
    blocks: [
      { h: 'IVF list size', f: 'average list ≈ n / nlist;  scanned ≈ nprobe × n / nlist' },
      { h: 'PQ memory', f: 'bytes per vector = m × bits / 8        vs d × 4 for float32' },
      { h: 'HNSW memory', f: '≈ n × (d × 4 + 2M × 4) bytes        vectors + links on layer 0' },
    ],
    example: {
      intro: 'n = 10M vectors, d = 384, M = 32, PQ with m = 48 and 8 bits.',
      steps: ['Flat: 10⁷ × 1,536 B = <b>15.4 GB</b>', 'HNSW: 10⁷ × (1,536 + 256) B ≈ <b>17.9 GB</b>', 'PQ codes: 10⁷ × 48 B = <b>0.48 GB</b>, 32× less than Flat.'],
    },
  },
  code: {
    scratch: { why: 'Product quantisation by hand: split a 4-number vector into two halves, encode each with a 4-word codebook, decode, and compare memory.', src: `# Product quantisation (PQ) by hand: split each 4-number vector into 2 halves,
# and replace each half by the id of its closest "codeword" from a small codebook.
codebook_a = [(0.9, 0.1), (0.1, 0.9), (0.5, 0.5), (0.0, 0.0)]     # for numbers 1-2
codebook_b = [(1.0, 0.0), (0.0, 1.0), (0.6, 0.6), (0.3, 0.1)]     # for numbers 3-4
d2 = lambda a, b: sum((x - y) ** 2 for x, y in zip(a, b))


def encode(v):
    return (min(range(4), key=lambda i: d2(v[:2], codebook_a[i])),
            min(range(4), key=lambda i: d2(v[2:], codebook_b[i])))


def decode(code):
    return codebook_a[code[0]] + codebook_b[code[1]]


v = (0.85, 0.15, 0.55, 0.65)
code = encode(v)
print("vector:", v, "-> code:", code, "-> approximate vector:", decode(code))
print("memory: 4 float32 numbers = 16 bytes; code = 2 small ids = 2 bytes (8x smaller)")
print("384-dim vector with 48 sub-vectors: 1,536 bytes -> 48 bytes (32x smaller)")` },
    library: { why: 'PQ in NumPy: learn 8 codebooks of 32 codewords with k-means, encode 10,000 vectors to 8 bytes each, search with lookup tables, then re-rank the top 100 with full vectors.', src: `${EMB}
rng = np.random.default_rng(2)
n, d, k, m, ks = 10_000, 64, 10, 8, 32            # m sub-vectors, ks codewords each
X = rng.normal(size=(n, 12)) @ rng.normal(size=(12, d)) + 0.1 * rng.normal(size=(n, d))   # vectors with structure, like real embeddings
X /= np.linalg.norm(X, axis=1, keepdims=True)
Q = X[rng.integers(0, n, 40)] + 0.02 * rng.normal(size=(40, d)); Q /= np.linalg.norm(Q, axis=1, keepdims=True)
sub = d // m


def kmeans(A, kk, iters=10):
    C = A[rng.choice(len(A), kk, replace=False)]
    for _ in range(iters):
        a = np.argmin(((A[:, None] - C[None]) ** 2).sum(-1), 1)
        C = np.stack([A[a == j].mean(0) if np.any(a == j) else C[j] for j in range(kk)])
    return C


books = [kmeans(X[:3000, i * sub:(i + 1) * sub], ks) for i in range(m)]
codes = np.stack([np.argmin(((X[:, i * sub:(i + 1) * sub][:, None] - books[i][None]) ** 2).sum(-1), 1) for i in range(m)], 1)

rec = rec2 = 0
for q in Q:
    table = np.stack([books[i] @ q[i * sub:(i + 1) * sub] for i in range(m)])     # m x ks partial scores
    approx = table[np.arange(m), codes].sum(1)                                       # add up looked-up parts
    exact = set(np.argsort(-(X @ q))[:k])
    found = set(np.argsort(-approx)[:k])
    short = np.argsort(-approx)[:100]                                              # re-rank 100 candidates exactly
    fixed = set(short[np.argsort(-(X[short] @ q))[:k]])
    rec += len(found & exact) / k; rec2 += len(fixed & exact) / k
print(f"PQ codes: {codes.shape[1]} bytes per vector vs {d * 4} bytes float32 ({d * 4 // codes.shape[1]}x smaller)")
print(f"recall@10 from codes alone: {rec / len(Q):.2f}")
print(f"recall@10 after re-ranking the top 100 with full vectors: {rec2 / len(Q):.2f}")` },
    prod: { colab: true, why: 'FAISS Flat, IVF, HNSW, IVF-PQ and IVF-PQ with re-ranking on the same 100,000 vectors: build time, latency, recall@10 and memory side by side.', src: `import time
import numpy as np, faiss

rng = np.random.default_rng(3)
n, d, k = 100_000, 384, 10
X = rng.normal(size=(n, 24)) @ rng.normal(size=(24, d)) + 0.3 * rng.normal(size=(n, d))   # structured, like real embeddings
X = (X / np.linalg.norm(X, axis=1, keepdims=True)).astype("float32")
Q = X[rng.integers(0, n, 200)] + 0.03 * rng.normal(size=(200, d)).astype("float32")
faiss.normalize_L2(Q)
flat = faiss.IndexFlatIP(d); flat.add(X)
_, exact = flat.search(Q, k)

ivf = faiss.IndexIVFFlat(faiss.IndexFlatIP(d), d, 256, faiss.METRIC_INNER_PRODUCT)
hnsw = faiss.IndexHNSWFlat(d, 32, faiss.METRIC_INNER_PRODUCT)
pq = faiss.IndexIVFPQ(faiss.IndexFlatIP(d), d, 256, 48, 8, faiss.METRIC_INNER_PRODUCT)
refine = faiss.IndexRefineFlat(faiss.IndexIVFPQ(faiss.IndexFlatIP(d), d, 256, 48, 8, faiss.METRIC_INNER_PRODUCT)); refine.k_factor = 10          # PQ shortlist, then exact re-rank of 10 x k
rows = []
for name, idx, bytes_per in [("Flat", flat, d * 4), ("IVF256", ivf, d * 4), ("HNSW32", hnsw, d * 4 + 32 * 2 * 4), ("IVF256,PQ48", pq, 48), ("PQ48 + re-rank", refine, None)]:
    t = time.perf_counter()
    if not idx.is_trained: idx.train(X[:30_000])
    if idx.ntotal == 0: idx.add(X)
    if name == "PQ48 + re-rank": faiss.extract_index_ivf(refine.base_index).nprobe = 16
    build = time.perf_counter() - t
    if name.startswith("IVF"): idx.nprobe = 16
    if bytes_per is None: bytes_per = 48 + d * 4                     # codes in RAM; full vectors often kept on disk
    if name == "HNSW32": idx.hnsw.efSearch = 64
    t = time.perf_counter(); _, I = idx.search(Q, k); q_ms = (time.perf_counter() - t) / 200 * 1000
    rec = np.mean([len(set(a) & set(b)) / k for a, b in zip(I, exact)])
    rows.append((name, build, q_ms, rec, n * bytes_per / 1e6))
print(f"{'index':15} {'build s':>8} {'ms/query':>9} {'recall@10':>10} {'memory MB':>10}")
for r in rows:
    print(f"{r[0]:15} {r[1]:8.1f} {r[2]:9.2f} {r[3]:10.3f} {r[4]:10.0f}")` },
  },
  industry: {
    when: ['Configuring a vector index for a known size, memory budget and recall target.', 'Moving from a prototype to production scale.'],
    baseline: 'Flat below ~100k vectors; HNSW (M 16–32, tuned efSearch) when vectors fit in RAM; IVF-PQ with re-ranking, or a disk-based index, for very large collections.',
    tools: ['FAISS index factory strings (e.g. "IVF4096,PQ48")', 'hnswlib', 'Index settings in vector databases (Chroma, Qdrant, pgvector HNSW and IVFFlat)'],
    tradeoffs: ['HNSW: best speed–recall, high memory, slow builds, deletes only marked.', 'IVF: needs training, recall sensitive to nprobe. PQ: tiny memory, lower accuracy without re-ranking.'],
    failures: ['Training IVF or PQ on too few or unrepresentative vectors.', 'Using PQ scores directly where precision matters.', 'Never rebuilding after many deletes or a data shift.'],
    shopsense: 'ShopSense’s 6M listings × 384 dims fit in RAM (about 10 GB with HNSW links), so live search uses HNSW with M = 32; the 400M-vector image-similarity index uses IVF-PQ with re-ranking.',
    interview: [
      ['Explain HNSW in one minute.', 'A multi-layer proximity graph; search starts at the sparse top layer and greedily descends, keeping efSearch candidates; M controls links per node.'],
      ['What does product quantisation do?', 'Splits vectors into sub-vectors and replaces each with a codebook index, compressing vectors heavily and allowing fast approximate distances from lookup tables.'],
    ],
  },
  quiz: [
    { q: 'IVF reduces work by…', opts: ['Compressing vectors', 'Scanning only the nearest clusters', 'Lowering dimensions', 'Caching'], a: 1, why: 'nprobe lists.' },
    { q: 'In HNSW, raising efSearch…', opts: ['Raises recall and latency', 'Saves memory', 'Speeds up building', 'Removes links'], a: 0, why: 'Wider candidate list.' },
    { q: 'PQ with m = 48, 8 bits stores each vector in…', opts: ['48 bytes', '384 bytes', '1,536 bytes', '8 bytes'], a: 0, why: '48 × 1 byte.' },
    { q: 'Why re-rank a PQ shortlist?', opts: ['To add filters', 'PQ scores are approximate', 'To train codebooks', 'To save memory'], a: 1, why: 'Recover precision.' },
    { q: '50,000 vectors. Best start?', opts: ['IVF-PQ', 'Flat', 'DiskANN', 'Sharded cluster'], a: 1, why: 'Small enough for exact.' },
  ],
  exercise: {
    task: ['Write <code>choose_index(n, memory_gb, d=384)</code>: return "Flat" if n ≤ 100,000; else "HNSW" if the float32 vectors (n × d × 4 bytes) plus 20% for links fit in <code>memory_gb</code>; else "IVF-PQ".'],
    starter: `def choose_index(n, memory_gb, d=384):
    pass


print(choose_index(50_000, 1), choose_index(2_000_000, 8), choose_index(50_000_000, 16))`,
    check: `assert choose_index(50_000, 1) == "Flat"
assert choose_index(2_000_000, 8) == "HNSW"
assert choose_index(50_000_000, 16) == "IVF-PQ"
assert choose_index(10_000_000, 19) == "HNSW"
assert choose_index(10_000_000, 18) == "IVF-PQ"`,
    solution: `def choose_index(n, memory_gb, d=384):
    flat_gb = n * d * 4 / 1e9
    if n <= 100_000:
        return "Flat"
    if flat_gb * 1.2 <= memory_gb:
        return "HNSW"
    return "IVF-PQ"


print(choose_index(50_000, 1), choose_index(2_000_000, 8), choose_index(50_000_000, 16))`,
    hint: 'Flat size in GB is n × d × 4 / 1e9; multiply by 1.2 for HNSW.',
  },
};

// ===================================================================== P6.08
const l08 = {
  id: 'p6-08', title: 'Vector databases: FAISS, Chroma, Pinecone and pgvector', time: '45 minutes',
  sub: 'An index finds nearest vectors; a vector database also stores ids, metadata and documents, persists them, handles inserts, updates and deletes, filters by metadata, and serves many users. FAISS is a library, Chroma an embeddable database, pgvector adds vectors to PostgreSQL, and Pinecone is a managed service. The right choice depends on size, traffic, and what you already run.',
  plain: 'An index is a clever card catalogue in one assistant’s head. A vector database is the whole library: shelves that survive a power cut, a front desk that adds and removes books all day, rules about which section each reader may browse, and enough staff to serve a crowd.',
  terms: [
    ['Collection', 'A named set of vectors with ids and metadata, like a table.'],
    ['Upsert', 'Insert a record, or replace it if the id already exists.'],
    ['Metadata', 'Fields stored with each vector (category, price, in_stock) used for filters.'],
    ['Persistence', 'Keeping data on disk so it survives restarts.'],
    ['pgvector', 'A PostgreSQL extension adding a vector column type, distance operators and HNSW/IVFFlat indexes.'],
    ['Managed service', 'A hosted database (Pinecone and others) run by a provider.'],
  ],
  learn: ['Explain what a vector database adds to an index', 'Use upsert, delete and filtered queries in Chroma and FAISS', 'Choose between FAISS, Chroma, pgvector and a managed service for ShopSense'],
  legend: [[DATA, 'data'], [MODEL, 'database'], [GOOD, 'operation'], [SIGNAL, 'option']],
  steps: [
    {
      lv: 'f', t: 'An index is not a database', b: ['FAISS keeps vectors in your program’s memory and returns positions. You must store ids, metadata and listing text yourself, save the index to disk, and rebuild it when the server restarts.', 'A vector database does that work: it stores records, persists them, and answers queries over the network.'],
      n: 'Left: a library inside your app. Right: a database many apps share.',
      s: {
        a: B('your app\n+ FAISS index', 0, 1.4, { c: 'blue', w: 2.6, d: 2.0, h: 0.8, fs: 10 }),
        an: Tl('you keep ids,\nmetadata, files', 0, 4.4, { top: 1, c: 'amber', w: 2.8, d: 1.6, fs: 10 }),
        b1: B('search API', 6.2, 0, { c: 'blue', w: 2.0, d: 1.4, h: 0.6, fs: 10 }), b2: B('upload job', 6.2, 2.8, { c: 'blue', w: 2.0, d: 1.4, h: 0.6, fs: 10 }),
        db: Cy('vector\ndatabase', 10.2, 1.4, { c: 'violet', r: 1.0, h: 1.3, fs: 10 }),
      },
      l: { a: L('b1', 'db', { flow: 1 }), b: L('b2', 'db', { flow: 1 }), c: L('a', 'an', { dash: 1, c: 'muted' }) },
    },
    {
      lv: 'f', t: 'The operations every vector store offers', b: ['<b>Upsert</b> records (id, vector, metadata, text). <b>Delete</b> by id. <b>Query</b> with a vector for the top k, optionally with a metadata filter. Records live in <b>collections</b>.', 'Chroma, pgvector, Pinecone, Qdrant, Weaviate and Milvus differ in syntax, not in these ideas.'],
      n: 'Four operations, every product.',
      clear: true,
      s: mg(row('o', ['upsert\n(id, vector,\nmetadata)', 'delete\n(id)', 'query\n(vector, k,\nfilter)', 'collections'], { x: 0, y: 0, dx: 2.8, c: 'green', w: 2.4, d: 2.0, top: 1, fs: 10 }), { o3: { c: 'violet' } }),
    },
    {
      lv: 'i', t: 'Four common options', b: ['<b>FAISS:</b> a library; fastest, every index type, you build the rest. <b>Chroma:</b> simple, runs in-process or as a server; good for prototypes and RAG. <b>pgvector:</b> vectors as a column in PostgreSQL, with SQL filters, joins and transactions. <b>Pinecone:</b> fully managed, scales without servers, paid per usage.', 'Also common: Qdrant, Weaviate, Milvus, Elasticsearch/OpenSearch vector fields.'],
      n: 'Library, embedded, in your SQL database, managed.',
      clear: true,
      s: mg(row('d', ['FAISS\nlibrary', 'Chroma\nembedded or\nserver', 'pgvector\nin PostgreSQL', 'Pinecone\nmanaged'], { x: 0, y: 0, dx: 2.8, c: 'amber', w: 2.4, d: 2.0, top: 1, fs: 10 }), {}),
    },
    {
      lv: 'i', t: 'Updates, deletes and re-embedding', b: ['Listings change all day: upsert by listing id when a title is edited, delete when sold out for good. HNSW deletes are usually only marked, so indexes are compacted or rebuilt periodically.', 'Changing the embedding model means re-embedding everything into a <b>new</b> collection, testing it, then switching search to it in one step (an alias), never mixing models in one collection.'],
      n: 'Re-embed into a new collection, then switch.',
      clear: true,
      s: {
        o: Cy('listings_v1\n(old model)', 0, 1.4, { c: 'slate', r: 0.9, h: 1.1, fs: 10 }),
        n: Cy('listings_v2\n(new model)', 5.2, 1.4, { c: 'green', r: 0.9, h: 1.1, fs: 10 }),
        a: Tl('alias "listings"\n→ v2 after tests', 10.0, 1.4, { top: 1, c: 'amber', w: 3.0, d: 1.6, fs: 10 }),
      },
      l: { a: L('o', 'n', { flow: 1 }), b: L('n', 'a', { flow: 1, c: 'green' }) },
    },
    {
      lv: 'a', t: 'Scaling out', b: ['When one machine is not enough: <b>shards</b> split the vectors across machines (each searches its part, results are merged); <b>replicas</b> copy them to serve more queries and survive failures.', 'Size memory first: 6M × 384 float32 ≈ 9 GB plus index links; a managed service bills for this storage and for reads.'],
      n: 'Shards for size, replicas for traffic.',
      clear: true,
      s: {
        r: B('router', 0, 2.4, { c: 'violet', w: 2.0, d: 1.6, h: 0.8, fs: 10 }),
        s1: Cy('shard 1', 5.0, 0, { c: 'blue', r: 0.8, h: 1.0, fs: 10 }), s2: Cy('shard 2', 5.0, 2.4, { c: 'blue', r: 0.8, h: 1.0, fs: 10 }), s3: Cy('shard 3', 5.0, 4.8, { c: 'blue', r: 0.8, h: 1.0, fs: 10 }),
        m: B('merge\ntop k', 9.4, 2.4, { c: 'green', w: 2.0, d: 1.6, h: 0.6, fs: 10 }),
      },
      l: { a: L('r', 's1', { flow: 1 }), b: L('r', 's2', { flow: 1 }), c: L('r', 's3', { flow: 1 }), d: L('s1', 'm', { flow: 1, c: 'green' }), e: L('s2', 'm', { flow: 1, c: 'green' }), g: L('s3', 'm', { flow: 1, c: 'green' }) },
    },
    {
      lv: 'a', t: 'Choosing for ShopSense', b: ['ShopSense already runs PostgreSQL for listings. pgvector keeps vectors next to price, stock and seller, filters with ordinary SQL, and handles a few million vectors with an HNSW index. A dedicated vector database earns its place at tens of millions of vectors or very high query rates.', 'This is the studio decision in the Phase 6 project.'],
      n: 'Start where your data already lives; move when measurements say so.',
      clear: true,
      s: mg(row('c', ['prototype:\nChroma or\nFAISS', 'few million +\nPostgres:\npgvector', 'tens of millions,\nhigh traffic:\ndedicated DB', 'no ops team:\nmanaged'], { x: 0, y: 0, dx: 3.0, c: 'teal', w: 2.6, d: 2.0, top: 1, fs: 10 }), { c1: { c: 'green' } }),
    },
  ],
  math: {
    blocks: [
      { h: 'Memory to provision', f: '≈ n × d × 4 × (1 + index overhead) + metadata' },
      { h: 'Shards', f: 'shards ≥ total memory / memory per machine' },
      { h: 'Replicas', f: 'replicas ≥ peak queries per second / queries per second per replica' },
    ],
    example: {
      intro: '6M listings, d = 384, HNSW overhead 20%, 32 GB machines, peak 300 queries/s, 200 per replica.',
      steps: ['Memory: 6 × 10⁶ × 1,536 B × 1.2 ≈ <b>11 GB</b> → 1 shard', 'Replicas: 300 / 200 → <b>2</b> (3 for failure tolerance)', 'A single PostgreSQL primary with two read replicas meets this.'],
    },
  },
  code: {
    scratch: { why: 'A tiny vector store in pure Python with the four operations: upsert, delete, query and metadata filters.', src: `# Every vector store offers the same four operations: upsert, delete, query, and metadata
class TinyStore:
    def __init__(self):
        self.rows = {}                                   # id -> (vector, metadata)

    def upsert(self, id, vector, meta):
        self.rows[id] = (vector, meta)                   # insert, or replace if the id exists

    def delete(self, id):
        self.rows.pop(id, None)

    def query(self, vector, k=2, where=None):
        hits = [(sum(a * b for a, b in zip(vector, v)), id) for id, (v, m) in self.rows.items()
                if where is None or all(m.get(key) == val for key, val in where.items())]
        return [id for s, id in sorted(hits, reverse=True)[:k]]


db = TinyStore()
db.upsert("L1", [0.9, 0.3], {"category": "saree", "in_stock": True})
db.upsert("L2", [0.95, 0.2], {"category": "saree", "in_stock": False})
db.upsert("L3", [0.8, 0.5], {"category": "kurta", "in_stock": True})
print("query:", db.query([0.9, 0.3]))
print("in stock only:", db.query([0.9, 0.3], where={"in_stock": True}))
db.upsert("L2", [0.95, 0.2], {"category": "saree", "in_stock": True})     # restocked: same id, new metadata
db.delete("L3")
print("after update and delete:", db.query([0.9, 0.3], k=3))` },
    library: { why: 'A NumPy vector store over the catalogue: upsert with metadata, filtered queries, delete, and saving a snapshot to bytes.', src: `${EMB}
import io


class NumpyStore:
    def __init__(self, dim):
        self.ids, self.meta, self.V = [], [], np.zeros((0, dim))

    def upsert(self, ids, vectors, metas):
        for i, v, m in zip(ids, vectors, metas):
            if i in self.ids:
                j = self.ids.index(i); self.V[j] = v; self.meta[j] = m
            else:
                self.ids.append(i); self.meta.append(m); self.V = np.vstack([self.V, v])

    def delete(self, i):
        j = self.ids.index(i); self.ids.pop(j); self.meta.pop(j); self.V = np.delete(self.V, j, 0)

    def query(self, q, k=3, where=None):
        ok = [j for j, m in enumerate(self.meta) if not where or all(m.get(a) == b for a, b in where.items())]
        s = self.V[ok] @ q
        return [(self.ids[ok[j]], round(float(s[j]), 2)) for j in np.argsort(-s)[:k]]

    def save(self):
        buf = io.BytesIO(); np.savez(buf, V=self.V, ids=np.array(self.ids)); return buf.getvalue()


store = NumpyStore(384)
metas = [{"category": "saree" if "saree" in t.lower() else "other"} for t in CATALOG]
store.upsert([f"L{i}" for i in range(len(CATALOG))], embed(CATALOG), metas)
q = embed_one("silk for a festival")
print("all:", store.query(q))
print("sarees only:", store.query(q, where={"category": "saree"}))
store.delete("L2")
print("after deleting L2:", store.query(q, where={"category": "saree"}))
print(f"saved snapshot: {len(store.save()) / 1024:.0f} KB for {len(store.ids)} vectors")` },
    prod: { colab: true, why: 'Chroma in memory with explicit embeddings: upsert, a filtered query (category and price), delete; FAISS with ids and removal; and the equivalent pgvector SQL and Pinecone call (outputs shown here are from the offline stand-in).', src: `${EMB}
${ST}
import numpy as np, chromadb, faiss

# --- Chroma: a vector database you can run in-process (here in memory) ---
client = chromadb.EphemeralClient()
col = client.create_collection("listings", metadata={"hnsw:space": "cosine"}, embedding_function=None)
ids = [f"L{i}" for i in range(len(CATALOG))]
metas = [{"category": "saree" if "saree" in t.lower() else "other", "price": 1500 + 700 * i} for i, t in enumerate(CATALOG)]
col.upsert(ids=ids, embeddings=np.asarray(encode(CATALOG)).tolist(), documents=CATALOG, metadatas=metas)
q = np.asarray(encode(["silk saree for a wedding"])).tolist()
res = col.query(query_embeddings=q, n_results=3, where={"$and": [{"category": "saree"}, {"price": {"$lte": 4000}}]})
print("Chroma, sarees up to Rs 4,000:", [d[:32] for d in res["documents"][0]])
col.delete(ids=["L1"])
print("count after delete:", col.count())

# --- FAISS: a library; you keep ids and metadata yourself ---
V = np.asarray(encode(CATALOG), dtype="float32")
index = faiss.IndexIDMap(faiss.IndexFlatIP(V.shape[1]))
index.add_with_ids(V, np.arange(len(V)).astype("int64"))
index.remove_ids(np.array([1], dtype="int64"))
print("FAISS vectors after removing id 1:", index.ntotal)

# --- pgvector (PostgreSQL) and Pinecone use the same ideas; shown, not run here ---
print("pgvector: SELECT id FROM listings WHERE category = 'saree' ORDER BY embedding <=> %s LIMIT 3;")
print("Pinecone: index.query(vector=q, top_k=3, filter={'category': {'$eq': 'saree'}})")` },
  },
  industry: {
    when: ['Vectors must survive restarts, be updated all day, filtered, and served to many clients.', 'Moving from a notebook prototype to a service.'],
    baseline: 'Prototype with Chroma or FAISS; in production use pgvector if you run PostgreSQL and have up to a few million vectors, otherwise a dedicated or managed vector database; always version collections by embedding model.',
    tools: ['FAISS, Chroma, pgvector', 'Pinecone, Qdrant, Weaviate, Milvus', 'Elasticsearch/OpenSearch vector fields'],
    tradeoffs: ['pgvector: one database, SQL and transactions; less specialised at very large scale.', 'Managed services: no operations, but cost, data leaving your network, and vendor lock-in.'],
    failures: ['Mixing vectors from two embedding models in one collection.', 'Storing vectors without ids, so updates and deletes are impossible.', 'Choosing a heavyweight distributed database for 50,000 vectors.'],
    shopsense: 'ShopSense stores listing vectors in a pgvector column with an HNSW index, filters by category, price and stock in the same SQL query, and keeps one table per embedding-model version.',
    interview: [
      ['What does a vector database add over FAISS?', 'Persistence, CRUD by id, metadata storage and filtering, access control, replication and a network API.'],
      ['How do you change the embedding model in production?', 'Re-embed into a new collection, evaluate it, then switch traffic atomically (alias or config) and retire the old one.'],
    ],
  },
  quiz: [
    { q: 'FAISS is…', opts: ['A managed service', 'A library for vector indexes', 'A SQL database', 'An embedding model'], a: 1, why: 'Runs in your process.' },
    { q: 'Upsert means…', opts: ['Always insert', 'Insert or replace by id', 'Delete then search', 'Rebuild the index'], a: 1, why: 'Update or insert.' },
    { q: 'pgvector lets you…', opts: ['Train models', 'Store vectors in PostgreSQL and filter with SQL', 'Run on phones', 'Avoid indexes'], a: 1, why: 'Vectors as a column.' },
    { q: 'You switch embedding models. Best practice?', opts: ['Add new vectors to the old collection', 'Re-embed into a new collection, then switch', 'Average old and new', 'Re-embed only queries'], a: 1, why: 'Never mix spaces.' },
    { q: 'Replicas mainly help with…', opts: ['Bigger collections', 'More queries per second and failures', 'Better recall', 'Smaller vectors'], a: 1, why: 'Copies serve traffic.' },
  ],
  exercise: {
    task: ['Complete <code>Store</code>: <code>upsert(id, vec)</code> inserts or replaces, <code>delete(id)</code> ignores unknown ids, <code>query(q, k)</code> returns the ids of the k vectors with the largest dot product, best first.'],
    starter: `class Store:
    def __init__(self):
        self.rows = {}

    def upsert(self, id, vec):
        pass

    def delete(self, id):
        pass

    def query(self, q, k):
        pass


s = Store(); s.upsert("a", [1, 0]); s.upsert("b", [0, 1]); s.upsert("a", [0.5, 0.5]); s.delete("x")
print(s.query([1, 0], 2), len(s.rows))`,
    check: `s = Store(); s.upsert("a", [1, 0]); s.upsert("b", [0, 1]); s.upsert("c", [0.9, 0.1])
assert s.query([1, 0], 2) == ["a", "c"]
s.upsert("a", [0, 0.5]); s.delete("zzz")
assert s.query([1, 0], 1) == ["c"] and len(s.rows) == 3
s.delete("c")
assert s.query([0, 1], 3) == ["b", "a"]`,
    solution: `class Store:
    def __init__(self):
        self.rows = {}

    def upsert(self, id, vec):
        self.rows[id] = vec

    def delete(self, id):
        self.rows.pop(id, None)

    def query(self, q, k):
        scored = sorted(self.rows, key=lambda i: -sum(a * b for a, b in zip(q, self.rows[i])))
        return scored[:k]


s = Store(); s.upsert("a", [1, 0]); s.upsert("b", [0, 1]); s.upsert("a", [0.5, 0.5]); s.delete("x")
print(s.query([1, 0], 2), len(s.rows))`,
    hint: 'A dict keyed by id gives upsert for free; pop(id, None) ignores unknown ids.',
  },
};

export default [l05, l06, l07, l08];
