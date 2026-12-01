import { B, Tl, T, L, Cy, row, bars, mg } from '../kit.js';
import { EMB, ST } from './p6shared.js';

const DATA = '#c4cdfb', GOOD = '#c1e4b1', BAD = '#ffc4b1', SIGNAL = '#fddf98', MODEL = '#d9cafb';

// ===================================================================== P6.01
const l01 = {
  id: 'p6-01', title: 'What are embeddings?', time: '35 minutes',
  sub: 'An embedding is a list of numbers that places a piece of text (or an image, product or user) as a point in space, so that things with similar meaning sit close together. Search, similar items, duplicate detection, recommendations and RAG all start from this one idea.',
  plain: 'Imagine arranging every saree in a huge hall so that similar ones stand near each other: silk wedding sarees in one corner, cotton office sarees in another. To help a customer, you walk to the spot that matches her request and look around. An embedding is the address of each saree in that hall, written as numbers.',
  terms: [
    ['Embedding', 'A fixed-length list of numbers (a vector) that represents meaning; similar meanings get nearby vectors.'],
    ['Dimension', 'How many numbers each embedding has, for example 384 or 1,024.'],
    ['Vector space', 'The space all embeddings live in; closeness in it means similarity.'],
    ['Embedding model', 'A trained neural network that turns input into an embedding.'],
    ['Contrastive training', 'Training that pulls matching pairs together and pushes non-matching ones apart.'],
    ['Recap', 'Vectors and dot products (P0), word2vec (P3.05), token embeddings inside LLMs (P3.06, P5.03).'],
  ],
  learn: ['Explain an embedding as a point whose position encodes meaning', 'Find the nearest items to a query by distance', 'Name the main uses of embeddings at ShopSense and estimate their storage'],
  legend: [[MODEL, 'silk listings'], [GOOD, 'cotton listings'], [SIGNAL, 'query'], [DATA, 'numbers']],
  steps: [
    {
      lv: 'f', t: 'Recap: meaning as a position', b: ['In P3.05 similar words landed close together. The same works for whole listings: each one gets a position, and silk wedding sarees end up in one corner, cotton office wear in another.', 'This map is drawn in two dimensions; real embeddings use hundreds, but the idea is the same.'],
      n: 'Each tile: one listing, placed by meaning.',
      s: {
        a: Tl('pattu,\narakku', 0, 0, { top: 1, c: 'violet', w: 2.2, d: 1.6, fs: 10 }), b: Tl('Banarasi,\nbridal', 0, 2.6, { top: 1, c: 'violet', w: 2.2, d: 1.6, fs: 10 }), c: Tl('soft silk,\ngreen', 2.8, 1.3, { top: 1, c: 'violet', w: 2.2, d: 1.6, fs: 10 }),
        d: Tl('Chettinad\ncotton', 7.6, 0, { top: 1, c: 'green', w: 2.2, d: 1.6, fs: 10 }), e: Tl('handloom\ncotton', 7.6, 2.6, { top: 1, c: 'green', w: 2.2, d: 1.6, fs: 10 }), g: Tl('cotton\nkurti', 10.4, 1.3, { top: 1, c: 'green', w: 2.2, d: 1.6, fs: 10 }),
        ts: T('silk corner', 1.4, 5.2, { z: 0.1, fs: 12, b: 1, c: 'violet' }), tc: T('cotton corner', 9.0, 5.2, { z: 0.1, fs: 12, b: 1, c: 'green' }),
      },
    },
    {
      lv: 'f', t: 'Close means similar', b: ['Priya types "wedding silk saree, maroon". The model turns her words into a point too. The nearest listings are the answer, even "Kanchipuram pattu, arakku colour", which shares only the word saree with her query.', 'Nearest by distance replaces matching by words.'],
      n: 'Amber: the query. Green arrows: its nearest listings.',
      clear: true,
      s: {
        q: Tl('"wedding silk\nsaree, maroon"', 0, 1.3, { top: 1, c: 'amber', w: 2.8, d: 1.8, fs: 10 }),
        a: Tl('pattu, arakku\ndistance 0.05', 5.2, 0, { top: 1, c: 'violet', w: 2.8, d: 1.6, fs: 10 }), b: Tl('Banarasi, bridal\ndistance 0.07', 5.2, 2.6, { top: 1, c: 'violet', w: 2.8, d: 1.6, fs: 10 }),
        c: Tl('handloom cotton\ndistance 1.10', 10.2, 1.3, { top: 1, c: 'slate', w: 2.8, d: 1.6, fs: 10 }),
      },
      l: { a: L('q', 'a', { flow: 1, c: 'green' }), b: L('q', 'b', { flow: 1, c: 'green' }), c: L('q', 'c', { dash: 1, c: 'muted' }) },
    },
    {
      lv: 'i', t: 'What is inside the vector', b: ['A real embedding is a list of, say, 384 numbers. No single number means "silk": meaning is spread across all of them, and only the direction of the whole vector matters.', 'Two silk listings have similar patterns of numbers; a cotton listing has a different pattern.'],
      n: 'Bars: the first 8 of 384 numbers for two listings (sizes only, illustrative).',
      clear: true,
      s: mg(
        bars('a', [0.6, 1.4, 0.3, 1.1, 0.8, 0.2, 1.3, 0.5], { x: 0, y: 0, dx: 0.8, c: 'violet', w: 0.5, d: 0.5 }),
        bars('b', [0.7, 1.3, 0.4, 1.0, 0.9, 0.3, 1.2, 0.4], { x: 0, y: 2.6, dx: 0.8, c: 'violet', w: 0.5, d: 0.5 }),
        bars('c', [1.3, 0.2, 1.2, 0.3, 0.2, 1.4, 0.4, 1.1], { x: 0, y: 5.2, dx: 0.8, c: 'green', w: 0.5, d: 0.5 }),
        { ta: T('Kanchipuram pattu', 7.2, 0.3, { z: 0.1, fs: 11, b: 1, c: 'violet' }), tb: T('Banarasi silk', 7.2, 2.9, { z: 0.1, fs: 11, b: 1, c: 'violet' }), tc: T('Chettinad cotton', 7.2, 5.5, { z: 0.1, fs: 11, b: 1, c: 'green' }) },
      ),
    },
    {
      lv: 'i', t: 'Everything can be embedded', b: ['Text, product photos (P2.18), whole products and even shoppers (from what they viewed) can all become vectors. If two kinds share one space, you can search one with the other: a photo finds similar listings.', 'Phase 6 focuses on text, the most common case.'],
      n: 'Different inputs, one kind of output: a vector.',
      clear: true,
      s: mg(row('i', ['listing\ntext', 'product\nphoto', 'shopper\nhistory', 'search\nquery'], { x: 0, y: 0, dx: 0, dy: 2.2, c: 'blue', w: 2.4, d: 1.6, top: 1, fs: 10 }), {
        m: B('embedding\nmodels', 5.0, 3.3, { c: 'violet', w: 2.4, d: 2.0, h: 1.0, fs: 10 }),
        v: Cy('vectors in\none space', 9.6, 3.3, { c: 'teal', r: 1.0, h: 1.2, fs: 10 }),
      }),
      l: { a: L('i0', 'm', { flow: 1 }), b: L('i1', 'm', { flow: 1 }), c: L('i2', 'm', { flow: 1 }), d: L('i3', 'm', { flow: 1 }), e: L('m', 'v', { flow: 1 }) },
    },
    {
      lv: 'a', t: 'How a model learns good positions', b: ['Embedding models are trained contrastively: given pairs that should match (a query and the listing people clicked, two descriptions of one product), the model pulls their vectors together and pushes other items in the batch apart.', 'The training pairs decide what "similar" means. A model trained on general web pairs may not know that pattu means silk.'],
      n: 'Green: pulled together. Coral: pushed apart.',
      clear: true,
      s: {
        a: Tl('query:\n"silk for\nwedding"', 0, 1.4, { top: 1, c: 'amber', w: 2.6, d: 2.0, fs: 10 }),
        p: Tl('clicked:\nKanjivaram\nsilk', 5.4, 0, { top: 1, c: 'green', w: 2.6, d: 2.0, fs: 10 }),
        n: Tl('not clicked:\ncotton\nshirt', 5.4, 3.4, { top: 1, c: 'coral', w: 2.6, d: 2.0, fs: 10 }),
        r: T('closer', 3.3, -0.6, { z: 0.1, fs: 12, b: 1, c: 'green' }), f: T('further apart', 3.0, 4.8, { z: 0.1, fs: 12, b: 1, c: 'coral' }),
      },
      l: { a: L('a', 'p', { flow: 1, c: 'green' }), b: L('a', 'n', { dash: 1, c: 'coral' }) },
    },
    {
      lv: 'a', t: 'Where ShopSense uses embeddings', b: ['Search by meaning, "similar items" on a product page, catching duplicate listings, recommendations, grouping complaints, and retrieving documents for RAG (Phase 7).', 'Cost to plan for: 1 million listings × 384 numbers × 4 bytes ≈ 1.5 GB of vectors, which every search must scan or index (P6.05–P6.07).'],
      n: 'One embedding of each listing powers all six features.',
      clear: true,
      s: mg(
        row('u', ['search by\nmeaning', 'similar\nitems', 'duplicate\nlistings'], { x: 0, y: 0, dx: 2.8, c: 'teal', w: 2.4, d: 1.6, top: 1, fs: 10 }),
        row('v', ['recommend-\nations', 'group\ncomplaints', 'RAG\n(Phase 7)'], { x: 0, y: 2.8, dx: 2.8, c: 'teal', w: 2.4, d: 1.6, top: 1, fs: 10 }),
        { v2: { c: 'violet' } },
      ),
    },
  ],
  math: {
    blocks: [
      { h: 'An embedding', f: 'e = f(text) ∈ ℝᵈ        f: the embedding model, d: dimensions (384, 768, 1,024 …)' },
      { h: 'Distance between two points', f: '‖a − b‖ = √Σᵢ (aᵢ − bᵢ)²        smaller: more similar' },
      { h: 'Storage', f: 'bytes = n × d × 4        float32 numbers' },
    ],
    example: {
      intro: 'Two-number embeddings [silkiness, wedding-ness]: query q = [0.9, 0.85], pattu = [0.9, 0.8], cotton = [0.15, 0.05].',
      steps: ['‖q − pattu‖ = √(0² + 0.05²) = <b>0.05</b>', '‖q − cotton‖ = √(0.75² + 0.8²) = <b>1.10</b>', 'pattu is nearest, though it shares no words with the query. For 1M listings at d = 384: 1,000,000 × 384 × 4 = <b>1.5 GB</b>.'],
    },
  },
  code: {
    scratch: { why: 'Embeddings by hand: five listings as two numbers each, a query point, and ranking by distance.', src: `# Hand-made 2-number "embeddings": [how silky, how wedding-like]
items = {
    "Kanchipuram pattu, arakku": [0.9, 0.8],
    "Banarasi silk, bridal": [0.95, 0.9],
    "Soft silk, light green": [0.8, 0.3],
    "Chettinad cotton, daily": [0.1, 0.1],
    "Handloom cotton, office": [0.15, 0.05],
}
query = [0.9, 0.85]                       # "wedding silk saree"


def dist(a, b):
    return sum((x - y) ** 2 for x, y in zip(a, b)) ** 0.5


ranked = sorted(items, key=lambda name: dist(items[name], query))
for name in ranked:
    print(f"{dist(items[name], query):.2f}  {name}")
print("closest:", ranked[0], "| no shared words with the query, but close in meaning")` },
    library: { why: 'A stand-in embedding model (NumPy) gives each listing 384 numbers. Squeeze them to 2 with PCA to see silk and cotton separate, then find the nearest listings to Priya’s query.', src: `${EMB}
E = embed(CATALOG)                                   # one 384-number vector per listing
print("vectors:", E.shape, "| first 5 numbers of listing 0:", E[0, :5].round(2))

# squeeze 384 numbers to 2 for a map (PCA via SVD): similar listings sit together
Ec = E - E.mean(0)
U, S, Vt = np.linalg.svd(Ec, full_matrices=False)
xy = Ec @ Vt[:2].T
for name, (x, y) in list(zip(CATALOG, xy))[:6]:
    print(f"({x:+.2f}, {y:+.2f})  {name[:40]}")

q = embed(["wedding silk saree, maroon"])[0]
scores = E @ q
for i in np.argsort(-scores)[:3]:
    print(f"{scores[i]:.2f}  {CATALOG[i]}")` },
    prod: { colab: true, why: 'The same with a real multilingual sentence-transformers model in Colab (the offline stand-in is used if the model cannot be downloaded; the outputs shown here come from the stand-in). Includes a storage estimate.', src: `${EMB}
${ST}
import numpy as np

E = np.asarray(encode(CATALOG))
print("vectors:", E.shape, "| length of each:", np.linalg.norm(E, axis=1)[:3].round(3))
q = np.asarray(encode(["wedding silk saree, maroon"]))[0]
scores = E @ q
for i in np.argsort(-scores)[:3]:
    print(f"{scores[i]:.2f}  {CATALOG[i]}")

n, d = 1_000_000, E.shape[1]
print(f"storage for {n:,} listings at {d} dims, float32: {n * d * 4 / 1e9:.1f} GB")` },
  },
  industry: {
    when: ['Any feature that needs "find things like this" instead of exact word matches.', 'Turning text, images or products into inputs for search, clustering or other models.'],
    baseline: 'Embed every listing once with a pretrained model, store the vectors, embed each query at search time, and return the nearest listings; measure on labelled queries (P6.12).',
    tools: ['sentence-transformers and Hugging Face models', 'Embedding APIs (OpenAI, Gemini, Cohere)', 'NumPy, FAISS and vector databases (P6.05–P6.08)'],
    tradeoffs: ['More dimensions can capture more nuance but cost more storage and search time.', 'A general model works out of the box; a model tuned on your own pairs understands your vocabulary better.'],
    failures: ['Assuming similar vectors mean "the same item" or "relevant to this shopper".', 'Mixing vectors from two different models: their spaces are not comparable.', 'Forgetting to re-embed everything when you change the model.'],
    shopsense: 'ShopSense embeds every listing title and description once, at upload time, and stores the vectors next to the listing id; search, similar items and duplicate checks all reuse them.',
    interview: [
      ['What is an embedding?', 'A dense vector produced by a model so that similar inputs have nearby vectors, used for search, clustering, recommendations and RAG.'],
      ['Can you compare embeddings from two models?', 'No. Each model has its own space; compare only vectors from the same model and version.'],
    ],
  },
  quiz: [
    { q: 'Two listings with nearby embeddings are…', opts: ['Identical', 'Similar in meaning', 'Written by the same seller', 'The same length'], a: 1, why: 'Closeness encodes meaning.' },
    { q: 'Which number in an embedding means "silk"?', opts: ['The first', 'The largest', 'None alone: meaning is spread across all', 'The last'], a: 2, why: 'Direction of the whole vector.' },
    { q: 'How are embedding models usually trained?', opts: ['Contrastively, on matching pairs', 'By hand', 'On images only', 'With a lookup table'], a: 0, why: 'Pull pairs together, push others apart.' },
    { q: 'Storage for 1M vectors of 384 float32 numbers?', opts: ['1.5 MB', '15 MB', 'About 1.5 GB', '150 GB'], a: 2, why: '1,000,000 × 384 × 4 bytes.' },
    { q: 'You switch to a new embedding model. What must happen?', opts: ['Nothing', 'Re-embed every listing', 'Only new listings use it', 'Change the query only'], a: 1, why: 'Different models, different spaces.' },
  ],
  exercise: {
    task: ['Write <code>nearest(query, vectors)</code>: return the index of the row of <code>vectors</code> with the largest dot product with <code>query</code> (all vectors are unit length).'],
    starter: `import numpy as np


def nearest(query, vectors):
    pass


V = np.array([[1.0, 0.0], [0.6, 0.8], [0.0, 1.0]])
print(nearest(np.array([0.5, 0.86]), V), nearest(np.array([1.0, 0.1]), V))`,
    check: `import numpy as np
V = np.array([[1.0, 0.0], [0.6, 0.8], [0.0, 1.0]])
assert nearest(np.array([0.5, 0.86]), V) == 1
assert nearest(np.array([1.0, 0.1]), V) == 0
assert nearest(np.array([0.0, 1.0]), V) == 2
assert isinstance(nearest(np.array([0.0, 1.0]), V), int)`,
    solution: `import numpy as np


def nearest(query, vectors):
    return int(np.argmax(vectors @ query))


V = np.array([[1.0, 0.0], [0.6, 0.8], [0.0, 1.0]])
print(nearest(np.array([0.5, 0.86]), V), nearest(np.array([1.0, 0.1]), V))`,
    hint: 'np.argmax(vectors @ query), wrapped in int().',
  },
};

// ===================================================================== P6.02
const l02 = {
  id: 'p6-02', title: 'Text embeddings: from words to sentences', time: '40 minutes',
  sub: 'Search needs one vector for a whole query or listing, not one per word. Sentence-embedding models read the full text with a transformer, so word order and context count, then pool the result into one normalised vector. Choosing the model means weighing quality on your queries, languages, length limits, speed and cost.',
  plain: 'Describing a saree word by word is like listing its threads; what a shopper cares about is the finished saree. A sentence-embedding model reads the whole description at once, the way a person does, and sums it up as one address in the meaning space.',
  terms: [
    ['Word vector', 'One vector per word, the same in every sentence (word2vec, P3.05).'],
    ['Sentence embedding', 'One vector for a whole sentence or passage, computed with context.'],
    ['Pooling', 'Combining a transformer’s token vectors into one, usually by averaging (mean pooling).'],
    ['Normalising', 'Scaling a vector to length 1, so the dot product equals cosine similarity.'],
    ['Max sequence length', 'The most tokens a model reads; longer text is cut off (truncated).'],
    ['MTEB', 'Massive Text Embedding Benchmark: a public leaderboard comparing embedding models on many tasks.'],
  ],
  learn: ['Explain why averaging word vectors is not enough', 'Describe how a sentence-transformer produces one normalised vector', 'Choose an embedding model for ShopSense, including Tamil and Tanglish needs'],
  legend: [[DATA, 'text and tokens'], [MODEL, 'model'], [GOOD, 'sentence vector'], [BAD, 'problem']],
  steps: [
    {
      lv: 'f', t: 'Why not just average the word vectors?', b: ['The simplest sentence vector is the average of its word vectors. But "dog bites man" and "man bites dog" contain the same words, so they get exactly the same average.', 'For listings, "silk saree for men" and "men saree for silk" would look identical. Order and context are lost.'],
      n: 'Coral: two different meanings, one identical vector.',
      warn: true,
      s: {
        a: Tl('"dog bites man"', 0, 0, { top: 1, c: 'blue', w: 2.8, d: 1.6, fs: 10.5 }), b: Tl('"man bites dog"', 0, 2.8, { top: 1, c: 'blue', w: 2.8, d: 1.6, fs: 10.5 }),
        av: B('average\nword vectors', 4.8, 1.4, { c: 'slate', w: 2.4, d: 1.8, h: 0.6, fs: 10 }),
        v: Tl('[0.40, 0.37, 0.40]\nfor both', 9.0, 1.4, { top: 1, c: 'coral', w: 3.0, d: 1.8, fs: 10 }),
      },
      l: { a: L('a', 'av', { flow: 1 }), b: L('b', 'av', { flow: 1 }), c: L('av', 'v', { flow: 1, c: 'coral' }) },
    },
    {
      lv: 'f', t: 'A sentence-transformer reads the whole text', b: ['A sentence-embedding model is a transformer (P3) that reads all the tokens together, so each token’s vector depends on its neighbours. Then pooling averages the token vectors into one sentence vector.', 'One model call per text gives one vector, ready to compare.'],
      n: 'Tokens → transformer with attention → mean pooling → one vector.',
      clear: true,
      s: mg(row('t', ['silk', 'saree', 'for', 'men'], { x: 0, y: 0, dx: 0, dy: 1.5, c: 'blue', w: 1.6, d: 1.1, top: 1, fs: 10.5 }), {
        tr: B('transformer\n(attention)', 3.8, 2.2, { c: 'violet', w: 2.4, d: 2.2, h: 1.2, fs: 10 }),
        pl: B('mean\npooling', 7.4, 2.2, { c: 'amber', w: 2.0, d: 1.6, h: 0.6, fs: 10 }),
        v: Tl('one vector\n384 numbers', 10.8, 2.2, { top: 1, c: 'green', w: 2.4, d: 1.8, fs: 10 }),
      }),
      l: { a: L('t0', 'tr', { flow: 1 }), b: L('t1', 'tr', { flow: 1 }), c: L('t2', 'tr', { flow: 1 }), d: L('t3', 'tr', { flow: 1 }), e: L('tr', 'pl', { flow: 1 }), g: L('pl', 'v', { flow: 1, c: 'green' }) },
    },
    {
      lv: 'i', t: 'Normalise every vector', b: ['Raw vectors have different lengths, and length often reflects how much text there was, not meaning. Dividing each vector by its length makes it length 1 (a unit vector).', 'After normalising, a plain dot product is the cosine similarity (P6.04), the fastest comparison there is. Most libraries offer a normalize option; use it for queries and listings alike.'],
      n: 'Bars: vector lengths before (amber) and after (green) normalising.',
      clear: true,
      s: mg(
        bars('r', [2.2, 0.9, 1.6], { x: 0, y: 0, dx: 1.4, c: 'amber', w: 0.8, d: 0.8, labels: ['short', 'medium', 'long'] }),
        bars('n', [1.0, 1.0, 1.0], { x: 6.4, y: 0, dx: 1.4, c: 'green', w: 0.8, d: 0.8, labels: ['short', 'medium', 'long'] }),
        { tr: T('raw lengths', 1.0, 3.0, { z: 0.1, fs: 12, b: 1, c: 'amber' }), tn: T('all length 1', 7.4, 3.0, { z: 0.1, fs: 12, b: 1, c: 'green' }) },
      ),
    },
    {
      lv: 'i', t: 'Choosing a model', b: ['Compare candidates on: quality on <b>your</b> queries (public MTEB scores are only a shortlist), languages, dimensions, max sequence length, speed, and cost (open model on your servers vs an embedding API).', 'Examples: all-MiniLM-L6-v2 (384 dims, small and fast, English), bge-m3 and multilingual-e5 (1,024 or 768 dims, many languages), OpenAI text-embedding-3-small (1,536 dims, API).'],
      n: 'A scorecard, filled in on ShopSense’s own labelled queries.',
      clear: true,
      s: mg(row('m', ['small English\n384 dims\nfastest', 'multilingual\n768–1,024\nTamil too', 'embedding API\n1,536 dims\npay per token'], { x: 0, y: 0, dx: 3.2, c: 'violet', w: 2.8, d: 2.0, top: 1, fs: 10 }), {
        sc: Tl('score each on\nyour queries:\nrecall@10, speed,\n₹ per million', 3.2, 3.6, { top: 1, c: 'amber', w: 3.4, d: 2.4, fs: 10 }),
      }),
      l: { a: L('m0', 'sc', { dash: 1, c: 'muted' }), b: L('m1', 'sc', { dash: 1, c: 'muted' }), c: L('m2', 'sc', { dash: 1, c: 'muted' }) },
    },
    {
      lv: 'a', t: 'Queries and listings are different', b: ['Queries are short ("maroon silk"); listings are long. Some models are trained asymmetrically and expect a prefix, such as "query: " for searches and "passage: " for documents (e5 models). Using the wrong one lowers quality quietly.', 'Text past the max sequence length (often 256–512 tokens) is cut off: put the most important words first, or split long text (Phase 7 chunking).'],
      n: 'Read the model card: prefixes, max length and the expected similarity.',
      clear: true,
      s: {
        q: Tl('"query: maroon\nsilk saree"', 0, 0, { top: 1, c: 'amber', w: 2.8, d: 1.6, fs: 10 }),
        d: Tl('"passage:\nKanjivaram silk…"', 0, 2.8, { top: 1, c: 'blue', w: 3.4, d: 1.6, fs: 10 }),
        m: B('same model', 5.2, 1.4, { c: 'violet', w: 2.2, d: 1.8, h: 0.9, fs: 10 }),
        cut: Tl('beyond max length:\ncut off', 9.2, 3.2, { top: 1, c: 'coral', w: 2.8, d: 1.6, fs: 10 }),
        v: Tl('comparable\nvectors', 9.2, 0.2, { top: 1, c: 'green', w: 2.4, d: 1.6, fs: 10 }),
      },
      l: { a: L('q', 'm', { flow: 1 }), b: L('d', 'm', { flow: 1 }), c: L('m', 'v', { flow: 1, c: 'green' }), e: L('m', 'cut', { dash: 1, c: 'coral' }) },
    },
    {
      lv: 'a', t: 'Tamil, Tanglish and your own words', b: ['Multilingual models place "கல்யாண பட்டு புடவை" near "wedding silk saree". Tanglish typed in English letters ("pattu pudavai") is less common in training data and often lands poorly.', 'Fixes, in order of effort: map frequent Tanglish words before embedding (the P5 project’s word list), add both words to the listing text, or fine-tune the model on your own query–click pairs. Always test on real shopper queries.'],
      n: 'Measure each fix on the same labelled queries.',
      clear: true,
      s: mg(row('x', ['Tamil script:\nusually fine', 'Tanglish:\noften weak', 'shop words\n(arakku):\nunknown'], { x: 0, y: 0, dx: 3.0, c: 'amber', w: 2.6, d: 2.0, top: 1, fs: 10 }), {
        x0: { c: 'green' }, x2: { c: 'coral' },
        f: Tl('map words →\nadd synonyms →\nfine-tune on clicks', 3.0, 3.6, { top: 1, c: 'teal', w: 3.6, d: 2.2, fs: 10 }),
      }),
      l: { a: L('x1', 'f', { dash: 1, c: 'muted' }), b: L('x2', 'f', { dash: 1, c: 'muted' }) },
    },
  ],
  math: {
    blocks: [
      { h: 'Mean pooling', f: 's = (Σᵢ mᵢ hᵢ) / Σᵢ mᵢ        hᵢ: token vectors, mᵢ: 1 for real tokens, 0 for padding' },
      { h: 'Normalising', f: 'ŝ = s / ‖s‖        then ‖ŝ‖ = 1' },
      { h: 'Dot product of unit vectors', f: 'â · b̂ = cos θ' },
    ],
    example: {
      intro: 'Token vectors h₁ = [2, 0], h₂ = [0, 2], h₃ = [1, 1]; the third is padding (m₃ = 0).',
      steps: ['Mean pooling over real tokens: ([2, 0] + [0, 2]) / 2 = <b>[1, 1]</b>', 'Length ‖[1, 1]‖ = √2 ≈ 1.414', 'Normalised: [1, 1] / 1.414 = <b>[0.71, 0.71]</b>, length 1.'],
    },
  },
  code: {
    scratch: { why: 'Average three hand-made word vectors and see two opposite sentences get the same vector.', src: `# Word vectors by hand, then a sentence vector by averaging them
W = {"dog": [1.0, 0.0, 0.2], "bites": [0.0, 1.0, 0.0], "man": [0.2, 0.1, 1.0]}


def average(sentence):
    vs = [W[w] for w in sentence.split()]
    return [round(sum(v[i] for v in vs) / len(vs), 2) for i in range(3)]


print("dog bites man ->", average("dog bites man"))
print("man bites dog ->", average("man bites dog"))
print("same vector for opposite meanings: averaging ignores word order and context")` },
    library: { why: 'With the stand-in model: word averaging ignores order, normalising fixes lengths so dot equals cosine, and a Tanglish query still finds silk wedding sarees because the stand-in knows those words.', src: `${EMB}
def word_average(text):
    vs = [embed_one(w) for w in tokens(text)]
    return np.mean(vs, axis=0)


a, b = "silk saree for men", "men saree for silk"
print("word average, cosine:", round(float(word_average(a) @ word_average(b) / np.linalg.norm(word_average(a)) / np.linalg.norm(word_average(b))), 3))

raw = np.stack([word_average(t) for t in ["silk", "silk saree wedding maroon gold border"]])
print("lengths before normalising:", np.linalg.norm(raw, axis=1).round(2))
unit = raw / np.linalg.norm(raw, axis=1, keepdims=True)
print("lengths after normalising:", np.linalg.norm(unit, axis=1).round(2))
print("dot == cosine after normalising:", round(float(unit[0] @ unit[1]), 3))

E = embed(CATALOG)
q = embed(["pattu pudavai for kalyanam"])[0]          # Tanglish/Tamil words for "silk saree for wedding"
best = int(np.argmax(E @ q))
print("Tanglish query ->", CATALOG[best])` },
    prod: { colab: true, why: 'A real multilingual sentence-transformer in Colab scores English, Tanglish and Tamil-script queries against listings (outputs shown here are from the offline stand-in).', src: `${EMB}
${ST}
import numpy as np

pairs = [("wedding silk saree", "Kanjivaram silk saree for wedding, maroon with gold"),
         ("wedding silk saree", "Cotton shirt for men, office, light blue"),
         ("pattu pudavai for kalyanam", "Kanchipuram pattu saree, arakku colour, zari border"),
         ("கல்யாண பட்டு புடவை", "Kanchipuram pattu saree, arakku colour, zari border")]
for q, doc in pairs:
    a, b = np.asarray(encode([q, doc]))
    print(f"{a @ b:.2f}  {q!r:32} vs {doc[:40]!r}")
print("test your own queries: Tamil script and Tanglish results depend on the model")
if MODEL.startswith("offline"):
    print("(the stand-in knows no Tamil script; the multilingual model in Colab does)")` },
  },
  industry: {
    when: ['Search, similar items and RAG over short or medium texts.', 'Choosing or replacing an embedding model.'],
    baseline: 'Start with a well-rated open sentence-transformer (multilingual if needed), normalise all vectors, follow the model card for prefixes, and compare 2–3 models on your labelled queries.',
    tools: ['sentence-transformers', 'Hugging Face Hub and the MTEB leaderboard', 'Embedding APIs (OpenAI, Gemini, Cohere)'],
    tradeoffs: ['Bigger models embed better but are slower and cost more to run over millions of listings.', 'APIs need no servers but send your text out and charge per token; open models need GPUs or patience.'],
    failures: ['Picking the top MTEB model without testing on your own queries.', 'Ignoring query/passage prefixes, or the max length, so long listings are silently truncated.', 'Not normalising, then mixing dot product and cosine.'],
    shopsense: 'ShopSense shortlisted three models from MTEB, then chose a multilingual one because it found 18% more relevant listings for Tamil and Tanglish queries on 300 labelled searches, at acceptable speed.',
    interview: [
      ['How does a sentence-transformer produce one vector?', 'It encodes the tokens with a transformer, pools them (usually mean pooling with the attention mask) and often normalises the result.'],
      ['How would you choose an embedding model?', 'Shortlist by benchmarks, languages, length and cost, then evaluate the candidates on labelled queries from your own domain.'],
    ],
  },
  quiz: [
    { q: 'Why is averaging word vectors weak?', opts: ['Too slow', 'It ignores word order and context', 'It needs a GPU', 'It makes vectors too long'], a: 1, why: 'Same words, same average.' },
    { q: 'What does pooling do?', opts: ['Splits text', 'Combines token vectors into one', 'Removes stop words', 'Translates'], a: 1, why: 'Usually mean pooling.' },
    { q: 'After normalising, the dot product equals…', opts: ['Euclidean distance', 'Cosine similarity', 'Zero', 'The length'], a: 1, why: 'Unit vectors.' },
    { q: 'A listing is longer than the model’s max length. What happens?', opts: ['Error', 'The end is cut off', 'The model reads it twice', 'It becomes two vectors'], a: 1, why: 'Truncation.' },
    { q: 'Best way to choose between two models?', opts: ['Larger dimensions', 'Higher MTEB rank', 'Measure both on your labelled queries', 'Newest one'], a: 2, why: 'Your data decides.' },
  ],
  exercise: {
    task: ['Write <code>normalise(V)</code>: return a copy of the 2-D array <code>V</code> with every row divided by its length.'],
    starter: `import numpy as np


def normalise(V):
    pass


V = normalise(np.array([[3.0, 4.0], [1.0, 0.0]]))
print(V.round(2), np.linalg.norm(V, axis=1))`,
    check: `import numpy as np
V = normalise(np.array([[3.0, 4.0], [1.0, 0.0], [0.0, 2.0]]))
assert np.allclose(np.linalg.norm(V, axis=1), 1)
assert np.allclose(V[0], [0.6, 0.8])
assert np.allclose(V[2], [0.0, 1.0])`,
    solution: `import numpy as np


def normalise(V):
    return V / np.linalg.norm(V, axis=1, keepdims=True)


V = normalise(np.array([[3.0, 4.0], [1.0, 0.0]]))
print(V.round(2), np.linalg.norm(V, axis=1))`,
    hint: 'np.linalg.norm(V, axis=1, keepdims=True) gives one length per row.',
  },
};

// ===================================================================== P6.03
const l03 = {
  id: 'p6-03', title: 'Semantic similarity', time: '35 minutes',
  sub: 'Semantic similarity scores how close two texts are in meaning, not in words. It finds "Kanchipuram pattu, arakku colour" for "wedding silk saree, maroon", which keyword matching misses. It also has blind spots, such as negation, numbers and product codes, so you measure it on your own data and combine it with filters and keywords.',
  plain: 'A new shop assistant who only matches words would tell Priya there are no "wedding silk" sarees, because the labels say "pattu". An experienced one knows pattu is silk and arakku is maroon. Semantic similarity is that experience, learned from text, though it still cannot read a price tag.',
  terms: [
    ['Lexical (keyword) match', 'Comparing texts by the words they share.'],
    ['Jaccard similarity', 'Shared words ÷ all distinct words in the two texts.'],
    ['Semantic similarity', 'Closeness in meaning, measured between embeddings.'],
    ['Paraphrase', 'Different words with the same meaning.'],
    ['Relevance', 'Whether a result satisfies the searcher’s need; similar is not always relevant.'],
    ['Recap', 'Measuring similarity and nearest listings (P3.07).'],
  ],
  learn: ['Contrast keyword overlap with semantic similarity on real listings', 'Recognise where embeddings fail: negation, numbers, codes and rare words', 'Check on labelled pairs whether similarity separates matches from non-matches'],
  legend: [[SIGNAL, 'query'], [GOOD, 'match'], [BAD, 'miss or failure'], [DATA, 'listing']],
  steps: [
    {
      lv: 'f', t: 'Keywords miss meaning', b: ['Priya’s query "wedding silk saree, maroon" and the listing "Kanchipuram pattu saree, arakku colour" share just one word, saree. A keyword search scores it as weakly as a cotton saree.', 'This is the story’s zero-results problem: sellers and shoppers use different words for the same thing.'],
      n: 'Keyword overlap (Jaccard) for each listing.',
      warn: true,
      s: {
        q: Tl('"wedding silk\nsaree maroon"', 0, 1.4, { top: 1, c: 'amber', w: 2.8, d: 1.8, fs: 10 }),
        a: Tl('pattu saree, arakku\noverlap 0.12', 5.6, 0, { top: 1, c: 'coral', w: 3.2, d: 1.6, fs: 10 }),
        b: Tl('cotton saree, daily\noverlap 0.14', 5.6, 2.8, { top: 1, c: 'slate', w: 3.2, d: 1.6, fs: 10 }),
      },
      l: { a: L('q', 'a', { dash: 1, c: 'coral' }), b: L('q', 'b', { dash: 1, c: 'muted' }) },
    },
    {
      lv: 'f', t: 'Meaning finds paraphrases', b: ['With embeddings, the silk wedding listings come first, including the pattu one: the model has learned that these words appear in similar contexts.', 'Results are ranked by similarity score, highest first.'],
      n: 'Green: top results by meaning.',
      clear: true,
      s: mg(row('r', ['Banarasi silk,\nbridal · 0.89', 'Kanjivaram silk,\nwedding · 0.88', 'pattu, arakku\n· 0.69', 'cotton saree\n· 0.30'], { x: 0, y: 0, dx: 0, dy: 1.9, c: 'green', w: 3.4, d: 1.5, top: 1, fs: 10 }), {
        r3: { c: 'slate' },
        q: Tl('"wedding silk\nsaree, maroon"', -4.4, 2.6, { top: 1, c: 'amber', w: 2.8, d: 1.8, fs: 10 }),
      }),
    },
    {
      lv: 'i', t: 'Across languages', b: ['A multilingual model maps the same meaning in different languages to nearby points: "கல்யாண பட்டு புடவை" lands near "wedding silk saree".', 'Romanised Tanglish is a mixed case: test it, and map common words if the model struggles (P6.02).'],
      n: 'Three ways to write the same need.',
      clear: true,
      s: {
        e: Tl('"wedding\nsilk saree"', 0, 0, { top: 1, c: 'blue', w: 2.6, d: 1.6, fs: 10 }),
        t: Tl('the same in\nTamil script', 0, 2.6, { top: 1, c: 'blue', w: 2.6, d: 1.6, fs: 10 }),
        g: Tl('"pattu pudavai\nfor kalyanam"', 0, 5.2, { top: 1, c: 'amber', w: 2.6, d: 1.6, fs: 10 }),
        p: Cy('one region\nof the space', 6.4, 2.6, { c: 'teal', r: 1.0, h: 1.1, fs: 10 }),
      },
      l: { a: L('e', 'p', { flow: 1, c: 'green' }), b: L('t', 'p', { flow: 1, c: 'green' }), c: L('g', 'p', { dash: 1, c: 'amber' }) },
    },
    {
      lv: 'i', t: 'Similar is not the same as relevant', b: ['"Red silk saree" and "red silk kurta" are close: same colour, same fabric. But a shopper wanting a saree does not want a kurta. And two very close listings may be duplicates, or just two sarees from one weaver.', 'Similarity is a signal; the product decides what counts as a match: same item (duplicates), same need (search) or "goes with" (recommendations).'],
      n: 'Close scores, different decisions.',
      clear: true,
      s: mg(row('c', ['red silk saree\nvs red silk kurta\n0.82: wrong item', 'same saree,\nreworded title\n0.97: duplicate', 'two sarees,\none weaver\n0.90: related'], { x: 0, y: 0, dx: 3.4, c: 'amber', w: 3.0, d: 2.0, top: 1, fs: 10 }), { c0: { c: 'coral' }, c1: { c: 'green' } }),
    },
    {
      lv: 'a', t: 'Where embeddings fail', b: ['<b>Negation:</b> "silk, not for wedding" still lands near wedding silk. <b>Numbers:</b> "under ₹2,000" is not understood as a price limit. <b>Codes:</b> "SS-4471" has no meaning to the model. <b>Rare words:</b> new brand names and shop terms land almost anywhere.', 'Fix these with structured filters (price, category: P6.09) and keyword search for exact terms (hybrid search: P6.10).'],
      n: 'Coral: queries where meaning alone gives the wrong answer.',
      warn: true,
      clear: true,
      s: mg(row('f', ['"not for\nwedding"', '"under\n₹2,000"', '"SKU\nSS-4471"', 'new brand\nname'], { x: 0, y: 0, dx: 2.6, c: 'coral', w: 2.2, d: 1.6, top: 1, fs: 10 }), {
        fx: Tl('fix: filters (P6.09)\n+ keywords (P6.10)', 2.6, 3.0, { top: 1, c: 'teal', w: 4.0, d: 1.8, fs: 10 }),
      }),
    },
    {
      lv: 'a', t: 'Measure it on labelled pairs', b: ['Label pairs as similar or not, score them, and look at the two groups. If every similar pair scores above every non-similar pair, one threshold separates them; usually the groups overlap, and the overlap is where mistakes happen.', 'Repeat this check for every model, language and listing type you care about.'],
      n: 'Bars: scores of similar pairs (green) and non-similar pairs (coral).',
      clear: true,
      s: mg(
        bars('g', [0.91, 1.0, 0.89, 0.83].map((v) => v * 2.4), { x: 0, y: 0, dx: 1.0, c: 'green', w: 0.6, d: 0.6 }),
        bars('r', [0.05, 0.05, 0.2, 0.1].map((v) => v * 2.4), { x: 5.4, y: 0, dx: 1.0, c: 'coral', w: 0.6, d: 0.6 }),
        { tg: T('similar pairs', 1.6, 2.4, { z: 0.1, fs: 12, b: 1, c: 'green' }), tr: T('not similar', 7.0, 2.4, { z: 0.1, fs: 12, b: 1, c: 'coral' }) },
      ),
    },
  ],
  math: {
    blocks: [
      { h: 'Jaccard (keywords)', f: 'J(A, B) = |A ∩ B| / |A ∪ B|        A, B: sets of words' },
      { h: 'Semantic similarity', f: 'sim(a, b) = cos(e(a), e(b))        e: the embedding model' },
      { h: 'Separation on labelled pairs', f: 'gap = min(similar scores) − max(non-similar scores)        > 0: one threshold works' },
    ],
    example: {
      intro: 'Query words {wedding, silk, saree, maroon}; listing words {kanchipuram, pattu, saree, arakku, colour}.',
      steps: ['Shared: {saree} → |A ∩ B| = 1', 'All distinct words: 4 + 5 − 1 = 8 → J = 1/8 = <b>0.12</b>', 'The embedding similarity for the same pair is <b>0.69</b>: the meaning is close although the words are not.'],
    },
  },
  code: {
    scratch: { why: 'Keyword overlap (Jaccard) by hand for Priya’s query and three listings.', src: `def words(t):
    return set(t.lower().replace(",", "").split())


def jaccard(a, b):
    A, B = words(a), words(b)
    return len(A & B) / len(A | B)


query = "wedding silk saree maroon"
for doc in ["Kanchipuram pattu saree arakku colour", "Kanjivaram silk saree for wedding maroon", "Cotton saree daily wear"]:
    print(f"keyword overlap {jaccard(query, doc):.2f}  {doc}")
print("the first listing is exactly what she wants, yet it shares only one common word")` },
    library: { why: 'Keyword ranking vs semantic ranking on the catalogue, then three queries where meaning alone fails: negation, a price, a product code.', src: `${EMB}
E = embed(CATALOG)


def keyword_rank(q):
    Q = set(tokens(q))
    return sorted(range(len(CATALOG)), key=lambda i: -len(Q & set(tokens(CATALOG[i]))))


q = "pattu pudavai, maroon, for kalyanam"
kw = keyword_rank(q)[:3]
sem = np.argsort(-(E @ embed_one(q)))[:3]
print("keyword :", [CATALOG[i][:28] for i in kw])
print("semantic:", [CATALOG[i][:28] for i in sem])

print("where embeddings fail:")
for q in ["silk saree, not for wedding", "saree under 2000 rupees", "SKU SS-4471"]:
    i = int(np.argmax(E @ embed_one(q)))
    print(f"  {q!r:32} -> {CATALOG[i][:40]}")` },
    prod: { colab: true, why: 'Score labelled similar and non-similar pairs with a real model and check whether one threshold separates them (outputs shown here are from the offline stand-in).', src: `${EMB}
${ST}
import numpy as np

labelled = [("Kanchipuram pattu saree, arakku colour", "Kanjivaram silk saree, maroon", 1),
            ("Banarasi silk saree, red, bridal", "Banarasi silk saree, bridal red", 1),
            ("Chettinad cotton saree, blue checks", "Chettinad cotton saree, daily wear, blue", 1),
            ("Cotton kurti, casual, navy", "Cotton kurti for women, navy", 1),
            ("Kanchipuram pattu saree, arakku colour", "Cotton shirt for men, office", 0),
            ("Silk kurta for men, festival", "Handloom cotton saree, office wear", 0),
            ("Banarasi silk saree, red, bridal", "Kids cotton kurta, Diwali, red", 0),
            ("Mysore silk saree, peacock blue", "Cotton veshti, white with gold border", 0)]
scores = {1: [], 0: []}
for a, b, y in labelled:
    va, vb = np.asarray(encode([a, b]))
    scores[y].append(float(va @ vb))
print("similar pairs    :", np.round(scores[1], 2))
print("not similar pairs:", np.round(scores[0], 2))
print(f"gap between the groups: {min(scores[1]) - max(scores[0]):+.2f} (positive: one threshold separates them)")` },
  },
  industry: {
    when: ['Search where shoppers and sellers use different words.', 'Matching questions to answers, duplicates, or related items.'],
    baseline: 'Score labelled pairs from your own data, check the separation, then use similarity with filters for hard constraints and keyword search for exact terms.',
    tools: ['sentence-transformers similarity utilities', 'Labelled pair sets from search logs and seller data', 'BM25 for keywords (P6.10)'],
    tradeoffs: ['Semantic search finds paraphrases but can return confident near-misses; keyword search is exact but brittle.', 'Lower thresholds find more matches and more wrong ones.'],
    failures: ['Trusting similarity for prices, sizes, dates or codes.', 'Treating "similar" as "relevant" without checking with shoppers’ clicks.', 'Never measuring on the languages shoppers actually type.'],
    shopsense: 'ShopSense found that 1 in 5 zero-result searches were vocabulary mismatches (pattu vs silk). Semantic search fixed most of them; price and size stay as filters.',
    interview: [
      ['What is the difference between lexical and semantic search?', 'Lexical matches words (BM25); semantic compares embeddings and finds paraphrases, but misses exact terms and handles numbers and negation poorly.'],
      ['How do you validate a similarity measure?', 'Label pairs or queries from your domain and check how well scores separate matches from non-matches, for example with precision and recall at a threshold.'],
    ],
  },
  quiz: [
    { q: 'Query "wedding silk", listing "pattu saree". Keyword match is…', opts: ['High', 'Low', 'Exactly 1', 'Undefined'], a: 1, why: 'Different words.' },
    { q: 'Semantic similarity compares…', opts: ['Shared words', 'Embeddings', 'Prices', 'Lengths'], a: 1, why: 'Meaning as vectors.' },
    { q: 'Which query is hard for embeddings?', opts: ['"maroon silk saree"', '"saree under ₹2,000"', '"cotton kurti"', '"bridal saree"'], a: 1, why: 'Numbers need filters.' },
    { q: '"Red silk kurta" scores high for "red silk saree". This shows…', opts: ['A bug', 'Similar is not always relevant', 'Keyword search is better', 'The model is broken'], a: 1, why: 'Same colour and fabric, different item.' },
    { q: 'Similar pairs score 0.83–1.0, non-similar 0.0–0.2. A threshold of 0.6…', opts: ['Separates them', 'Merges them', 'Is too high', 'Is meaningless'], a: 0, why: 'It sits in the gap.' },
  ],
  exercise: {
    task: ['Write <code>jaccard(a, b)</code>: the number of shared lowercase words divided by the number of distinct words in either text. Return 0.0 if both are empty.'],
    starter: `def jaccard(a, b):
    pass


print(jaccard("silk saree", "silk saree red"), jaccard("pattu pudavai", "silk saree"))`,
    check: `assert abs(jaccard("silk saree", "silk saree red") - 2 / 3) < 1e-9
assert jaccard("pattu pudavai", "silk saree") == 0.0
assert jaccard("Silk", "silk") == 1.0
assert jaccard("", "") == 0.0`,
    solution: `def jaccard(a, b):
    A, B = set(a.lower().split()), set(b.lower().split())
    return len(A & B) / len(A | B) if A | B else 0.0


print(jaccard("silk saree", "silk saree red"), jaccard("pattu pudavai", "silk saree"))`,
    hint: 'Use sets of a.lower().split(); guard against an empty union.',
  },
};

// ===================================================================== P6.04
const l04 = {
  id: 'p6-04', title: 'Cosine similarity and other distances', time: '35 minutes',
  sub: 'Dot product, cosine similarity and Euclidean distance all measure closeness, and for normalised vectors they rank results identically. What matters in practice is using the measure your model and index expect, choosing thresholds from labelled data, and keeping the arithmetic cheap at millions of vectors.',
  plain: 'Two arrows on a map can be compared by the angle between them (cosine) or by how far apart their tips are (Euclidean). If every arrow is the same length, both tell you the same thing; the angle is simply quicker to work out.',
  terms: [
    ['Dot product', 'Σ aᵢbᵢ: large when vectors point the same way and are long.'],
    ['Cosine similarity', 'The dot product of unit vectors: the cosine of the angle, from −1 to 1.'],
    ['Euclidean distance', 'Straight-line distance between the tips of two vectors.'],
    ['Inner product (IP)', 'Another name for the dot product, used by FAISS and vector databases.'],
    ['Threshold', 'A cut-off score above which two items count as a match or duplicate.'],
    ['Recap', 'Three ways to measure closeness (P3.07).'],
  ],
  learn: ['Compute dot, cosine and Euclidean measures and explain how length affects each', 'Show that normalised vectors give the same ranking under all three', 'Pick a duplicate threshold from labelled pairs and estimate the memory and compute of scoring'],
  legend: [[DATA, 'vector'], [GOOD, 'match'], [BAD, 'difference'], [SIGNAL, 'score']],
  steps: [
    {
      lv: 'f', t: 'Recap: three ways to measure closeness', b: ['From P3.07: the <b>dot product</b> multiplies matching numbers and adds them; <b>cosine</b> is the dot product after making both vectors length 1; <b>Euclidean</b> distance is the straight line between their tips.', 'Higher dot or cosine means more similar; lower Euclidean distance means more similar.'],
      n: 'Same two vectors, three numbers.',
      s: mg(row('m', ['dot product\nΣ aᵢbᵢ', 'cosine\nangle only', 'Euclidean\ntip-to-tip'], { x: 0, y: 0, dx: 3.0, c: 'amber', w: 2.6, d: 1.8, top: 1, fs: 10.5 }), {}),
    },
    {
      lv: 'f', t: 'Cosine ignores length', b: ['a = [3, 4] and b = [6, 8] point the same way; b is just twice as long. Cosine says 1.00 (identical direction), Euclidean says 5.0 apart, dot says 50.', 'Since length usually reflects text length rather than meaning, cosine is the usual choice for text.'],
      n: 'Same direction, different lengths.',
      clear: true,
      s: {
        a: Tl('a = [3, 4]', 0, 0, { top: 1, c: 'blue', w: 2.4, d: 1.4, fs: 10.5 }), b: Tl('b = [6, 8]', 0, 2.6, { top: 1, c: 'blue', w: 2.4, d: 1.4, fs: 10.5 }),
        c: Tl('cosine 1.00', 5.0, -0.4, { top: 1, c: 'green', w: 2.4, d: 1.4, fs: 10.5 }), e: Tl('Euclidean 5.0', 5.0, 1.6, { top: 1, c: 'coral', w: 2.4, d: 1.4, fs: 10.5 }), d: Tl('dot 50', 5.0, 3.6, { top: 1, c: 'amber', w: 2.4, d: 1.4, fs: 10.5 }),
      },
    },
    {
      lv: 'i', t: 'Normalised: one ranking for all three', b: ['For unit vectors, ‖a − b‖² = 2 − 2·cos(a, b). Distance goes down exactly when cosine goes up, and the dot product <b>is</b> the cosine.', 'So normalise once (P6.02) and use the fastest operation, the dot product, everywhere.'],
      n: 'Three measures, one order of results.',
      clear: true,
      s: mg(row('r', ['1. Banarasi\nsilk, bridal', '2. Kanjivaram\nsilk, wedding', '3. pattu,\narakku'], { x: 0, y: 0, dx: 0, dy: 2.0, c: 'green', w: 2.8, d: 1.5, top: 1, fs: 10 }), {
        f: Tl('‖a − b‖² = 2 − 2 cos', 5.6, 2.0, { top: 1, c: 'amber', w: 3.4, d: 1.6, fs: 11 }),
      }),
    },
    {
      lv: 'i', t: 'Use the measure your tools expect', b: ['The model card says which similarity it was trained for. The index must match: FAISS <code>IndexFlatIP</code> (inner product) vs <code>IndexFlatL2</code>; Chroma <code>hnsw:space</code> = cosine, ip or l2; pgvector operators <code>&lt;=&gt;</code> (cosine distance), <code>&lt;#&gt;</code> (negative inner product), <code>&lt;-&gt;</code> (L2).', 'A mismatch, such as inner product on unnormalised vectors, quietly favours long listings.'],
      n: 'Model, vectors and index must agree.',
      clear: true,
      s: mg(row('t', ['model card:\ncosine', 'vectors:\nnormalised', 'index:\ninner product'], { x: 0, y: 0, dx: 3.2, c: 'green', w: 2.8, d: 1.8, top: 1, fs: 10.5 }), {
        bad: Tl('IP on raw vectors:\nlong listings win', 3.2, 3.2, { top: 1, c: 'coral', w: 3.2, d: 1.6, fs: 10 }),
      }),
      l: { a: L('t0', 't1', { flow: 1 }), b: L('t1', 't2', { flow: 1 }) },
    },
    {
      lv: 'a', t: 'Choosing a duplicate threshold', b: ['Label pairs as duplicate or different and try thresholds. Too low (0.80) flags different sarees as duplicates; too high misses reworded copies. Pick the value that meets the business need, for example "no false alarms on the test set".', 'Re-check the threshold whenever the model changes: scores from a new model are on a different scale.'],
      n: 'Duplicates caught and false alarms at three thresholds.',
      clear: true,
      s: mg(row('h', ['0.80: 3/3 caught\n1 false alarm', '0.90: 3/3 caught\n0 false alarms', '0.95: 3/3 caught\n0 false alarms'], { x: 0, y: 0, dx: 3.4, c: 'green', w: 3.0, d: 1.8, top: 1, fs: 10 }), { h0: { c: 'coral' } }),
    },
    {
      lv: 'a', t: 'Scoring at scale', b: ['Scoring one query against n vectors is a matrix–vector product: n × d multiplications. 10M listings × 384 dims ≈ 3.8 billion operations and 15 GB in float32.', 'Storing float16 halves memory with almost no change in ranking; int8 quarters it with small losses. Approximate indexes avoid scoring every vector (P6.06–P6.07).'],
      n: 'Bars: memory for 10M × 384 vectors (GB).',
      clear: true,
      s: mg(bars('g', [15.4, 7.7, 3.8].map((v) => v / 4), { x: 0, y: 0, dx: 2.2, c: 'amber', w: 1.0, d: 1.0, labels: ['float32 15.4', 'float16 7.7', 'int8 3.8'] }), { g1: { c: 'green' }, g2: { c: 'green' } }),
    },
  ],
  math: {
    blocks: [
      { h: 'Dot product', f: 'a · b = Σᵢ aᵢ bᵢ' },
      { h: 'Cosine similarity', f: 'cos(a, b) = a · b / (‖a‖ ‖b‖)' },
      { h: 'Euclidean distance (unit vectors)', f: '‖a − b‖² = ‖a‖² + ‖b‖² − 2 a·b = 2 − 2 cos(a, b)' },
    ],
    example: {
      intro: 'a = [3, 4], c = [4, 3].',
      steps: ['a · c = 12 + 12 = 24; ‖a‖ = ‖c‖ = 5', 'cos = 24 / 25 = <b>0.96</b>', '‖a − c‖ = √(1 + 1) = <b>1.41</b>; with unit vectors [0.6, 0.8] and [0.8, 0.6]: 2 − 2 × 0.96 = 0.08 = 0.283², consistent.'],
    },
  },
  code: {
    scratch: { why: 'Dot, cosine and Euclidean by hand for vectors with the same and different directions.', src: `import math

a = [3.0, 4.0]          # a short listing
b = [6.0, 8.0]          # the same direction, twice as long
c = [4.0, 3.0]

dot = lambda u, v: sum(x * y for x, y in zip(u, v))
norm = lambda u: math.sqrt(dot(u, u))
cos = lambda u, v: dot(u, v) / (norm(u) * norm(v))
euc = lambda u, v: math.sqrt(sum((x - y) ** 2 for x, y in zip(u, v)))

for name, v in [("b", b), ("c", c)]:
    print(f"a vs {name}: dot {dot(a, v):.0f}  cosine {cos(a, v):.2f}  euclidean {euc(a, v):.2f}")
print("cosine says a and b point the same way; euclidean says b is far: length matters to it")` },
    library: { why: 'With unit vectors from the stand-in model: dot and Euclidean give the same ranking, the identity holds, and a sweep over labelled pairs picks a duplicate threshold.', src: `${EMB}
V = embed(CATALOG)                     # already unit length
q = embed_one("wedding silk saree")
dot = V @ q
euc = np.linalg.norm(V - q, axis=1)
print("same ranking by dot and by euclidean:", list(np.argsort(-dot)[:5]) == list(np.argsort(euc)[:5]))
print("check |a-b|^2 = 2 - 2cos:", np.allclose(euc ** 2, 2 - 2 * dot))

# choose a duplicate threshold on labelled pairs
pairs = [("Banarasi silk saree, red, bridal", "Banarasi silk saree red bridal", 1),
         ("Kanjivaram silk saree for wedding, maroon with gold", "Kanjivaram silk saree, wedding, maroon gold", 1),
         ("Handloom cotton saree, office wear, green", "handloom cotton saree green office", 1),
         ("Banarasi silk saree, red, bridal", "Kanjivaram silk saree for wedding, maroon with gold", 0),
         ("Chettinad cotton saree, daily wear, blue checks", "Handloom cotton saree, office wear, green", 0),
         ("Cotton kurti for women, casual, navy", "Kids cotton kurta, Diwali, red", 0)]
s = np.array([embed_one(a) @ embed_one(b) for a, b, _ in pairs]); y = np.array([p[2] for p in pairs])
for t in [0.80, 0.90, 0.95]:
    pred = s >= t
    tp = int((pred & (y == 1)).sum()); fp = int((pred & (y == 0)).sum())
    print(f"threshold {t:.2f}: catches {tp}/3 duplicates, {fp} false alarms")` },
    prod: { colab: true, why: 'Real embeddings stored as float32 and float16: memory halves, scores barely change, ranking stays the same; plus a memory estimate for 10M listings (outputs shown here are from the offline stand-in).', src: `${EMB}
${ST}
import numpy as np, time

E = np.asarray(encode(CATALOG * 50), dtype=np.float32)       # 700 vectors
q = E[0]
t = time.perf_counter(); s32 = E @ q; t32 = time.perf_counter() - t
E16 = E.astype(np.float16)
s16 = (E16 @ q.astype(np.float16)).astype(np.float32)
print(f"float32 {E.nbytes / 1024:.0f} KB, float16 {E16.nbytes / 1024:.0f} KB")
print(f"largest score change from float16: {float(np.abs(s32 - s16).max()):.4f}")
print("same top 5:", list(np.argsort(-s32)[:5]) == list(np.argsort(-s16)[:5]))
n, d = 10_000_000, E.shape[1]
print(f"10M vectors x {d} dims: {n * d * 4 / 1e9:.1f} GB float32, {n * d * 2 / 1e9:.1f} GB float16, {n * d / 1e9:.1f} GB int8")` },
  },
  industry: {
    when: ['Configuring a vector index or database.', 'Setting thresholds for duplicates, matches or "no good result".'],
    baseline: 'Normalise vectors, use inner product (equal to cosine), choose thresholds on labelled pairs, and store float16 or quantised vectors once memory matters.',
    tools: ['NumPy matrix products', 'FAISS metric types', 'Chroma hnsw:space, pgvector operators'],
    tradeoffs: ['Lower precision (float16, int8) saves memory and time but can change close rankings slightly.', 'A single threshold is simple; per-category thresholds fit better but need more labels.'],
    failures: ['Inner product on unnormalised vectors.', 'Reusing a threshold after switching models.', 'Comparing cosine similarity from one model with distance from another.'],
    shopsense: 'ShopSense flags a new listing as a likely duplicate when its cosine similarity to an existing listing from the same seller is at least 0.93, a threshold chosen on 2,000 labelled pairs and re-checked at every model change.',
    interview: [
      ['When are cosine similarity and Euclidean distance equivalent?', 'When vectors are normalised: ‖a − b‖² = 2 − 2 cos, so they produce the same ranking.'],
      ['How do you choose a similarity threshold?', 'From labelled pairs, by measuring precision and recall at candidate thresholds and picking the one that meets the product requirement.'],
    ],
  },
  quiz: [
    { q: 'a = [1, 0], b = [5, 0]. Cosine similarity?', opts: ['0', '0.2', '1', '5'], a: 2, why: 'Same direction.' },
    { q: 'For unit vectors, the dot product equals…', opts: ['Euclidean distance', 'Cosine similarity', '1 always', 'The dimension'], a: 1, why: 'Lengths are 1.' },
    { q: 'Inner product on unnormalised vectors tends to favour…', opts: ['Short listings', 'Long vectors', 'Random items', 'Newest items'], a: 1, why: 'Length inflates the score.' },
    { q: 'After switching models, the duplicate threshold should be…', opts: ['Kept', 'Re-chosen on labelled pairs', 'Doubled', 'Set to 0.5'], a: 1, why: 'New score scale.' },
    { q: 'Memory of 1M × 384 vectors in float16?', opts: ['0.77 GB', '1.5 GB', '3 GB', '77 MB'], a: 0, why: '1M × 384 × 2 bytes.' },
  ],
  exercise: {
    task: ['Write <code>cosine(a, b)</code> for two 1-D NumPy arrays, returning a Python float.'],
    starter: `import numpy as np


def cosine(a, b):
    pass


print(round(cosine(np.array([3.0, 4.0]), np.array([6.0, 8.0])), 3), round(cosine(np.array([1.0, 0.0]), np.array([0.0, 1.0])), 3))`,
    check: `import numpy as np
assert abs(cosine(np.array([3.0, 4.0]), np.array([6.0, 8.0])) - 1) < 1e-9
assert abs(cosine(np.array([1.0, 0.0]), np.array([0.0, 1.0]))) < 1e-9
assert abs(cosine(np.array([3.0, 4.0]), np.array([4.0, 3.0])) - 0.96) < 1e-9
assert isinstance(cosine(np.array([1.0]), np.array([2.0])), float)`,
    solution: `import numpy as np


def cosine(a, b):
    return float(a @ b / (np.linalg.norm(a) * np.linalg.norm(b)))


print(round(cosine(np.array([3.0, 4.0]), np.array([6.0, 8.0])), 3), round(cosine(np.array([1.0, 0.0]), np.array([0.0, 1.0])), 3))`,
    hint: 'Divide the dot product by the product of the two lengths; wrap in float().',
  },
};

export default [l01, l02, l03, l04];
