import { B, Tl, O, T, S, P, Bub, L } from '../kit.js';

const CAST = [
  { id: 'priya', name: 'Priya', role: 'Shopper, a teacher in Coimbatore', color: '#7c5cd6', quote: 'I typed exactly what I wanted, in the words I use every day. The app showed me bedsheets.' },
  { id: 'jones', name: 'Jones', role: 'Category manager', color: '#1d2bd8', quote: 'We get 40,000 reviews a month. Somewhere in there customers are telling us what is wrong, and nobody has time to read them.' },
  { id: 'rohit', name: 'Rohit', role: 'Seller, textile shop in Coimbatore', color: '#c77d0a', quote: 'My listing says "silk saree". Half my customers search for "pattu". They never find me.' },
  { id: 'meena', name: 'Meena', role: 'Catalogue reviewer', color: '#0f9488', quote: 'When a seller’s reviews turn bad, I hear about it weeks later, from a complaint escalated by phone.' },
];

const PRIYA = { c: 'violet', sk: 1, s: 1.5, t: 'Priya', long: 1, pick: 'priya' };
const JONES = { c: 'blue', sk: 1, s: 1.45, t: 'Jones', pick: 'jones' };
const MEENA = { c: 'teal', sk: 1, s: 1.5, t: 'Meena', long: 1, pick: 'meena' };

// ---------- places ----------
const home = (o = {}) => ({
  floor: S(3.4, 1.9, 7.6, 4.0, { c: 'slate' }),
  wall: { k: 'slab', x: 3.4, y: -0.25, w: 7.6, d: 0.16, h: 2.0, c: 'violet' },
  frame: B('', 1.6, -0.12, { z: 0.9, c: 'amber', w: 1.4, d: 0.06, h: 0.9, noshadow: 1 }),
  sofa: B('', 4.4, 1.2, { c: 'coral', w: 3.0, d: 1.1, h: 0.55 }),
  priya: P(3.2, 2.6, { ...PRIYA, mood: o.priya || 'happy', hold: 'phone', pose: o.pose || '' }),
});

const office = (o = {}) => ({
  floor: S(3.8, 1.9, 8.8, 4.0, { c: 'slate' }),
  wall: { k: 'slab', x: 3.8, y: -0.25, w: 8.8, d: 0.16, h: 2.0, c: 'teal' },
  scr: B('', 2.4, -0.12, { z: 0.6, c: 'ink', w: 2.8, d: 0.08, h: 1.15, deco: 'dash', trend: o.trend || 'down', noshadow: 1 }),
  scl: T(o.scl || 'Reviews this month: 40,000', 2.4, 0.15, { z: 2.6, fs: 12, b: 1, c: o.sclC || 'teal', on: 1 }),
  desk: B('', 2.6, 2.3, { c: 'amber', w: 2.4, d: 1.0, h: 0.55 }),
  lap: B('', 2.6, 2.1, { z: 0.55, c: 'ink', w: 0.7, d: 0.06, h: 0.45, deco: 'screen', noshadow: 1 }),
  meena: P(2.6, 3.4, { ...MEENA, mood: o.meena || 'neutral', pose: o.meenaPose || '' }),
  jones: P(6.6, 2.6, { ...JONES, mood: o.jones || 'neutral', pose: o.jonesPose || '' }),
  ...(o.pile ? Object.fromEntries(Array.from({ length: o.pile }, (_, i) => ['pp' + i, Tl('', 4.2 + (i % 3) * 0.55, 1.2 + Math.floor(i / 3) * 0.45, { z: 0.55 + Math.floor(i / 3) * 0.02, c: i % 2 ? 'blue' : 'violet', w: 0.45, d: 0.35, noshadow: 1 })])) : {}),
});

// ---------- words vs meaning (data trail) ----------
const trail = () => ({
  q: Tl('"pink pattu\nsaree"', 0, 0, { top: 1, c: 'violet', w: 2.6, d: 1.8, fs: 11 }),
  l1: Tl('Pink silk saree\nshares: pink, saree', 5.0, -1.4, { top: 1, c: 'blue', w: 3.6, d: 1.8, fs: 11 }),
  l2: Tl('Pink bedsheet\nshares: pink', 5.0, 1.6, { top: 1, c: 'blue', w: 3.6, d: 1.8, fs: 11 }),
  rv: Tl('"colour semma,\nbut blouse piece\nmissing"', 0, 4.2, { top: 1, c: 'amber', w: 3.4, d: 2.4, fs: 11 }),
});
const trailL = () => ({ a: L('q', 'l1', { c: 'muted' }), b: L('q', 'l2', { c: 'muted' }) });

// ---------- the model (AI in action) ----------
const model = (after) => after ? {
  q: Tl('"pink pattu\nsaree"', 0, 1.2, { top: 1, c: 'violet', w: 2.6, d: 1.8, fs: 11 }),
  tk: B('tokens', 3.6, 1.2, { c: 'amber', w: 1.6, d: 1.4, h: 0.5, fs: 11 }),
  tf: B('transformer', 6.2, 1.2, { c: 'teal', w: 2.0, d: 1.8, h: 1.2, fs: 10 }),
  ev: Tl('meaning\nvector', 9.2, 1.2, { top: 1, c: 'green', w: 1.9, d: 1.6, fs: 11 }),
  r1: Tl('silk saree\n0.86', 12.2, -0.6, { top: 1, c: 'green', w: 2.4, d: 1.7, fs: 11 }),
  r2: Tl('bedsheet\n0.21', 12.2, 3.0, { top: 1, c: 'slate', w: 2.4, d: 1.7, fs: 11 }),
} : trail();
const modelL = (after) => after ? {
  a: L('q', 'tk', { flow: 1 }), b: L('tk', 'tf', { flow: 1 }), c: L('tf', 'ev', { flow: 1 }),
  d: L('ev', 'r1', { flow: 1, c: 'green' }), e: L('ev', 'r2', { c: 'muted' }),
} : trailL();

// ---------- phone screens ----------
const BEFORE = [
  ['Pink floral bedsheet', 'matched: pink', '#e8492b', 'bad'],
  ['Pink phone cover', 'matched: pink', '#e8492b', 'bad'],
  ['No sarees found for "pattu"', 'try different words', '#8a8fa3', 'bad'],
];
const AFTER = [
  ['Pink silk saree, zari border', 'Rohit Textiles · ₹2,799', '#2f8f3a', 'good'],
  ['Baby-pink Kanchipuram silk', '₹2,950 · 4.6 ★', '#2f8f3a', 'good'],
  ['Rose silk saree for weddings', '₹2,499', '#2f8f3a', 'good'],
];

export default {
  id: 'p3-story', phase: 3, phaseName: 'NLP and transformers', time: '6 minutes',
  title: 'Story: Priya’s search',
  sub: 'Priya types what she wants in her own words and the app does not understand her. This story asks how a machine could understand meaning, not just match words, and sets up everything in Phase 3.',
  shows: ['Why matching words is not the same as understanding them', 'How a transformer turns text into meaning it can compare', 'What breaks with mixed languages, sarcasm and scale'],
  toggle: ['Keyword search', 'Meaning-aware search'],
  device: { brand: 'ShopSense', icon: '⌕' },
  cast: CAST,
  takeaways: [
    ['Words are not meaning', '"Pattu" and "silk" share no letters but mean the same thing; "pink bedsheet" shares words with Priya’s query but is not what she wants.'],
    ['Context decides meaning', 'Attention lets each word take its meaning from the words around it, so "light pink" and "light cotton" are understood differently.'],
    ['Measure on real users’ language', 'Tanglish queries, sarcasm and new slang are where models fail first. Test on the words your customers actually use.'],
  ],
  endCard: {
    h: 'Questions this phase answers',
    sub: 'Keep these in mind. Each one is answered in a lesson.',
    items: [
      ['How did search work before neural networks?', 'p3-01', 'P3.01'],
      ['How does a model read text it has never seen?', 'p3-03', 'P3.03–P3.04'],
      ['How can "pattu" end up close to "silk"?', 'p3-05', 'P3.05–P3.06'],
      ['How do we know if search got better?', 'p3-07', 'P3.07'],
      ['How does each word take meaning from its neighbours?', 'p3-09', 'P3.09–P3.11'],
      ['How do we teach a model to read reviews?', 'p3-16', 'P3.16'],
      ['What about Tanglish and Hinglish?', 'p3-18', 'P3.18'],
    ],
  },
  beats: [
    {
      name: 'Beat 1 of 6 · Context', title: 'In her own words',
      body: ['Priya’s sister is getting married in Madurai. Priya wants a light pink silk saree, under ₹3,000, for the wedding.', 'She opens ShopSense and types the way she speaks: "pink pattu saree". (Pattu means silk in Tamil.)'],
      note: 'The story starts with a person saying exactly what she wants. Keep asking: what does the computer actually see?',
      think: { q: 'Priya wrote "pattu". The listing says "silk". How would a computer know they mean the same thing?', a: 'It cannot know from the letters: they share none. It has to learn from lots of text that both words appear in the same kinds of sentences, next to "saree", "zari" and "wedding". That is what embeddings capture (P3.05).' },
      frames: [
        { at: 0, mode: 'world', cut: true, s: home(), cap: 'Priya at home in Coimbatore, planning for her sister’s wedding.' },
        { at: 2400, s: { sp: Bub('A pink silk saree\nfor the wedding!', 3.2, 2.6, { z: 3.4, c: 'violet' }) }, cap: 'She knows exactly what she wants.' },
        { at: 5000, mode: 'phone', device: { q: 'pink pattu saree', rows: 'loading', meta: 'Searching…' }, cap: 'She types it in her own words.' },
      ],
    },
    {
      name: 'Beat 2 of 6 · Pain', title: 'Bedsheets and silence',
      body: ['Keyword search matches letters. It finds "pink" in a bedsheet and in a phone cover, and finds no listing containing "pattu". Priya gives up and buys elsewhere.', 'At the office, Jones has another text problem: 40,000 reviews a month that nobody can read, with complaints hidden inside.'],
      note: 'Two costs: a shopper who leaves, and complaints that never reach the team.',
      frames: [
        { at: 0, mode: 'phone', device: { q: 'pink pattu saree', rows: BEFORE, meta: 'Keyword search · 2 results' }, cap: 'Keyword search: a bedsheet, a phone cover, and no sarees.' },
        { at: 3000, mode: 'world', cut: true, s: home({ priya: 'frustrated' }), cap: 'Priya closes the app.' },
        { at: 5200, mode: 'world', cut: true, s: office({ jones: 'worried', pile: 12 }), cap: 'At ShopSense, reviews pile up faster than anyone can read them.' },
        { at: 7600, s: { jb: Bub('Customers are telling us\nwhat is wrong. Where?', 6.6, 2.6, { z: 3.35, c: 'blue' }) }, cap: 'Jones knows the answers are in the reviews somewhere.' },
      ],
    },
    {
      name: 'Beat 3 of 6 · Data trail', title: 'Words are not meaning',
      body: ['Counting shared words (P3.01) ranks the bedsheet almost as high as the silk saree, and misses "pattu" completely.', 'Reviews are harder still: "colour semma, but blouse piece missing" praises the colour (semma means great) and complains about a missing piece, in two languages, in one line.'],
      note: 'Meaning depends on synonyms, context and language mixing. Word counts see none of these.',
      lens: {
        s: {
          n0: T('to a computer: token IDs, e.g. [4021, 88, 917, …]', 5.4, 5.6, { z: 0, fs: 12, c: 'violet', b: 1 }),
        },
      },
      think: { q: 'In "colour semma, but blouse piece missing", is the review positive or negative?', a: 'Both: positive about colour, negative about a missing part. A single sentiment label loses that. The project scores each aspect (colour, fit, delivery, completeness) separately.' },
      frames: [
        { at: 0, mode: 'world', cut: true, s: trail(), l: trailL(), cap: 'Priya’s query compared with two listings by the words they share.' },
        { at: 2800, s: { l2: { c: 'coral' } }, cap: 'The bedsheet shares "pink" and nearly ties with the saree.' },
        { at: 5200, s: { rv: { hl: 1 } }, cap: 'A review with praise and a complaint, in Tamil and English.' },
        { at: 7400, lensOn: true, cap: 'Data lens: to the computer, all of this is a list of token numbers.' },
      ],
    },
    {
      name: 'Beat 4 of 6 · AI in action', title: 'Reading for meaning',
      body: ['A transformer reads the whole query at once. Attention lets "pattu" connect to "saree" and "wedding", and the model turns the query into a meaning vector.', 'Every listing has a meaning vector too. The closest ones are silk sarees, even though none of them says "pattu". Use the toggle to compare the results.'],
      note: 'Nobody gave the model a synonym list. It learned from text that "pattu" and "silk" are used alike.',
      toggle: true,
      before: { s: model(false), l: modelL(false), device: { q: 'pink pattu saree', rows: BEFORE, meta: 'Keyword search' }, cap: 'Before: shared words, wrong results.' },
      afterCap: 'After: meaning vectors bring silk sarees to the top.',
      think: { q: 'The model never saw a rule saying pattu = silk. Where did that knowledge come from?', a: 'From pretraining on huge amounts of text, then fine-tuning on ShopSense queries and clicks. Words used in the same places end up with nearby vectors, and attention adds context. P3.05–P3.09 show how.' },
      frames: [
        { at: 0, mode: 'split', cut: true, s: model(true), device: { q: 'pink pattu saree', rows: 'loading', meta: 'Understanding your search…' }, cap: 'Priya’s query enters the model.' },
        { at: 1800, l: { a: L('q', 'tk', { flow: 1 }) }, s: { tk: { hl: 1 } }, cap: 'The text becomes tokens.' },
        { at: 3400, l: { b: L('tk', 'tf', { flow: 1 }) }, s: { tk: { hl: 0 }, tf: { hl: 1 } }, cap: 'Attention connects "pattu" with "saree" and "wedding".' },
        { at: 5000, l: { c: L('tf', 'ev', { flow: 1 }) }, s: { tf: { hl: 0 }, ev: { hl: 1 } }, cap: 'The query becomes a meaning vector.' },
        { at: 6600, l: { d: L('ev', 'r1', { flow: 1, c: 'green' }), e: L('ev', 'r2', { c: 'muted' }) }, s: { ev: { hl: 0 }, r1: { hl: 1 } }, cap: 'Silk sarees are closest; the bedsheet is far away.' },
        { at: 8600, device: { q: 'pink pattu saree', rows: AFTER, meta: 'Results for silk sarees', toast: ['Showing silk sarees', 'good'] }, cap: 'Priya sees pink silk sarees, under ₹3,000.' },
      ],
    },
    {
      name: 'Beat 5 of 6 · Outcome', title: 'Found, and heard',
      body: ['Priya orders Rohit’s pink silk saree in two minutes. At the office, the review model groups 40,000 reviews by aspect: one seller’s "colour fades after wash" complaints jump, and Meena contacts him the same week.', 'The project’s targets: recall@10 of at least 0.85 on 400 real test queries, and aspect sentiment macro-F1 of at least 0.80. The figures in this story are illustrative.'],
      note: 'Every story ends on a business result and a measurable target.',
      frames: [
        { at: 0, mode: 'world', cut: true, s: home({ priya: 'excited', pose: 'wave' }), cap: 'Priya orders the saree for the wedding.' },
        { at: 2800, mode: 'world', cut: true, s: office({ jones: 'happy', meena: 'happy', pile: 2, scl: 'Top complaint: colour fades (1 seller)', sclC: 'green', trend: 'up' }), cap: 'Reviews become a weekly list of problems, by seller and aspect.' },
        { at: 5600, mode: 'phone', device: { q: 'pink pattu saree', rows: AFTER, meta: 'Meaning-aware search', toast: ['Priya ordered', 'good'] }, cap: 'Search that understands Priya’s words.' },
      ],
    },
    {
      name: 'Beat 6 of 6 · What can go wrong', title: 'Tanglish, sarcasm and speed',
      body: ['"semma saree under 1000 ah?" mixes Tamil and English in Latin letters. "Great, arrived after Diwali" is sarcastic. New slang appears every season. And search must answer in under 200 ms while thousands of people type at once.', 'These become the project’s stress lab and its L2 and L3 requirements.'],
      note: 'Language changes, people mix languages, and the system must stay fast.',
      warn: true,
      think: { q: '"Great, arrived after Diwali." Positive or negative?', a: 'Negative: the "great" is sarcastic, because it arrived too late for the festival. Word counting gets this wrong; a fine-tuned transformer that reads the whole sentence does much better, but still not perfectly. Measure it.' },
      frames: [
        { at: 0, mode: 'phone', device: { q: 'semma saree under 1000 ah', rows: [['Searching in Tanglish…', 'many models fail here', '#c77d0a', 'bad']], meta: 'Code-mixed query' }, cap: 'Code-mixed queries break English-only models.' },
        { at: 3000, mode: 'world', cut: true, s: office({ jones: 'thinking', meena: 'worried', pile: 8, scl: 'Review: "Great, arrived after Diwali"', sclC: 'coral' }), cap: 'Sarcasm looks positive to a word counter.' },
        { at: 5800, s: { jb: Bub('Search must answer in\nunder 200 ms. Can it?', 6.6, 2.6, { z: 3.35, c: 'blue' }) }, cap: 'Jones adds the speed requirement.' },
      ],
    },
  ],
};
