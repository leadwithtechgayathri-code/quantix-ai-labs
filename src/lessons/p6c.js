import { B, Tl, T, L, Cy, row, bars, mg } from '../kit.js';
import { EMB, ST, RERANK } from './p6shared.js';

const DATA = '#c4cdfb', GOOD = '#c1e4b1', BAD = '#ffc4b1', SIGNAL = '#fddf98', MODEL = '#d9cafb';

// ===================================================================== P6.09
const l09 = {
  id: 'p6-09', title: 'Metadata filtering', time: '35 minutes',
  sub: 'Shoppers combine meaning with hard rules: "silk saree for a festival, under ₹3,000, in stock". Meaning comes from vectors; rules come from metadata filters. Filtering after the vector search can return too few or no results, especially with approximate indexes and narrow filters, so production systems filter before or during the search.',
  plain: 'Asking an assistant for the three best festival sarees, then throwing away any above ₹3,000, may leave you with nothing: all three best were expensive. Asking for the three best festival sarees among those under ₹3,000 always gives three, if three exist.',
  terms: [
    ['Metadata', 'Structured fields stored with each vector: category, price, size, stock, seller, language.'],
    ['Post-filtering', 'Vector search first, then drop results that fail the filter.'],
    ['Pre-filtering', 'Apply the filter first, then search only the allowed vectors.'],
    ['Filtered ANN', 'An index that applies the filter during the search (for example during the HNSW walk).'],
    ['Selectivity', 'The share of vectors that pass a filter; 1% is a narrow filter.'],
    ['Recap', 'Embeddings cannot read prices or codes (P6.03).'],
  ],
  learn: ['Combine vector similarity with metadata filters', 'Explain why post-filtering fails with narrow filters', 'Choose pre-filtering, filtered ANN or exact search by filter selectivity'],
  legend: [[SIGNAL, 'query'], [DATA, 'listing'], [GOOD, 'passes filter'], [BAD, 'fails or lost']],
  steps: [
    {
      lv: 'f', t: 'Meaning plus rules', b: ['Priya’s sister wants "a silk saree for the festival, under ₹3,000, in stock". The first part is meaning (vectors); the rest are exact rules on stored fields.', 'Every listing’s vector is stored with metadata: category, price, stock, seller, language.'],
      n: 'Vector for meaning, metadata for rules.',
      s: {
        q: Tl('"silk saree for\nthe festival"', 0, 0, { top: 1, c: 'amber', w: 2.8, d: 1.6, fs: 10 }),
        f: Tl('category = saree\nprice ≤ 3,000\nin stock', 0, 2.8, { top: 1, c: 'teal', w: 2.8, d: 2.0, fs: 10 }),
        s: B('search', 5.0, 1.4, { c: 'violet', w: 2.0, d: 1.6, h: 0.8, fs: 10 }),
        r: Tl('soft silk, green\n₹2,900 · in stock', 9.0, 1.4, { top: 1, c: 'green', w: 3.0, d: 1.6, fs: 10 }),
      },
      l: { a: L('q', 's', { flow: 1 }), b: L('f', 's', { flow: 1, c: 'green' }), c: L('s', 'r', { flow: 1, c: 'green' }) },
    },
    {
      lv: 'f', t: 'Filter after: results can vanish', b: ['Post-filtering takes the top 3 by meaning, then applies the rules. The top 3 are all expensive silk sarees, so nothing is left: zero results.', 'Pre-filtering searches only the three listings that pass, and always fills the page if enough exist.'],
      n: 'Coral: top results removed by the price rule.',
      warn: true,
      clear: true,
      s: mg(row('p', ['Banarasi\n₹7,400', 'Kanjivaram\n₹9,800', 'Kanchipuram\n₹12,500'], { x: 0, y: 0, dx: 2.8, c: 'coral', w: 2.4, d: 1.6, top: 1, fs: 10 }), row('g', ['soft silk\n₹2,900', 'khadi\n₹950', 'Chettinad\n₹1,450'], { x: 0, y: 3.0, dx: 2.8, c: 'green', w: 2.4, d: 1.6, top: 1, fs: 10 }), {
        tp: T('post-filter: 0 left', 9.4, 0.4, { z: 0.1, fs: 12, b: 1, c: 'coral' }), tg: T('pre-filter: 3 results', 9.4, 3.4, { z: 0.1, fs: 12, b: 1, c: 'green' }),
      }),
    },
    {
      lv: 'i', t: 'Narrow filters break approximate search', b: ['An ANN index hands back a shortlist, say 100 candidates. If only 1% of listings pass the filter, about 1 of those 100 survives. Asking for 1,000 candidates helps, at ten times the work.', 'With HNSW on 50,000 vectors and a 1% filter, post-filtering the top 100 gave recall 0.09; filtering inside the graph walk gave 1.00.'],
      n: 'Bars: results left out of 10, after filtering 10, 100 or 1,000 candidates.',
      clear: true,
      s: mg(bars('r', [0.1, 1.1, 8.8].map((v) => v * 0.45 + 0.1), { x: 0, y: 0, dx: 2.2, c: 'coral', w: 1.0, d: 1.0, labels: ['10 → 0.1', '100 → 1.1', '1,000 → 8.8'] }), { r2: { c: 'amber' } }),
    },
    {
      lv: 'i', t: 'Three ways to filter properly', b: ['<b>Pre-filter + exact search:</b> when the filter leaves few vectors (thousands), score them all (P6.05). <b>Filtered ANN:</b> the index skips disallowed vectors during the search (hnswlib, Qdrant, pgvector with iterative scans, Pinecone). <b>Partitioning:</b> a separate index per common filter value, such as one per category or language.', 'Pick by selectivity: narrow → exact on the subset; broad → filtered ANN.'],
      n: 'Choose by how many listings pass the filter.',
      clear: true,
      s: mg(row('w', ['pre-filter +\nexact search\n(narrow filters)', 'filtered ANN\n(during the walk)', 'one index per\ncategory or\nlanguage'], { x: 0, y: 0, dx: 3.2, c: 'green', w: 2.8, d: 2.0, top: 1, fs: 10 }), {}),
    },
    {
      lv: 'a', t: 'Design the metadata', b: ['Store fields you filter or sort on with the vector: category, price, size, stock, seller id, language, and for access control, who may see it. Keep them up to date: stock changes hourly, so update metadata without re-embedding.', 'Fields that change every second (exact stock count) may be better checked in the main database after the search.'],
      n: 'Metadata changes often; vectors change only when the text does.',
      clear: true,
      s: {
        v: Cy('vector\n(re-embed when\ntext changes)', 0, 1.4, { c: 'violet', r: 1.0, h: 1.2, fs: 10 }),
        m: Tl('metadata\ncategory, price,\nstock, seller,\nlanguage, access', 5.4, 1.4, { top: 1, c: 'teal', w: 3.2, d: 2.4, fs: 10 }),
        u: Tl('stock update:\nmetadata only', 10.2, 1.4, { top: 1, c: 'amber', w: 2.6, d: 1.6, fs: 10 }),
      },
      l: { a: L('u', 'm', { flow: 1, c: 'amber' }), b: L('m', 'v', { dash: 1, c: 'muted' }) },
    },
    {
      lv: 'a', t: 'Filters in real systems', b: ['Chroma: <code>where={"$and": [{"category": "saree"}, {"price": {"$lte": 3000}}]}</code>. pgvector: an ordinary SQL <code>WHERE</code> before <code>ORDER BY embedding &lt;=&gt; :q</code>. Pinecone and Qdrant: a filter object in the query.', 'Test filtered queries separately: recall and latency can be very different from unfiltered ones.'],
      n: 'Same idea, different syntax.',
      clear: true,
      s: mg(row('x', ['Chroma\nwhere = {…}', 'pgvector\nSQL WHERE', 'Pinecone / Qdrant\nfilter = {…}'], { x: 0, y: 0, dx: 3.2, c: 'amber', w: 2.8, d: 1.8, top: 1, fs: 10 }), {}),
    },
  ],
  math: {
    blocks: [
      { h: 'Expected survivors of post-filtering', f: 'E[kept] = candidates × selectivity' },
      { h: 'Candidates needed for k results', f: 'candidates ≈ k / selectivity        (often × 2 for safety)' },
      { h: 'Pre-filter cost', f: 'exact search over n × selectivity vectors' },
    ],
    example: {
      intro: '6M listings, filter "silk, Tamil Nadu sellers, in stock, under ₹3,000" passes 0.5%; we need k = 10.',
      steps: ['Post-filter from 100 candidates: 100 × 0.005 = <b>0.5</b> results expected', 'To expect 10: 10 / 0.005 = <b>2,000</b> candidates', 'Pre-filter instead: 6M × 0.005 = 30,000 vectors, exact search ≈ <b>1.5 ms</b>: the better choice.'],
    },
  },
  code: {
    scratch: { why: 'Post-filtering vs pre-filtering by hand on five listings with a price limit.', src: `listings = [("Kanjivaram silk, wedding", 0.97, 9800), ("Banarasi silk, bridal", 0.95, 7400),
            ("Mysore silk, blue", 0.80, 6200), ("Soft silk, green", 0.74, 2900), ("Khadi cotton", 0.30, 950)]
k, budget = 2, 3000

post = [n for n, s, p in sorted(listings, key=lambda x: -x[1])[:k] if p <= budget]       # search, then filter
pre = [n for n, s, p in sorted([x for x in listings if x[2] <= budget], key=lambda x: -x[1])[:k]]   # filter, then search
print("post-filter (top 2, then price <= 3000):", post)
print("pre-filter  (price <= 3000, then top 2):", pre)
print("post-filtering returned", len(post), "of", k, "results: the matches were outside the top 2")` },
    library: { why: 'Filter the catalogue by category, price and stock before and after vector search; then show how a 1% filter empties an approximate shortlist.', src: `${EMB}
E = embed(CATALOG)
q = embed_one("silk saree for a festival")
ok = np.array([c == "saree" and p <= 3000 and s for c, p, s in zip(CATEGORY, PRICE, IN_STOCK)])
k = 3
s = E @ q
post = [i for i in np.argsort(-s)[:k] if ok[i]]
cand = np.where(ok)[0]
pre = cand[np.argsort(-s[cand])[:k]]
print("filter: saree, price <= 3000, in stock ->", int(ok.sum()), "of", len(CATALOG), "listings pass")
print("post-filter:", [CATALOG[i][:30] for i in post])
print("pre-filter :", [CATALOG[i][:30] for i in pre])

# at scale with an approximate index: a narrow filter (1% of listings) breaks post-filtering
rng = np.random.default_rng(4)
n, d = 20_000, 64
X = rng.normal(size=(n, 10)) @ rng.normal(size=(10, d)); X /= np.linalg.norm(X, axis=1, keepdims=True)
allowed = rng.random(n) < 0.01
Q = X[rng.integers(0, n, 30)]
for pool in [10, 100, 1000]:
    got = 0
    for qq in Q:
        sc = X @ qq
        shortlist = np.argsort(-sc)[:pool]                       # what an ANN index would hand back
        found = [i for i in shortlist if allowed[i]][:10]
        got += len(found)
    print(f"ask the index for {pool:4} candidates, then filter: {got / len(Q):4.1f} of 10 results on average")` },
    prod: { colab: true, why: 'Chroma with a three-part filter, then hnswlib with a 1% filter: post-filtering the top 100 vs filtering inside the graph walk (outputs shown here are from the offline stand-in).', src: `${EMB}
${ST}
import numpy as np, chromadb, hnswlib

client = chromadb.EphemeralClient()
col = client.create_collection("listings_p609", metadata={"hnsw:space": "cosine"}, embedding_function=None)
col.add(ids=SKU, embeddings=np.asarray(encode(CATALOG)).tolist(), documents=CATALOG,
        metadatas=[{"category": c, "price": p, "in_stock": s} for c, p, s in zip(CATEGORY, PRICE, IN_STOCK)])
q = np.asarray(encode(["silk saree for a festival"])).tolist()
where = {"$and": [{"category": "saree"}, {"price": {"$lte": 3000}}, {"in_stock": True}]}
res = col.query(query_embeddings=q, n_results=3, where=where)
print("Chroma filtered search:", [d[:30] for d in res["documents"][0]])

# HNSW with a filter applied during the graph walk vs filtering afterwards
rng = np.random.default_rng(4)
n, d = 50_000, 128
X = (rng.normal(size=(n, 16)) @ rng.normal(size=(16, d))).astype("float32"); X /= np.linalg.norm(X, axis=1, keepdims=True)
allowed = rng.random(n) < 0.01
idx = hnswlib.Index(space="ip", dim=d); idx.init_index(max_elements=n, M=16, ef_construction=100, random_seed=4); idx.add_items(X)
idx.set_ef(100)
Q = X[rng.integers(0, n, 50)]
exact = [set(np.where(allowed)[0][np.argsort(-(X[allowed] @ qq))[:10]]) for qq in Q]
post, inside = 0, 0
for qq, ex in zip(Q, exact):
    lab, _ = idx.knn_query(qq, k=100)
    post += len(ex & {i for i in lab[0] if allowed[i]}) / 10
    lab, _ = idx.knn_query(qq, k=10, filter=lambda i: bool(allowed[i]))
    inside += len(ex & set(lab[0])) / 10
print(f"1% of listings allowed | post-filter of top 100: recall {post / len(Q):.2f} | filter inside HNSW: recall {inside / len(Q):.2f}")` },
  },
  industry: {
    when: ['Any search with hard constraints: price, size, category, stock, language, permissions.', 'Multi-tenant data where users may see only their own records.'],
    baseline: 'Store filter fields as metadata, use the database’s native filtering (pre- or in-search), and evaluate filtered queries separately for recall and latency.',
    tools: ['Chroma where clauses', 'pgvector with SQL WHERE (and iterative index scans)', 'Qdrant, Pinecone, Weaviate filtered search; hnswlib filter functions'],
    tradeoffs: ['Pre-filtering is exact for narrow filters but slow for broad ones; filtered ANN is fast but recall can drop at extreme selectivity.', 'Per-category indexes are fast but multiply the number of indexes to maintain.'],
    failures: ['Post-filtering a small shortlist and returning empty pages.', 'Stale metadata: sold-out items still shown.', 'Putting access control only in the app, so filtered-out data leaks through other paths.'],
    shopsense: 'ShopSense filters by category, price band, stock and delivery state inside pgvector queries; very narrow filters (a single seller) switch to exact search over that seller’s listings.',
    interview: [
      ['What is the problem with post-filtering in vector search?', 'The ANN shortlist may contain few or no items that pass the filter, so results are missing; it gets worse as filters get narrower.'],
      ['How would you implement filtered vector search?', 'Pre-filter and search exactly when the subset is small, use filter-aware ANN otherwise, and partition indexes for very common filters.'],
    ],
  },
  quiz: [
    { q: 'Which part of "silk saree under ₹3,000" needs a filter?', opts: ['silk', 'saree', 'under ₹3,000', 'none'], a: 2, why: 'Prices are rules, not meaning.' },
    { q: 'Post-filtering can return…', opts: ['Too many results', 'Fewer than k results', 'Duplicates only', 'Exact recall always'], a: 1, why: 'Top results removed.' },
    { q: 'A filter passes 1% of listings. From 100 candidates you expect…', opts: ['100', '10', 'About 1', '0.01'], a: 2, why: '100 × 0.01.' },
    { q: 'A filter leaves 5,000 vectors. Simplest correct approach?', opts: ['Post-filter top 10', 'Pre-filter and exact search', 'Rebuild HNSW', 'Lower k'], a: 1, why: '5,000 is cheap to scan.' },
    { q: 'Stock changes hourly. What do you update?', opts: ['Re-embed listings', 'Metadata only', 'Rebuild the database', 'Nothing'], a: 1, why: 'Text unchanged.' },
  ],
  exercise: {
    task: ['Write <code>filtered_top_k(scores, mask, k)</code>: among positions where <code>mask</code> is True, return the indices (Python ints) of the k highest scores, best first.'],
    starter: `import numpy as np


def filtered_top_k(scores, mask, k):
    pass


print(filtered_top_k(np.array([0.9, 0.8, 0.7, 0.6]), np.array([False, True, False, True]), 2))`,
    check: `import numpy as np
assert filtered_top_k(np.array([0.9, 0.8, 0.7, 0.6]), np.array([False, True, False, True]), 2) == [1, 3]
assert filtered_top_k(np.array([0.1, 0.5, 0.3]), np.array([True, False, True]), 5) == [2, 0]
assert filtered_top_k(np.array([0.1, 0.5]), np.array([False, False]), 3) == []`,
    solution: `import numpy as np


def filtered_top_k(scores, mask, k):
    idx = np.where(mask)[0]
    return [int(i) for i in idx[np.argsort(-scores[idx])[:k]]]


print(filtered_top_k(np.array([0.9, 0.8, 0.7, 0.6]), np.array([False, True, False, True]), 2))`,
    hint: 'np.where(mask)[0] gives the allowed positions; sort their scores.',
  },
};

// ===================================================================== P6.10
const l10 = {
  id: 'p6-10', title: 'Hybrid search', time: '40 minutes',
  sub: 'Keyword search (BM25) is exact about words, codes and names; vector search understands meaning. Hybrid search runs both and fuses the two rankings, with reciprocal rank fusion or weighted, normalised scores, so a product code and a paraphrased request both find the right listing.',
  plain: 'One assistant knows every product code and brand name by heart but not what shoppers mean; another understands what shoppers mean but forgets codes. Ask both, and give the most weight to the sarees they both suggest.',
  terms: [
    ['BM25', 'A keyword ranking formula: rewards query words that are rare in the collection and frequent in the document, with length normalisation.'],
    ['Sparse vs dense', 'Keyword vectors (mostly zeros, one slot per word) vs embeddings (every number used).'],
    ['Reciprocal rank fusion (RRF)', 'Adds 1 / (k + rank) from each ranking; uses positions only.'],
    ['Weighted fusion', 'α × normalised vector score + (1 − α) × normalised keyword score.'],
    ['Score normalisation', 'Rescaling scores (for example to 0–1) so different scales can be combined.'],
    ['Recap', 'TF-IDF and keyword search (P3); where embeddings fail (P6.03).'],
  ],
  learn: ['Explain what BM25 and vector search each get right', 'Fuse rankings with RRF and with weighted scores', 'Decide the fusion method and weight using labelled queries'],
  legend: [[SIGNAL, 'query'], [DATA, 'keyword'], [MODEL, 'vector'], [GOOD, 'fused result']],
  steps: [
    {
      lv: 'f', t: 'Two searches, two strengths', b: ['Keyword search finds "SS-4471" instantly but misses "pattu" for "silk". Vector search finds paraphrases but treats "SS-4471" as noise.', 'Real queries mix both: "SS-4471 in maroon", "Kanchipuram pattu for kalyanam".'],
      n: 'Each search fails where the other succeeds.',
      s: mg(row('k', ['keyword (BM25)\n✓ codes, names\n✗ synonyms', 'vector\n✓ meaning\n✗ codes, numbers'], { x: 0, y: 0, dx: 0, dy: 3.0, c: 'blue', w: 3.2, d: 2.0, top: 1, fs: 10 }), { k1: { c: 'violet' },
        h: Tl('hybrid:\nboth', 6.0, 1.5, { top: 1, c: 'green', w: 2.4, d: 1.8, fs: 11 }) }),
      l: { a: L('k0', 'h', { flow: 1 }), b: L('k1', 'h', { flow: 1 }) },
    },
    {
      lv: 'f', t: 'Run both, then fuse', b: ['The query goes to both searches in parallel. Each returns its own top 50; a fusion step merges them into one ranking.', 'Listings that both searches like rise to the top; listings only one found still get a place.'],
      n: 'Parallel searches, one merged list.',
      clear: true,
      s: {
        q: Tl('query', 0, 1.6, { top: 1, c: 'amber', w: 2.0, d: 1.4, fs: 10.5 }),
        k: B('BM25\ntop 50', 4.0, 0, { c: 'blue', w: 2.0, d: 1.6, h: 0.8, fs: 10 }), v: B('vector\ntop 50', 4.0, 3.2, { c: 'violet', w: 2.0, d: 1.6, h: 0.8, fs: 10 }),
        f: B('fusion', 7.8, 1.6, { c: 'amber', w: 2.0, d: 1.6, h: 0.6, fs: 10 }),
        r: Tl('one\nranking', 11.2, 1.6, { top: 1, c: 'green', w: 2.2, d: 1.6, fs: 10.5 }),
      },
      l: { a: L('q', 'k', { flow: 1 }), b: L('q', 'v', { flow: 1 }), c: L('k', 'f', { flow: 1 }), d: L('v', 'f', { flow: 1 }), e: L('f', 'r', { flow: 1, c: 'green' }) },
    },
    {
      lv: 'i', t: 'BM25 in one picture', b: ['BM25 scores a listing by each query word it contains: rare words (a code, "arakku") count much more than common ones ("saree"), repeated words help with diminishing returns, and long listings are penalised a little.', 'It needs no model and is excellent for exact terms; rank_bm25, Elasticsearch, OpenSearch and PostgreSQL full-text search provide it.'],
      n: 'Bars: how much each query word contributes (rare words count more).',
      clear: true,
      s: mg(bars('b', [3.0, 2.2, 0.5], { x: 0, y: 0, dx: 2.4, c: 'blue', w: 1.0, d: 1.0, labels: ['"SS-4471" (rare)', '"arakku"', '"saree" (common)'] }), {}),
    },
    {
      lv: 'i', t: 'Reciprocal rank fusion', b: ['RRF ignores raw scores and uses only positions: each list adds 1 / (60 + rank). Being 1st in one list and 2nd in the other beats being 1st in only one.', 'It needs no tuning and no score normalisation, which is why many databases use it as the default hybrid method.'],
      n: 'Fused score = Σ 1 / (60 + rank).',
      clear: true,
      s: mg(row('r', ['Kanjivaram\n1/63 + 1/61\n= 0.0323', 'Banarasi\n1/62 + 1/62\n= 0.0323', 'SS-4471\npavadai\n1/61 = 0.0164'], { x: 0, y: 0, dx: 3.2, c: 'green', w: 2.8, d: 2.0, top: 1, fs: 10 }), { r2: { c: 'amber' } }),
    },
    {
      lv: 'a', t: 'Weighted score fusion', b: ['Alternatively normalise both scores to 0–1 and mix: α × vector + (1 − α) × keyword. α near 1 trusts meaning, near 0 trusts words.', 'Raw scores are on different scales (BM25 is unbounded, cosine is −1 to 1), so normalisation is required; choose α on labelled queries, sometimes per query type (codes → low α).'],
      n: 'α decides who wins; measure it, do not guess it.',
      clear: true,
      s: mg(row('a', ['α = 0.2\ncodes and\nnames win', 'α = 0.5\nbalanced', 'α = 0.8\nmeaning\nwins'], { x: 0, y: 0, dx: 3.0, c: 'amber', w: 2.6, d: 2.0, top: 1, fs: 10 }), { a1: { c: 'green' } }),
    },
    {
      lv: 'a', t: 'Measure the gain', b: ['On eight labelled ShopSense queries: keyword search reaches MRR 0.94, vector 0.94, hybrid 1.00, and nDCG@5 rises from 0.89 (keyword) and 0.92 (vector) to 0.96 (P6.12).', 'Hybrid costs two searches per query; that is usually worth it for product search, where codes, brands and sizes are common.'],
      n: 'Bars: nDCG@5 for keyword, vector and hybrid (illustrative labelled set).',
      clear: true,
      s: mg(bars('n', [0.89, 0.92, 0.96].map((v) => v * 3), { x: 0, y: 0, dx: 2.4, c: 'slate', w: 1.0, d: 1.0, labels: ['keyword 0.89', 'vector 0.92', 'hybrid 0.96'] }), { n2: { c: 'green' } }),
    },
  ],
  math: {
    blocks: [
      { h: 'BM25 for one word', f: 'idf(w) × tf (k₁ + 1) / (tf + k₁ (1 − b + b × len / avg_len))        k₁ ≈ 1.5, b ≈ 0.75' },
      { h: 'Reciprocal rank fusion', f: 'RRF(d) = Σ_lists 1 / (k + rank(d))        k = 60' },
      { h: 'Weighted fusion', f: 's(d) = α ŝ_vec(d) + (1 − α) ŝ_kw(d)        ŝ: scores scaled to 0–1' },
    ],
    example: {
      intro: 'Listing A is 2nd in BM25 and 1st by vector; listing B is 1st in BM25 and absent from the vector top 50.',
      steps: ['RRF(A) = 1/62 + 1/61 = <b>0.0325</b>', 'RRF(B) = 1/61 = <b>0.0164</b>', 'A ranks first: both searches agree on it.'],
    },
  },
  code: {
    scratch: { why: 'Reciprocal rank fusion by hand on a keyword ranking and a vector ranking.', src: `# Reciprocal rank fusion (RRF): combine two rankings using only positions
keyword = ["SS-4471 pavadai", "Banarasi silk", "Kanjivaram silk"]          # good at exact words and codes
vector = ["Kanjivaram silk", "Banarasi silk", "pattu, arakku"]             # good at meaning
k = 60
score = {}
for ranking in (keyword, vector):
    for rank, item in enumerate(ranking, start=1):
        score[item] = score.get(item, 0) + 1 / (k + rank)
for item, s in sorted(score.items(), key=lambda x: -x[1]):
    print(f"{s:.4f}  {item}")
print("items both lists like rise to the top; items only one list found still appear")` },
    library: { why: 'BM25 written out in Python, vector search with the stand-in model, and RRF: a product code, a Tanglish query and a plain query compared across all three.', src: `${EMB}
import math
docs = [f"{t} {s}" for t, s in zip(CATALOG, SKU)]
toks = [tokens(t) for t in docs]
avg = sum(len(t) for t in toks) / len(toks)


def bm25(query, k1=1.5, b=0.75):
    out = []
    for t in toks:
        s = 0.0
        for w in set(tokens(query)):
            df = sum(w in x for x in toks)
            if df == 0 or w not in t:
                continue
            idf = math.log(1 + (len(toks) - df + 0.5) / (df + 0.5))
            tf = t.count(w)
            s += idf * tf * (k1 + 1) / (tf + k1 * (1 - b + b * len(t) / avg))
        out.append(s)
    return np.array(out)


E = embed(docs)


def rrf(*rankings, k=60):
    sc = {}
    for r in rankings:
        for pos, i in enumerate(r, 1):
            sc[i] = sc.get(i, 0) + 1 / (k + pos)
    return sorted(sc, key=lambda i: -sc[i])


for q in ["SS-4471", "pattu pudavai arakku for kalyanam", "cotton saree office"]:
    kw = list(np.argsort(-bm25(q))[:5]); vec = list(np.argsort(-(E @ embed_one(q)))[:5])
    print(f"{q!r}")
    print("   keyword:", CATALOG[kw[0]][:30], "| vector:", CATALOG[vec[0]][:30], "| hybrid:", CATALOG[rrf(kw, vec)[0]][:30])` },
    prod: { colab: true, why: 'rank_bm25 plus a real embedding model: weighted score fusion and RRF on three queries (outputs shown here are from the offline stand-in).', src: `${EMB}
${ST}
import numpy as np
from rank_bm25 import BM25Okapi

docs = [f"{t} {s}" for t, s in zip(CATALOG, SKU)]
bm = BM25Okapi([tokens(t) for t in docs])
E = np.asarray(encode(docs))


def hybrid(q, k=5, alpha=0.5):
    kw = bm.get_scores(tokens(q)); vec = E @ np.asarray(encode([q]))[0]
    norm = lambda x: (x - x.min()) / (x.max() - x.min() + 1e-9)        # put both scores on 0..1
    fused = alpha * norm(vec) + (1 - alpha) * norm(kw)                 # weighted score fusion
    r_kw, r_vec = np.argsort(-kw), np.argsort(-vec)
    rrf = np.zeros(len(docs))
    for r in (r_kw, r_vec):
        rrf[r] += 1 / (60 + np.arange(1, len(docs) + 1))              # reciprocal rank fusion
    return list(np.argsort(-fused)[:k]), list(np.argsort(-rrf)[:k])


for q in ["SS-4471", "maroon silk saree for a wedding", "budget cotton saree"]:
    w, r = hybrid(q)
    print(f"{q!r:36} weighted: {CATALOG[w[0]][:28]:28} | RRF: {CATALOG[r[0]][:28]}")` },
  },
  industry: {
    when: ['Product, document or code search with identifiers, names and jargon.', 'Any domain where shoppers mix exact terms and descriptions.'],
    baseline: 'Run BM25 and vector search in parallel (top 50 each), fuse with RRF, measure against both on labelled queries; tune weighted fusion only if RRF falls short.',
    tools: ['rank_bm25, Elasticsearch/OpenSearch, PostgreSQL full-text search', 'Hybrid modes in Qdrant, Weaviate, Pinecone (sparse–dense), Vespa', 'Learned sparse models such as SPLADE'],
    tradeoffs: ['Two searches add latency and infrastructure.', 'RRF is robust and tuning-free; weighted fusion can be better but needs labelled data and normalisation.'],
    failures: ['Adding raw BM25 and cosine scores without normalising.', 'Dropping keyword search and losing exact codes and brand names.', 'Tuning α on a handful of queries.'],
    shopsense: 'ShopSense runs PostgreSQL full-text search and pgvector side by side and fuses with RRF; queries that look like product codes skip the vector search entirely.',
    interview: [
      ['Why use hybrid search?', 'Keyword search handles exact terms and rare identifiers; dense search handles paraphrases; fusing them covers both failure modes.'],
      ['What is reciprocal rank fusion?', 'A rank-based fusion that sums 1 / (k + rank) over result lists; robust because it ignores incompatible score scales.'],
    ],
  },
  quiz: [
    { q: 'Which search finds "SS-4471" reliably?', opts: ['Vector', 'Keyword (BM25)', 'Neither', 'Reranking'], a: 1, why: 'Exact rare token.' },
    { q: 'BM25 gives most weight to…', opts: ['Common words', 'Rare query words in the document', 'Long documents', 'Vectors'], a: 1, why: 'IDF.' },
    { q: 'RRF combines lists using…', opts: ['Raw scores', 'Ranks only', 'Vectors', 'Prices'], a: 1, why: '1/(k + rank).' },
    { q: 'Before weighted fusion you must…', opts: ['Normalise both scores', 'Delete BM25', 'Sort by price', 'Re-embed'], a: 0, why: 'Different scales.' },
    { q: 'A listing is 1st in both lists. Under RRF it…', opts: ['Ranks first', 'Is penalised', 'Is removed', 'Ties with all'], a: 0, why: 'Highest sum.' },
  ],
  exercise: {
    task: ['Write <code>rrf(rankings, k=60)</code>: given a list of rankings (lists of ids, best first), return all ids sorted by fused score Σ 1/(k + rank), ranks starting at 1; break ties by id.'],
    starter: `def rrf(rankings, k=60):
    pass


print(rrf([["a", "b", "c"], ["b", "c", "d"]]))`,
    check: `assert rrf([["a", "b", "c"], ["b", "c", "d"]]) == ["b", "c", "a", "d"]
assert rrf([["x"], ["y"]]) == ["x", "y"]
assert rrf([["p", "q"]], k=0) == ["p", "q"]`,
    solution: `def rrf(rankings, k=60):
    score = {}
    for ranking in rankings:
        for rank, item in enumerate(ranking, start=1):
            score[item] = score.get(item, 0) + 1 / (k + rank)
    return sorted(score, key=lambda i: (-score[i], str(i)))


print(rrf([["a", "b", "c"], ["b", "c", "d"]]))`,
    hint: 'enumerate(ranking, start=1); sort with key (-score, id).',
  },
};

// ===================================================================== P6.11
const l11 = {
  id: 'p6-11', title: 'Reranking', time: '35 minutes',
  sub: 'Fast retrieval embeds the query and listings separately, so it cannot check how their words relate. A reranker (a cross-encoder) reads the query and each candidate together and scores them much more accurately, but slowly. So search runs in two stages: retrieve about 50–100 candidates fast, then rerank only those.',
  plain: 'A first assistant quickly pulls fifty sarees off the shelves that look roughly right. A senior assistant then holds each one up against the customer’s exact words ("not for a wedding", "saree, not kurta") and puts the best ones on the counter. The senior one is too slow to search the whole shop, but perfect for the final choice.',
  terms: [
    ['Bi-encoder', 'Embeds query and document separately; fast, used for retrieval.'],
    ['Cross-encoder', 'Reads query and document together and outputs one relevance score; accurate, slow.'],
    ['Two-stage retrieval', 'Fast retrieval of candidates, then reranking of the shortlist.'],
    ['Candidate pool', 'How many results go from stage 1 to the reranker (for example 50).'],
    ['Latency budget', 'The time allowed for each stage of a search.'],
    ['LLM reranking', 'Using an LLM to score or order candidates; most flexible, slowest and most costly.'],
  ],
  learn: ['Contrast bi-encoders and cross-encoders', 'Build a retrieve-then-rerank pipeline', 'Size the candidate pool to a latency budget and measure the quality gain'],
  legend: [[SIGNAL, 'query'], [DATA, 'candidate'], [MODEL, 'model'], [GOOD, 'final result']],
  steps: [
    {
      lv: 'f', t: 'Separate vs together', b: ['A bi-encoder embeds the query and each listing on their own, then compares vectors: listings can be embedded in advance, so it is fast. But it never sees query and listing side by side.', 'A cross-encoder reads "query + listing" as one input and outputs a relevance score: slower, much better at details.'],
      n: 'Top: separate vectors. Bottom: read together.',
      s: {
        q1: Tl('query', 0, 0, { top: 1, c: 'amber', w: 1.8, d: 1.2, fs: 10 }), d1: Tl('listing', 0, 1.6, { top: 1, c: 'blue', w: 1.8, d: 1.2, fs: 10 }),
        b: B('bi-encoder\n→ 2 vectors', 3.8, 0.8, { c: 'violet', w: 2.4, d: 1.6, h: 0.7, fs: 10 }),
        pr: Tl('query + listing', 0, 4.2, { top: 1, c: 'amber', w: 3.0, d: 1.2, fs: 10 }),
        c: B('cross-encoder\n→ 1 score', 5.0, 4.2, { c: 'teal', w: 2.6, d: 1.6, h: 0.9, fs: 10 }),
      },
      l: { a: L('q1', 'b', { flow: 1 }), b: L('d1', 'b', { flow: 1 }), c: L('pr', 'c', { flow: 1, c: 'green' }) },
    },
    {
      lv: 'f', t: 'Two stages', b: ['Stage 1: hybrid or vector search pulls the top 50 from millions in a few milliseconds. Stage 2: the cross-encoder scores those 50 pairs and reorders them.', 'Accurate where it matters (the first page) without paying for accuracy everywhere.'],
      n: 'Millions → 50 → 10.',
      clear: true,
      s: {
        a: Cy('6M\nlistings', 0, 1.4, { c: 'blue', r: 1.0, h: 1.2, fs: 10 }),
        r: B('retrieve\n(fast)', 4.2, 1.4, { c: 'violet', w: 2.2, d: 1.6, h: 0.8, fs: 10 }),
        c: Tl('50\ncandidates', 7.6, 1.4, { top: 1, c: 'amber', w: 2.2, d: 1.6, fs: 10 }),
        x: B('rerank\n(careful)', 11.0, 1.4, { c: 'teal', w: 2.2, d: 1.6, h: 0.8, fs: 10 }),
        f: Tl('top 10\nshown', 14.4, 1.4, { top: 1, c: 'green', w: 2.0, d: 1.6, fs: 10 }),
      },
      l: { a: L('a', 'r', { flow: 1 }), b: L('r', 'c', { flow: 1 }), c: L('c', 'x', { flow: 1 }), d: L('x', 'f', { flow: 1, c: 'green' }) },
    },
    {
      lv: 'i', t: 'What reranking fixes', b: ['Because it reads both texts together, a reranker can notice negation ("silk saree, <b>not</b> for wedding" pushes bridal sarees down), the item type ("silk kurta for men" keeps kurtas above sarees), and which attributes actually match.', 'In the code below, the vector top result for "not for wedding" is a bridal saree; after reranking it is a Kanchipuram saree with no wedding words.'],
      n: 'Coral: vector #1. Green: reranked #1.',
      clear: true,
      s: {
        q: Tl('"silk saree,\nnot for wedding"', 0, 1.4, { top: 1, c: 'amber', w: 2.8, d: 1.8, fs: 10 }),
        v: Tl('vector #1:\nBanarasi, bridal', 5.0, 0, { top: 1, c: 'coral', w: 2.8, d: 1.6, fs: 10 }),
        r: Tl('reranked #1:\nKanchipuram pattu', 5.0, 2.8, { top: 1, c: 'green', w: 2.8, d: 1.6, fs: 10 }),
      },
      l: { a: L('q', 'v', { dash: 1, c: 'coral' }), b: L('q', 'r', { flow: 1, c: 'green' }) },
    },
    {
      lv: 'i', t: 'Which reranker', b: ['Open cross-encoders (for example ms-marco-MiniLM, bge-reranker) run on your servers; rerank APIs (Cohere, Jina, Voyage) are a call away; an LLM can also rerank with instructions, at the highest cost and latency.', 'As with embeddings, test candidates on your own labelled queries, including Tamil and Tanglish.'],
      n: 'Faster and cheaper on the left; more flexible on the right.',
      clear: true,
      s: mg(row('r', ['small cross-\nencoder\n~10 ms / 50', 'large cross-\nencoder or\nrerank API', 'LLM\nreranking\nslowest'], { x: 0, y: 0, dx: 3.0, c: 'teal', w: 2.6, d: 2.0, top: 1, fs: 10 }), { r2: { c: 'amber' } }),
    },
    {
      lv: 'a', t: 'Size the candidate pool', b: ['More candidates give the reranker more chances to find the best item, but cost grows linearly: about 50 pairs fits a 50–100 ms budget on a GPU or a small model on CPU.', 'Plot nDCG@10 against pool size (20, 50, 100, 200) and stop where gains flatten; stage-1 recall@pool is the ceiling for what reranking can recover.'],
      n: 'Bars: rerank time by pool size (illustrative, small model).',
      clear: true,
      s: mg(bars('p', [0.4, 1.0, 2.0, 4.0].map((v) => v * 0.8), { x: 0, y: 0, dx: 2.2, c: 'amber', w: 1.0, d: 1.0, labels: ['20: 16 ms', '50: 40 ms', '100: 80 ms', '200: 160 ms'] }), { p1: { c: 'green' }, p3: { c: 'coral' } }),
    },
    {
      lv: 'a', t: 'Where reranking fits the latency budget', b: ['A search budget of 150 ms p95 might split: embed the query 10 ms, hybrid retrieval 20 ms, rerank 50 candidates 60 ms, metadata and page 30 ms, with headroom.', 'Cache reranked results for popular queries; skip reranking for exact product-code queries.'],
      n: 'Stages of one search, in milliseconds.',
      clear: true,
      s: mg(row('s', ['embed\nquery\n10 ms', 'retrieve\n(hybrid)\n20 ms', 'rerank 50\n60 ms', 'page\n30 ms'], { x: 0, y: 0, dx: 2.6, c: 'blue', w: 2.2, d: 1.8, top: 1, fs: 10 }), { s2: { c: 'teal' } }),
    },
  ],
  math: {
    blocks: [
      { h: 'Bi-encoder', f: 'score = e(q) · e(d)        e(d) precomputed for every listing' },
      { h: 'Cross-encoder', f: 'score = f([q ; d])        one model call per (query, listing) pair' },
      { h: 'Cost', f: 'rerank time ≈ pool size × time per pair (batched)' },
    ],
    example: {
      intro: '6M listings; a cross-encoder takes 0.8 ms per pair in a batch.',
      steps: ['Reranking everything: 6M × 0.8 ms ≈ <b>80 minutes</b> per search: impossible', 'Reranking 50 candidates: 50 × 0.8 ms = <b>40 ms</b>', 'Two stages give cross-encoder quality on the first page at search speed.'],
    },
  },
  code: {
    scratch: { why: 'Two stages by hand: a cheap word-overlap score picks a shortlist; a careful score that checks the item type first orders it.', src: `# Two stages: a cheap score picks a shortlist, an expensive careful score orders it
listings = ["red silk saree", "red silk kurta", "red cotton saree", "blue silk saree", "red silk dupatta"]
query = "red silk saree"


def cheap(q, d):                       # fast: shared words (stage 1, runs on millions)
    return len(set(q.split()) & set(d.split()))


def careful(q, d):                     # slow: checks the item type first, then attributes (stage 2, runs on ~50)
    qw, dw = q.split(), d.split()
    return (qw[-1] == dw[-1]) * 10 + sum(w in dw for w in qw)


shortlist = sorted(listings, key=lambda d: -cheap(query, d))[:4]
print("stage 1 shortlist:", shortlist)
print("stage 2 order    :", sorted(shortlist, key=lambda d: -careful(query, d)))` },
    library: { why: 'Vector search shortlists six listings; a stand-in cross-encoder (rules that read query and listing together) reranks them, fixing negation and item type.', src: `${EMB}
${RERANK}
E = embed(CATALOG)
for q in ["silk saree, not for wedding", "silk kurta for men"]:
    s = E @ embed_one(q)
    short = list(np.argsort(-s)[:6])                                    # stage 1: vector search shortlist
    reranked = sorted(short, key=lambda i: -cross_score(q, CATALOG[i]))  # stage 2: read query + listing together
    print(f"{q!r}")
    print("   vector top 2  :", [CATALOG[i][:30] for i in short[:2]])
    print("   reranked top 2:", [CATALOG[i][:30] for i in reranked[:2]])` },
    prod: { colab: true, why: 'A real cross-encoder (ms-marco-MiniLM-L-6-v2) reranks vector-search candidates and reports its latency; the stand-in is used if the model cannot be downloaded (outputs shown here are from the stand-in).', src: `${EMB}
${RERANK}
${ST}
import time
import numpy as np

try:
    from sentence_transformers import CrossEncoder
    _ce = CrossEncoder("cross-encoder/ms-marco-MiniLM-L-6-v2")
    rerank_scores = lambda q, ds: _ce.predict([(q, d) for d in ds])
    RERANKER = "ms-marco-MiniLM-L-6-v2"
except Exception:
    rerank_scores = lambda q, ds: np.array([cross_score(q, d) for d in ds])
    RERANKER = "offline stand-in"
print("reranker:", RERANKER)

E = np.asarray(encode(CATALOG))
for q in ["silk saree, not for wedding", "silk kurta for men"]:
    short = list(np.argsort(-(E @ np.asarray(encode([q]))[0]))[:8])
    t = time.perf_counter(); rs = rerank_scores(q, [CATALOG[i] for i in short]); dt = time.perf_counter() - t
    order = [short[i] for i in np.argsort(-np.asarray(rs))]
    print(f"{q!r}: vector #1 {CATALOG[short[0]][:26]!r} -> reranked #1 {CATALOG[order[0]][:26]!r} ({dt * 1000:.0f} ms for 8 pairs)")
print("budget: rerank 50 candidates per search; more pairs means more latency")` },
  },
  industry: {
    when: ['The first page of results matters most (search, RAG context, recommendations).', 'Queries with negation, constraints or subtle intent.'],
    baseline: 'Retrieve 50–100 candidates with hybrid search, rerank with a small cross-encoder, measure nDCG@10 with and without reranking, and keep it only if the gain justifies the latency.',
    tools: ['sentence-transformers CrossEncoder (ms-marco, bge-reranker)', 'Rerank APIs (Cohere, Jina, Voyage)', 'LLM-based reranking for small, high-value pools'],
    tradeoffs: ['Better ordering vs added latency and compute per query.', 'Larger pools find more but cost linearly more.'],
    failures: ['Reranking a pool that never contained the right item (stage-1 recall too low).', 'Reranking thousands of candidates and blowing the latency budget.', 'Using an English-only reranker on Tamil queries.'],
    shopsense: 'ShopSense reranks the top 50 hybrid results with a small multilingual cross-encoder on GPU (about 35 ms); nDCG@10 rose from 0.81 to 0.88 on 1,200 labelled queries.',
    interview: [
      ['Why not use a cross-encoder for retrieval directly?', 'It needs one model call per query–document pair, so scoring millions per query is far too slow; bi-encoders allow precomputed vectors and ANN search.'],
      ['How do you choose how many candidates to rerank?', 'Measure quality against pool size and latency, and check stage-1 recall at that pool size.'],
    ],
  },
  quiz: [
    { q: 'A cross-encoder scores…', opts: ['Each text alone', 'Query and document together', 'Only queries', 'Only images'], a: 1, why: 'One joint input.' },
    { q: 'Why rerank only ~50 candidates?', opts: ['Cross-encoders are slow per pair', 'Fewer results look better', 'Index limits', 'Legal reasons'], a: 0, why: 'Linear cost.' },
    { q: 'Reranking cannot fix…', opts: ['Bad ordering', 'Negation', 'A right item missing from the pool', 'Item-type mix-ups'], a: 2, why: 'Stage-1 recall is the ceiling.' },
    { q: 'Bi-encoders are fast because…', opts: ['They are small', 'Document vectors are precomputed', 'They skip queries', 'They use BM25'], a: 1, why: 'Embed listings once.' },
    { q: 'Which has the highest latency and cost?', opts: ['BM25', 'Bi-encoder', 'Small cross-encoder', 'LLM reranking'], a: 3, why: 'Largest model.' },
  ],
  exercise: {
    task: ['Write <code>rerank(candidates, score_fn, top_n)</code>: return the <code>top_n</code> candidates with the highest <code>score_fn(candidate)</code>, best first.'],
    starter: `def rerank(candidates, score_fn, top_n):
    pass


print(rerank(["a", "bbb", "cc"], len, 2))`,
    check: `assert rerank(["a", "bbb", "cc"], len, 2) == ["bbb", "cc"]
assert rerank([3, 1, 2], lambda x: -x, 3) == [1, 2, 3]
assert rerank([], len, 5) == []`,
    solution: `def rerank(candidates, score_fn, top_n):
    return sorted(candidates, key=lambda c: -score_fn(c))[:top_n]


print(rerank(["a", "bbb", "cc"], len, 2))`,
    hint: 'sorted(..., key=lambda c: -score_fn(c))[:top_n].',
  },
};

// ===================================================================== P6.12
const l12 = {
  id: 'p6-12', title: 'Evaluating search: recall@k, MRR and nDCG', time: '40 minutes',
  sub: 'Search quality is measured, not guessed. Offline, labelled queries give recall@k (did we find the relevant items?), MRR (how high is the first good one?) and nDCG (are the best ones near the top?). Online, A/B tests compare click-through, zero-result rate and sales, with guardrails on latency. Every change in this phase is judged this way.',
  plain: 'To judge two assistants, give both the same twenty customer requests and a list of the sarees an expert would show for each. Count how many of the right sarees each assistant found, how quickly they showed the first good one, and whether the best ones came first. Then let real customers try both for a week and see who buys more.',
  terms: [
    ['Relevance labels', 'For each test query, which items are relevant, often graded (3 perfect, 2 good, 1 okay).'],
    ['Recall@k', 'Share of relevant items that appear in the top k.'],
    ['MRR', 'Mean reciprocal rank: average of 1 / position of the first relevant item.'],
    ['nDCG@k', 'Normalised discounted cumulative gain: rewards graded relevance near the top; 1.0 is the ideal order.'],
    ['A/B test', 'Showing two versions to random groups of real users and comparing outcomes.'],
    ['Recap', 'recall@k and MRR were introduced in P3.07.'],
  ],
  learn: ['Compute recall@k, MRR and nDCG@k for a ranked list', 'Compare keyword, vector and hybrid search on a labelled set', 'Design an online A/B test with a primary metric and guardrails'],
  legend: [[GOOD, 'relevant'], [DATA, 'not relevant'], [SIGNAL, 'metric'], [MODEL, 'method']],
  steps: [
    {
      lv: 'f', t: 'Recap: label queries, count hits', b: ['From P3.07: collect real queries, mark the relevant listings for each, run search, and count. Recall@5 asks what share of relevant listings appear in the top 5; the reciprocal rank is 1 / position of the first relevant one.', 'Labels come from experts, from past clicks and purchases, or from both.'],
      n: 'Green: relevant listings in the returned top 5.',
      s: mg(row('r', ['L2 ✓', 'L7', 'L1 ✓', 'L9', 'L4 ✓'], { x: 0, y: 0, dx: 2.2, c: 'slate', w: 1.8, d: 1.4, top: 1, fs: 11 }), { r0: { c: 'green' }, r2: { c: 'green' }, r4: { c: 'green' },
        m: Tl('recall@5 = 1.00\nreciprocal\nrank = 1.00', 3.0, 3.2, { top: 1, c: 'amber', w: 3.2, d: 2.0, fs: 10 }) }),
    },
    {
      lv: 'f', t: 'Order matters: nDCG', b: ['Recall ignores order. nDCG gives each relevant result its grade (3 perfect, 2 good, 1 okay), divides by log₂(position + 1) so lower positions count less, and compares with the ideal order.', 'The perfect listing (grade 3) is 3rd instead of 1st, so nDCG@5 = 0.82 although recall is 1.0.'],
      n: 'Bars: gain at each position after the discount.',
      clear: true,
      s: mg(bars('g', [2 / 1, 0, 3 / 2, 0, 1 / 2.585].map((v) => v * 1.2 + 0.05), { x: 0, y: 0, dx: 1.6, c: 'green', w: 0.9, d: 0.9, labels: ['1: L2 (2)', '2: L7', '3: L1 (3)', '4: L9', '5: L4 (1)'] }), { g1: { c: 'slate' }, g3: { c: 'slate' },
        t: T('nDCG@5 = 0.82', 3.2, 3.2, { z: 0.1, fs: 12, b: 1, c: 'amber' }) }),
    },
    {
      lv: 'i', t: 'Compare methods on the same set', b: ['On eight labelled ShopSense queries: keyword recall@5 0.90, MRR 0.94, nDCG@5 0.89; vector 1.00, 0.94, 0.92; hybrid 0.96, 1.00, 0.96.', 'Hybrid puts a relevant listing first for every query. A real test set needs hundreds of queries covering codes, Tanglish, filters and long-tail requests.'],
      n: 'Bars: nDCG@5 by method.',
      clear: true,
      s: mg(bars('n', [0.89, 0.92, 0.96].map((v) => v * 3), { x: 0, y: 0, dx: 2.4, c: 'violet', w: 1.0, d: 1.0, labels: ['keyword 0.89', 'vector 0.92', 'hybrid 0.96'] }), { n2: { c: 'green' } }),
    },
    {
      lv: 'i', t: 'Build a test set that represents shoppers', b: ['Sample queries from logs across types: product codes, brands, descriptive, Tamil and Tanglish, with filters, rare (long-tail) and popular. Label with graded relevance; have two people label a sample and check agreement.', 'Slice results by query type: an average can hide that Tanglish queries got worse.'],
      n: 'Report metrics per slice, not only overall.',
      clear: true,
      s: mg(row('s', ['codes and\nbrands', 'descriptive', 'Tamil and\nTanglish', 'with\nfilters', 'rare\nqueries'], { x: 0, y: 0, dx: 2.4, c: 'amber', w: 2.0, d: 1.6, top: 1, fs: 10 }), { s2: { c: 'coral' } }),
    },
    {
      lv: 'a', t: 'Online: A/B tests', b: ['Offline metrics predict; real behaviour decides. Split traffic randomly between current search (A) and the new one (B) and compare a primary metric (click-through, add-to-cart, or zero-result rate) with a significance test.', 'In the simulation below, B’s click-through is 4.9% higher but not yet significant after 20,000 searches each: keep the test running rather than declaring a win.'],
      n: 'Decide the metric, sample size and duration before starting.',
      clear: true,
      s: {
        u: Cy('shoppers', 0, 1.6, { c: 'blue', r: 0.8, h: 1.0, fs: 10 }),
        a: B('A: current\nCTR 11.4%', 4.4, 0, { c: 'slate', w: 2.4, d: 1.6, h: 0.7, fs: 10 }), b: B('B: hybrid\n+ rerank\nCTR 11.9%', 4.4, 3.2, { c: 'green', w: 2.4, d: 1.8, h: 0.7, fs: 10 }),
        z: Tl('z = 1.74:\nnot significant\nyet', 9.0, 1.6, { top: 1, c: 'amber', w: 3.0, d: 2.0, fs: 10 }),
      },
      l: { a: L('u', 'a', { flow: 1 }), b: L('u', 'b', { flow: 1 }), c: L('a', 'z', { dash: 1, c: 'muted' }), d: L('b', 'z', { dash: 1, c: 'muted' }) },
    },
    {
      lv: 'a', t: 'Guardrails and the evaluation loop', b: ['Alongside the primary metric, watch guardrails: p95 latency, zero-result rate, revenue per search, complaints. A change that lifts clicks but doubles latency is not a win.', 'Keep the labelled set in the repository, run it on every change to the model, index settings, fusion or reranker, and add queries from every incident.'],
      n: 'Change → offline metrics → A/B test → monitor → new test queries.',
      clear: true,
      s: mg(row('c', ['change', 'offline\nmetrics', 'A/B test +\nguardrails', 'monitor', 'add failing\nqueries'], { x: 0, y: 0, dx: 2.6, c: 'teal', w: 2.2, d: 1.6, top: 1, fs: 10 }), {}),
      l: { a: L('c0', 'c1', { flow: 1 }), b: L('c1', 'c2', { flow: 1 }), c: L('c2', 'c3', { flow: 1 }), d: L('c3', 'c4', { flow: 1 }) },
    },
  ],
  math: {
    blocks: [
      { h: 'Recall@k and MRR', f: 'recall@k = |relevant ∩ top k| / |relevant|;   MRR = mean(1 / rank of first relevant)' },
      { h: 'DCG and nDCG', f: 'DCG@k = Σᵢ gainᵢ / log₂(i + 1);   nDCG@k = DCG@k / ideal DCG@k' },
      { h: 'A/B test (two proportions)', f: 'z = (p_B − p_A) / √(p(1 − p)(1/n_A + 1/n_B))        |z| > 1.96: significant at 95%' },
    ],
    example: {
      intro: 'Returned: L2 (gain 2), L7 (0), L1 (3), L9 (0), L4 (1). Ideal order: 3, 2, 1.',
      steps: ['DCG = 2/1 + 3/2 + 1/log₂6 = 2 + 1.5 + 0.387 = <b>3.887</b>', 'Ideal DCG = 3/1 + 2/1.585 + 1/2 = 3 + 1.262 + 0.5 = <b>4.762</b>', 'nDCG@5 = 3.887 / 4.762 = <b>0.82</b>.'],
    },
  },
  code: {
    scratch: { why: 'Recall@5, reciprocal rank and nDCG@5 by hand for one ranked list with graded labels.', src: `import math

ranked = ["L2", "L7", "L1", "L9", "L4"]            # what search returned, best first
gains = {"L1": 3, "L2": 2, "L4": 1}                 # labelled relevance: 3 perfect, 2 good, 1 okay
relevant = set(gains)

recall5 = len(relevant & set(ranked[:5])) / len(relevant)
first = next(i for i, x in enumerate(ranked, 1) if x in relevant)
dcg = sum(gains.get(x, 0) / math.log2(i + 1) for i, x in enumerate(ranked[:5], 1))
ideal = sum(g / math.log2(i + 1) for i, g in enumerate(sorted(gains.values(), reverse=True), 1))
print(f"recall@5 {recall5:.2f} | reciprocal rank {1 / first:.2f} | nDCG@5 {dcg / ideal:.2f}")
print("nDCG < 1 because the perfect listing L1 is third instead of first")` },
    library: { why: 'Eight labelled ShopSense queries: keyword, vector and hybrid search compared on recall@5, MRR and nDCG@5.', src: `${EMB}
import math
LABELS = {                                     # query -> {listing index: gain}
    "wedding silk saree maroon": {1: 3, 0: 3, 2: 2},
    "pattu pudavai for kalyanam": {0: 3, 1: 3, 2: 2},
    "cotton saree for office": {6: 3, 5: 2, 7: 1},
    "festival kurta for men": {9: 3},
    "kids diwali dress": {13: 3, 11: 2},
    "SS-4471": {11: 3},
    "light silk saree green": {4: 3},
    "white veshti gold border": {10: 3},
}
docs = [f"{t} {s}" for t, s in zip(CATALOG, SKU)]
E = embed(docs)


def kw_rank(q):
    Q = set(tokens(q))
    return sorted(range(len(docs)), key=lambda i: -len(Q & set(tokens(docs[i]))))


def vec_rank(q):
    return list(np.argsort(-(E @ embed_one(q))))


def hyb_rank(q):
    sc = {}
    for r in (kw_rank(q), vec_rank(q)):
        for p, i in enumerate(r, 1):
            sc[i] = sc.get(i, 0) + 1 / (60 + p)
    return sorted(sc, key=lambda i: -sc[i])


def metrics(rank_fn, k=5):
    R = M = N = 0
    for q, g in LABELS.items():
        r = rank_fn(q)[:k]
        R += len(set(g) & set(r)) / len(g)
        M += next((1 / p for p, i in enumerate(r, 1) if i in g), 0)
        dcg = sum(g.get(i, 0) / math.log2(p + 1) for p, i in enumerate(r, 1))
        N += dcg / sum(x / math.log2(p + 1) for p, x in enumerate(sorted(g.values(), reverse=True)[:k], 1))
    n = len(LABELS)
    return R / n, M / n, N / n


print(f"{'method':8} recall@5  MRR  nDCG@5")
for name, fn in [("keyword", kw_rank), ("vector", vec_rank), ("hybrid", hyb_rank)]:
    r, m, nd = metrics(fn)
    print(f"{name:8} {r:8.2f} {m:5.2f} {nd:7.2f}")` },
    prod: { colab: true, why: 'An online A/B test, simulated: click-through for current vs new search over 20,000 searches each, a two-proportion z-test, and the zero-result guardrail.', src: `import math, numpy as np

# Offline: labelled queries as in the browser version would go here; online: an A/B test on clicks.
rng = np.random.default_rng(5)
n_a = n_b = 20_000                                   # searches per variant over one week
ctr_a, ctr_b = 0.112, 0.121                           # true click-through rates (unknown in real life)
clicks_a = rng.binomial(n_a, ctr_a); clicks_b = rng.binomial(n_b, ctr_b)
pa, pb = clicks_a / n_a, clicks_b / n_b
p = (clicks_a + clicks_b) / (n_a + n_b)
z = (pb - pa) / math.sqrt(p * (1 - p) * (1 / n_a + 1 / n_b))
print(f"A (current search): CTR {pa:.3f} | B (hybrid + rerank): CTR {pb:.3f} | lift {100 * (pb / pa - 1):+.1f}%")
print(f"z = {z:.2f} -> {'significant at 95%: ship B' if abs(z) > 1.96 else 'not significant at 95% yet: keep the test running'}")

zero_a, zero_b = rng.binomial(n_a, 0.061), rng.binomial(n_b, 0.018)
print(f"zero-result searches: A {zero_a / n_a:.1%}, B {zero_b / n_b:.1%}")
print("watch guardrails too: latency p95, add-to-cart rate, complaints")` },
  },
  industry: {
    when: ['Before and after every change to embeddings, indexes, fusion or reranking.', 'Deciding whether a new search system ships.'],
    baseline: 'A versioned labelled set of a few hundred queries with graded relevance, sliced by query type, run automatically; then an A/B test with one primary metric and guardrails.',
    tools: ['ranx, pytrec_eval, scikit-learn ndcg_score', 'Search logs and click models for labels', 'A/B testing platforms and statistical tests'],
    tradeoffs: ['Expert labels are accurate but slow; click labels are plentiful but biased towards what was shown.', 'Offline metrics are cheap and repeatable; online tests are slower but measure real outcomes.'],
    failures: ['Evaluating on the queries used for tuning.', 'Looking only at the overall average and missing a slice that got worse.', 'Stopping an A/B test as soon as it looks good (peeking).'],
    shopsense: 'ShopSense keeps 1,200 labelled queries in the repository; a change ships only if nDCG@10 does not drop on any slice and a two-week A/B test improves add-to-cart without hurting p95 latency.',
    interview: [
      ['What is the difference between MRR and nDCG?', 'MRR looks only at the first relevant result; nDCG uses graded relevance for all top-k positions with a log discount.'],
      ['How do you evaluate a new search ranking?', 'Offline on labelled queries (recall, MRR, nDCG by slice), then an online A/B test on a primary business metric with guardrails.'],
    ],
  },
  quiz: [
    { q: 'Relevant items: 4. Top 10 contains 3 of them. Recall@10?', opts: ['0.3', '0.75', '1.0', '0.4'], a: 1, why: '3 / 4.' },
    { q: 'First relevant result at position 4. Reciprocal rank?', opts: ['4', '0.25', '0.4', '1'], a: 1, why: '1 / 4.' },
    { q: 'nDCG rewards…', opts: ['Short queries', 'Highly relevant items near the top', 'Many results', 'Fast search'], a: 1, why: 'Graded, discounted.' },
    { q: 'Why slice results by query type?', opts: ['Faster', 'An average can hide a worse slice', 'Required by law', 'To reduce labels'], a: 1, why: 'e.g. Tanglish.' },
    { q: 'An A/B test shows z = 1.2. You should…', opts: ['Ship B', 'Not call it a win yet', 'Delete A', 'Stop testing forever'], a: 1, why: 'Not significant.' },
  ],
  exercise: {
    task: ['Write <code>ndcg_at_k(ranked, gains, k)</code>: <code>ranked</code> is a list of ids, <code>gains</code> a dict of id → grade. Return DCG@k / ideal DCG@k, or 0.0 when there are no gains.'],
    starter: `import math


def ndcg_at_k(ranked, gains, k):
    pass


print(round(ndcg_at_k(["a", "b", "c"], {"a": 3, "c": 1}, 3), 3), round(ndcg_at_k(["c", "a"], {"a": 3, "c": 1}, 2), 3))`,
    check: `assert abs(ndcg_at_k(["a", "c"], {"a": 3, "c": 1}, 2) - 1.0) < 1e-9
assert abs(ndcg_at_k(["a", "b", "c"], {"a": 3, "c": 1}, 3) - 0.9639) < 1e-3
assert abs(ndcg_at_k(["c", "a"], {"a": 3, "c": 1}, 2) - 0.7967) < 1e-3
assert ndcg_at_k(["x"], {}, 1) == 0.0`,
    solution: `import math


def ndcg_at_k(ranked, gains, k):
    dcg = sum(gains.get(x, 0) / math.log2(i + 1) for i, x in enumerate(ranked[:k], 1))
    ideal = sum(g / math.log2(i + 1) for i, g in enumerate(sorted(gains.values(), reverse=True)[:k], 1))
    return dcg / ideal if ideal else 0.0


print(round(ndcg_at_k(["a", "b", "c"], {"a": 3, "c": 1}, 3), 3), round(ndcg_at_k(["c", "a"], {"a": 3, "c": 1}, 2), 3))`,
    hint: 'Positions start at 1, discount log2(i + 1); the ideal list sorts gains high to low.',
  },
};

export default [l09, l10, l11, l12];
