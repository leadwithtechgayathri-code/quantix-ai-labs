import { B, Tl, T, S, P, Bub, L, Cy } from '../kit.js';

const CAST = [
  { id: 'priya', name: 'Priya', role: 'Shopper, a teacher in Coimbatore', color: '#7c5cd6', quote: 'I typed exactly what I wanted, a maroon silk saree for a wedding, and the app said "no results". The shop is full of them!' },
  { id: 'jones', name: 'Jones', role: 'Category manager, sarees', color: '#c77d0a', quote: 'Six percent of searches end with zero results, and the first page is often the same saree forty times. Both lose us sales.' },
  { id: 'arun', name: 'Arun', role: 'Weaver and seller in Kanchipuram', color: '#0f9488', quote: 'I write my listings the way we speak: pattu, arakku colour. Why should a shopper have to know my words?' },
  { id: 'david', name: 'David', role: 'Search engineer', color: '#1d2bd8', quote: 'Meaning-based search is easy to demo. Making it fast on six million listings, with price filters and codes, is the real work.' },
];

const PRIYA = { c: 'violet', sk: 2, s: 1.5, t: 'Priya', long: 1, pick: 'priya' };
const JONES = { c: 'amber', sk: 1, s: 1.5, t: 'Jones', pick: 'jones' };
const DAVID = { c: 'blue', sk: 2, s: 1.45, t: 'David', pick: 'david' };
const ARUN = { c: 'teal', sk: 1, s: 1.5, t: 'Arun', pick: 'arun' };

// ---------- places ----------
const home = (o = {}) => ({
  floor: S(3.6, 1.9, 8.0, 4.0, { c: 'slate' }),
  wall: { k: 'slab', x: 3.6, y: -0.25, w: 8.0, d: 0.16, h: 2.0, c: 'violet' },
  clock: T(o.clock || '8:40 pm', 1.6, -0.25, { z: 2.45, fs: 13, b: 1, c: 'violet', on: 1 }),
  sofa: B('', 4.4, 0.6, { c: 'violet', w: 3.2, d: 1.0, h: 0.5 }),
  tbl: B('', 2.0, 2.4, { c: 'amber', w: 1.2, d: 1.0, h: 0.45 }),
  priya: P(4.4, 2.0, { ...PRIYA, mood: o.priya || 'worried', hold: 'phone', pose: o.pose || '' }),
  ...(o.note ? { note: T(o.note, 4.4, 3.7, { z: 0.2, fs: 12.5, b: 1, c: o.noteC || 'violet', on: 1 }) } : {}),
});

const office = (o = {}) => ({
  floor: S(3.8, 1.9, 8.8, 4.0, { c: 'slate' }),
  wall: { k: 'slab', x: 3.8, y: -0.25, w: 8.8, d: 0.16, h: 2.0, c: 'amber' },
  scr: B('', 2.4, -0.12, { z: 0.6, c: 'ink', w: 2.8, d: 0.08, h: 1.15, deco: 'dash', trend: o.trend || 'down', noshadow: 1 }),
  scl: T(o.scl || 'Search dashboard', 2.4, 0.15, { z: 2.6, fs: 12, b: 1, c: o.sclC || 'amber', on: 1 }),
  desk: B('', 2.6, 2.3, { c: 'amber', w: 2.4, d: 1.0, h: 0.55 }),
  lap: B('', 2.6, 2.1, { z: 0.55, c: 'ink', w: 0.7, d: 0.06, h: 0.45, deco: 'screen', noshadow: 1 }),
  jones: P(2.6, 3.4, { ...JONES, mood: o.jones || 'neutral', pose: o.jonesPose || '' }),
  david: P(6.6, 2.6, { ...DAVID, mood: o.david || 'neutral', pose: o.davidPose || '' }),
});

const loom = (o = {}) => ({
  floor: S(3.6, 1.9, 8.0, 4.0, { c: 'slate' }),
  wall: { k: 'slab', x: 3.6, y: -0.25, w: 8.0, d: 0.16, h: 2.0, c: 'teal' },
  sign: T('Arun Silks, Kanchipuram', 3.6, -0.25, { z: 2.45, fs: 13, b: 1, c: 'teal', on: 1 }),
  loomA: B('', 2.2, 1.0, { c: 'amber', w: 2.2, d: 1.2, h: 0.9 }),
  rack: B('', 6.2, 0.6, { c: 'coral', w: 2.0, d: 0.8, h: 1.2 }),
  arun: P(4.4, 2.4, { ...ARUN, mood: o.arun || 'neutral', hold: o.hold || '' }),
  ...(o.note ? { note: T(o.note, 4.4, 3.9, { z: 0.2, fs: 12.5, b: 1, c: o.noteC || 'teal', on: 1 }) } : {}),
});

// ---------- the word gap (data trail) ----------
const gap = () => ({
  q: Tl('Priya types:\n"wedding silk\nsaree, maroon"', 0, 1.6, { top: 1, c: 'violet', w: 3.2, d: 2.2, fs: 10.5 }),
  l1: Tl('Arun writes:\n"Kanchipuram pattu,\narakku colour"', 6.0, 0, { top: 1, c: 'teal', w: 3.4, d: 2.0, fs: 10.5 }),
  l2: Tl('40 copies of one\nlisting, reworded', 6.0, 3.4, { top: 1, c: 'coral', w: 3.4, d: 1.8, fs: 10.5 }),
});

// ---------- the search pipeline (AI in action) ----------
const search = (after) => after ? {
  q: Tl('Priya’s\nsearch', 0, 1.6, { top: 1, c: 'violet', w: 2.4, d: 1.8, fs: 11 }),
  em: B('embed\nquery', 3.4, 1.6, { c: 'violet', w: 1.8, d: 1.4, h: 0.6, fs: 10 }),
  vi: Cy('vector\nindex', 6.6, 0, { c: 'blue', r: 0.7, h: 0.9, fs: 10 }),
  kw: Cy('keyword\nindex', 6.6, 3.4, { c: 'slate', r: 0.7, h: 0.9, fs: 10 }),
  rr: B('fuse +\nrerank', 9.8, 1.6, { c: 'teal', w: 2.0, d: 1.6, h: 0.8, fs: 10 }),
  res: Tl('results by\nmeaning', 13.0, 1.6, { top: 1, c: 'green', w: 2.4, d: 1.8, fs: 11 }),
} : {
  q: Tl('Priya’s\nsearch', 0, 1.6, { top: 1, c: 'violet', w: 2.4, d: 1.8, fs: 11 }),
  kw: Cy('keyword\nindex', 4.6, 1.6, { c: 'slate', r: 0.7, h: 0.9, fs: 10 }),
  res: Tl('0 results', 8.4, 1.6, { top: 1, c: 'coral', w: 2.4, d: 1.6, fs: 11 }),
};
const searchL = (after) => after ? {
  a: L('q', 'em', { flow: 1 }), b: L('em', 'vi', { flow: 1, c: 'green' }), c: L('q', 'kw', { flow: 1 }), d: L('vi', 'rr', { flow: 1 }), e: L('kw', 'rr', { flow: 1 }), g: L('rr', 'res', { flow: 1, c: 'green' }),
} : { a: L('q', 'kw', { flow: 1 }), b: L('kw', 'res', { flow: 1, c: 'coral' }) };

// ---------- phone screens ----------
const BEFORE = [
  ['Search', 'wedding silk, maroon', '#7c5cd6', 'good'],
  ['Results', 'No results found', '#e8492b', 'bad'],
];
const DUPES = [
  ['Search', 'silk saree', '#7c5cd6', 'good'],
  ['1', 'Silk saree, red', '#e8492b', 'bad'],
  ['2', 'Silk saree red, new', '#e8492b', 'bad'],
];
const AFTER = [
  ['1', 'Pattu, arakku', '#2f8f3a', 'good'],
  ['2', 'Kanjivaram, maroon', '#2f8f3a', 'good'],
  ['3', 'Banarasi, bridal', '#2f8f3a', 'good'],
];

export default {
  id: 'p6-story', phase: 6, phaseName: 'Embeddings and vector databases', time: '6 minutes',
  title: 'Story: Wedding silk, zero results',
  sub: 'Priya searches for exactly what she wants and finds nothing, although the shop has dozens of matching sarees. Meanwhile one seller’s saree fills the first page forty times. This story asks how search can understand meaning, stay exact about prices and codes, and stay fast on millions of listings.',
  shows: ['Why keyword search misses sarees described in different words', 'How embeddings, vector indexes, hybrid search and reranking find them', 'What breaks at scale: speed, filters, duplicates and model changes'],
  toggle: ['Keyword search', 'Meaning-based hybrid search'],
  device: { brand: 'ShopSense', icon: '⌕' },
  cast: CAST,
  takeaways: [
    ['Words differ, meaning does not', 'Shoppers and sellers describe the same saree differently. Embeddings place both descriptions close together, so search can match meaning.'],
    ['Fast, filtered and exact where needed', 'Vector indexes make meaning search fast on millions of listings; metadata filters handle prices and stock; keyword search keeps codes exact; a reranker orders the first page.'],
    ['Measure everything', 'Labelled queries (recall, MRR, nDCG) and A/B tests decide every change. Phase 7 reuses all of this to search documents for RAG.'],
  ],
  endCard: {
    h: 'Questions this phase answers',
    sub: 'Keep these in mind. Each one is answered in a lesson.',
    items: [
      ['How can numbers capture what a saree is like?', 'p6-01', 'P6.01–P6.02'],
      ['How do we measure "similar", and spot duplicates?', 'p6-03', 'P6.03–P6.04'],
      ['How is search fast on six million listings?', 'p6-05', 'P6.05–P6.07'],
      ['Where do the vectors live?', 'p6-08', 'P6.08'],
      ['How do we keep "under ₹3,000" and "SS-4471" exact?', 'p6-09', 'P6.09–P6.10'],
      ['How is the first page put in the best order?', 'p6-11', 'P6.11'],
      ['How do we know search got better?', 'p6-12', 'P6.12'],
    ],
  },
  beats: [
    {
      name: 'Beat 1 of 6 · Context', title: 'The saree she wants is right there',
      body: ['Priya needs a maroon silk saree for her cousin’s wedding next month. She opens ShopSense and types "wedding silk saree, maroon".', 'ShopSense sells dozens of exactly that, from weavers like Arun in Kanchipuram.'],
      note: 'The story starts with a shopper who knows what she wants.',
      think: { q: 'What has to happen for her search to find Arun’s sarees?', a: 'Search must connect her words (wedding, silk, maroon) with Arun’s words (Kanchipuram, pattu, arakku): different words, the same meaning. Matching letters cannot do that.' },
      frames: [
        { at: 0, mode: 'world', cut: true, s: home({ priya: 'happy' }), cap: 'Priya, shopping for a wedding saree.' },
        { at: 2600, s: { bb: Bub('Wedding silk saree,\nmaroon…', 4.4, 2.0, { z: 3.4, c: 'violet' }) }, cap: 'She types what she wants.' },
        { at: 5200, mode: 'world', cut: true, s: loom({ arun: 'happy', note: 'Kanchipuram pattu, arakku colour' }), cap: 'Arun lists his sarees in his own words.' },
      ],
    },
    {
      name: 'Beat 2 of 6 · Pain', title: 'No results, then forty copies',
      body: ['Keyword search looks for her exact words and finds "No results". When she shortens it to "silk saree", the first page shows one seller’s saree forty times with slightly different titles.', 'Jones sees it on the dashboard: 6% of searches end with zero results, and duplicate listings crowd the first page.'],
      note: 'Two failures, one cause: search compares letters, not meaning.',
      frames: [
        { at: 0, mode: 'phone', device: { q: 'Search', rows: BEFORE, meta: 'Keyword search' }, cap: 'Zero results for a saree the shop has in stock.' },
        { at: 2800, mode: 'phone', device: { q: 'Search', rows: DUPES, meta: 'The same saree, again and again' }, cap: 'A shorter search: one listing, copied forty times.' },
        { at: 5600, mode: 'world', cut: true, s: office({ jones: 'frustrated', scl: '6% of searches: zero results', sclC: 'coral' }), cap: 'Jones counts the lost searches.' },
      ],
    },
    {
      name: 'Beat 3 of 6 · Data trail', title: 'Same saree, different words',
      body: ['David lines up Priya’s words against Arun’s listing: they share only "saree". The forty copies share most words but are worded just differently enough to look new.', 'What connects them is meaning. An embedding model can turn each text into a point, so that Priya’s request lands next to Arun’s pattu saree, and the forty copies land on top of each other.'],
      note: 'Meaning, not spelling, is what search needs to compare.',
      lens: { s: { n0: T('meaning as vectors (P6.01) · duplicates (P6.04)', 2.0, 7.6, { z: 0, fs: 12, c: 'violet', b: 1 }) } },
      think: { q: 'Could a list of synonyms (pattu = silk) fix this instead?', a: 'Partly, and ShopSense still uses one for common words. But shoppers and sellers write thousands of variations, in English, Tamil and Tanglish. Embeddings learn these relationships from text, and a synonym list cannot keep up.' },
      frames: [
        { at: 0, mode: 'world', cut: true, s: gap(), cap: 'Priya’s words and Arun’s words.' },
        { at: 2400, s: { l1: { hl: 1 } }, cap: 'Only one shared word: "saree".' },
        { at: 4400, s: { l1: { hl: 0 }, l2: { hl: 1 } }, cap: 'Forty copies, each worded slightly differently.' },
        { at: 6600, lensOn: true, s: { l2: { hl: 0 } }, cap: 'Data lens: compare meaning as vectors.' },
      ],
    },
    {
      name: 'Beat 4 of 6 · AI in action', title: 'Search by meaning, exact where needed',
      body: ['The new search embeds Priya’s query and looks up the nearest listings in a vector index of all six million listings, in milliseconds. A keyword index still runs in parallel, so codes like "SS-4471" stay exact. The two lists are fused, and a reranker reads each top candidate with her words to order the first page.', 'Use the toggle to compare.'],
      note: 'Same catalogue, same query: the difference is how search compares them.',
      toggle: true,
      before: { s: search(false), l: searchL(false), device: { q: 'Search', rows: BEFORE, meta: 'Keyword search' }, cap: 'Before: exact words only, zero results.' },
      afterCap: 'After: listings found by meaning, with codes and prices still exact.',
      think: { q: 'Priya adds "under ₹3,000". Can the embedding handle that?', a: 'No: embeddings do not understand price limits. Price, stock and category are stored as metadata and applied as filters before or during the vector search (P6.09).' },
      frames: [
        { at: 0, mode: 'split', cut: true, s: search(true), l: { a: L('q', 'em', { flow: 1 }) }, device: { q: 'Search', rows: 'loading', meta: 'Searching…' }, cap: 'The query is turned into a vector.' },
        { at: 1800, l: { b: L('em', 'vi', { flow: 1, c: 'green' }) }, s: { vi: { hl: 1 } }, cap: 'The vector index finds the nearest listings by meaning.' },
        { at: 3400, l: { c: L('q', 'kw', { flow: 1 }) }, s: { vi: { hl: 0 }, kw: { hl: 1 } }, cap: 'Keyword search runs too, for exact words and codes.' },
        { at: 5000, l: { d: L('vi', 'rr', { flow: 1 }), e: L('kw', 'rr', { flow: 1 }) }, s: { kw: { hl: 0 }, rr: { hl: 1 } }, cap: 'Both lists are fused, then reranked.' },
        { at: 6600, l: { g: L('rr', 'res', { flow: 1, c: 'green' }) }, s: { rr: { hl: 0 }, res: { hl: 1 } }, cap: 'The first page, ordered by relevance.' },
        { at: 8400, device: { q: 'Search', rows: AFTER, meta: '48 results', toast: ['Arun’s saree, first', 'good'] }, cap: 'Priya sees Arun’s pattu saree first.' },
      ],
    },
    {
      name: 'Beat 5 of 6 · Outcome', title: 'Found, and found once',
      body: ['Priya orders Arun’s arakku pattu saree. Zero-result searches fall from 6% to under 2%. New listings are checked against the seller’s existing ones at upload: near-identical vectors are flagged as duplicates before they reach the first page.', 'The project’s targets: recall@10 above 0.95, search under 50 ms at p95, and a memory budget for six million listings. Figures in this story are illustrative.'],
      note: 'Every story ends on a business result and a measurable target.',
      frames: [
        { at: 0, mode: 'world', cut: true, s: home({ priya: 'happy', clock: '8:44 pm', note: 'Kanchipuram pattu, arakku: ordered!', noteC: 'green' }), cap: 'Priya finds and orders her saree.' },
        { at: 2800, mode: 'world', cut: true, s: loom({ arun: 'happy', note: 'Orders up, in my own words', noteC: 'green' }), cap: 'Arun’s listings are found in his own words.' },
        { at: 5600, mode: 'world', cut: true, s: office({ jones: 'happy', david: 'happy', scl: 'Zero results: 6% → 1.8%', sclC: 'green', trend: 'up' }), cap: 'Fewer dead ends, no wall of duplicates.' },
      ],
    },
    {
      name: 'Beat 6 of 6 · What can go wrong', title: 'Sale traffic, filters and a new model',
      body: ['For the Pongal sale the catalogue doubles and searches jump tenfold: exact search would take seconds. A shopper filters "under ₹3,000, in stock" and gets an empty page, because the filter was applied after the search. And a better embedding model arrives, but its vectors cannot be mixed with the old ones.', 'These become the project’s stress lab, its sandbox and the rest of this phase.'],
      note: 'Search is a system: models, indexes, filters and measurement.',
      warn: true,
      think: { q: 'How do you switch to a new embedding model without breaking search?', a: 'Re-embed every listing into a new collection, evaluate it on the labelled queries, then switch search to it in one step and keep the old one until the new one is proven (P6.08, P6.12).' },
      frames: [
        { at: 0, mode: 'world', cut: true, s: office({ david: 'worried', jones: 'thinking', scl: 'Pongal sale: 10× searches', sclC: 'coral' }), cap: 'Sale night: ten times the searches, twice the listings.' },
        { at: 2800, s: { db: Bub('Under ₹3,000 shows\nan empty page!', 6.6, 2.6, { z: 3.35, c: 'blue' }) }, cap: 'A filter applied too late empties the page.' },
        { at: 5600, mode: 'world', cut: true, s: home({ priya: 'thinking', clock: '9:10 pm', note: 'Why are the results different today?', noteC: 'violet' }), cap: 'A model change must be tested before shoppers notice.' },
      ],
    },
  ],
};
