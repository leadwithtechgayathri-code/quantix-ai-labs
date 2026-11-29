import { B, Tl, O, T, S, P, Bub, L, bars, mg } from '../kit.js';

const CAST = [
  { id: 'rohit', name: 'Rohit', role: 'Seller, textile shop in Coimbatore', color: '#c77d0a', quote: 'My sarees are live now, but each one has only a title. Customers ask me the same questions again and again: what fabric, how long, does it fade?' },
  { id: 'meena', name: 'Meena', role: 'Catalogue reviewer', color: '#0f9488', quote: 'An AI wrote "pure silk" for a cotton saree. If that goes live, we refund the order and lose the customer.' },
  { id: 'jones', name: 'Jones', role: 'Category manager', color: '#1d2bd8', quote: 'Listings with a good description sell noticeably more. I need thousands of them before Pongal, at a cost that makes sense.' },
  { id: 'priya', name: 'Priya', role: 'Shopper, a teacher in Coimbatore', color: '#7c5cd6', quote: 'I read the description before I buy. If every saree is "elegant and timeless", it tells me nothing.' },
];

const ROHIT = { c: 'amber', sk: 2, s: 1.5, t: 'Rohit', pick: 'rohit' };
const MEENA = { c: 'teal', sk: 1, s: 1.5, t: 'Meena', long: 1, pick: 'meena' };
const JONES = { c: 'blue', sk: 1, s: 1.45, t: 'Jones', pick: 'jones' };

// ---------- places ----------
const shop = (o = {}) => {
  const s = {
    floor: S(3.6, 1.9, 8.4, 4.2, { c: 'slate' }),
    wall: { k: 'slab', x: 3.6, y: -0.25, w: 8.4, d: 0.16, h: 2.0, c: 'amber' },
    sign: T('Rohit Textiles · Town Hall', 3.6, -0.25, { z: 2.45, fs: 12.5, b: 1, c: 'amber', on: 1 }),
    counter: B('', 2.0, 2.6, { c: 'amber', w: 3.0, d: 1.0, h: 0.6 }),
    rohit: P(4.6, 2.2, { ...ROHIT, mood: o.rohit || 'happy', hold: 'phone', pose: o.pose || '' }),
  };
  const cols = ['coral', 'violet', 'green', 'amber', 'blue', 'coral'];
  for (let i = 0; i < 6; i++) s['sr' + i] = B('', 0.4 + i * 1.15, -0.05, { z: 0.35, c: cols[i], w: 0.85, d: 0.08, h: 1.3, noshadow: 1 });
  if (o.count) s.cnt = T(o.count, 6.4, 3.6, { z: 0.2, fs: 12.5, b: 1, c: o.countC || 'violet', on: 1 });
  return s;
};

const office = (o = {}) => ({
  floor: S(3.8, 1.9, 8.8, 4.0, { c: 'slate' }),
  wall: { k: 'slab', x: 3.8, y: -0.25, w: 8.8, d: 0.16, h: 2.0, c: 'teal' },
  scr: B('', 2.4, -0.12, { z: 0.6, c: 'ink', w: 2.8, d: 0.08, h: 1.15, deco: 'dash', trend: o.trend || 'down', noshadow: 1 }),
  scl: T(o.scl || 'Drafts to review', 2.4, 0.15, { z: 2.6, fs: 12, b: 1, c: o.sclC || 'teal', on: 1 }),
  desk: B('', 2.6, 2.3, { c: 'amber', w: 2.4, d: 1.0, h: 0.55 }),
  lap: B('', 2.6, 2.1, { z: 0.55, c: 'ink', w: 0.7, d: 0.06, h: 0.45, deco: 'screen', noshadow: 1 }),
  meena: P(2.6, 3.4, { ...MEENA, mood: o.meena || 'neutral', pose: o.meenaPose || '' }),
  jones: P(6.6, 2.6, { ...JONES, mood: o.jones || 'neutral', pose: o.jonesPose || '' }),
});

// ---------- choosing the next word (data trail) ----------
const chances = () => ({
  ctx: Tl('"This saree is …"', 0, 0, { top: 1, c: 'blue', w: 3.2, d: 1.6, fs: 11 }),
  ...mg(bars('p', [0.43, 0.29, 0.20, 0.08].map((v) => v * 5), { x: 4.4, y: 2.4, dx: 0, dy: -1.5, w: 0.9, d: 0.9, c: 'amber', labels: ['elegant', 'soft', 'timeless', 'cotton'] }), {}),
  hot: Tl('too creative:\n"saree cloud purple"', 0, 3.4, { top: 1, c: 'slate', w: 3.6, d: 1.8, fs: 10.5 }),
});

// ---------- the brand-voice writer (AI in action) ----------
const writer = (after) => after ? {
  facts: Tl('listing facts:\ngreen cotton, 5.5 m,\nwoven border', 0, 1.2, { top: 1, c: 'amber', w: 3.2, d: 2.2, fs: 10.5 }),
  base: B('base model', 4.4, 1.2, { c: 'violet', w: 2.0, d: 1.8, h: 1.1, fs: 10 }),
  lora: B('Rohit’s\nstyle add-on', 4.4, 4.0, { c: 'green', w: 2.0, d: 1.4, h: 0.6, fs: 10 }),
  check: B('fact\ncheck', 7.6, 1.2, { c: 'teal', w: 1.6, d: 1.4, h: 0.6, fs: 10 }),
  out: Tl('draft in\nRohit’s voice', 10.6, 1.2, { top: 1, c: 'green', w: 2.6, d: 1.8, fs: 11 }),
} : chances();
const writerL = (after) => after ? {
  a: L('facts', 'base', { flow: 1 }), b: L('lora', 'base', { flow: 1, c: 'green' }), c: L('base', 'check', { flow: 1 }), d: L('check', 'out', { flow: 1, c: 'green' }),
} : {};

// ---------- phone screens ----------
const BEFORE = [
  ['Green cotton saree', '"Elegant and timeless…"', '#e8492b', 'bad'],
  ['Maroon cotton saree', '"Pure silk, elegant…"  wrong fabric', '#e8492b', 'bad'],
  ['Kanchi silk saree', 'no description yet', '#8a8fa3', 'bad'],
];
const AFTER = [
  ['Green cotton saree', '"Soft, breathable cotton for long days…"', '#2f8f3a', 'good'],
  ['Maroon cotton saree', '"Easy-care cotton with a woven border…"', '#2f8f3a', 'good'],
  ['Kanchi silk saree', 'draft ready · Rohit to approve', '#c77d0a', 'good'],
];

export default {
  id: 'p4-story', phase: 4, phaseName: 'Generative AI', time: '6 minutes',
  title: 'Story: Rohit’s 500 descriptions',
  sub: 'Rohit needs a description for every saree. A generic AI writes quickly, but badly and sometimes falsely. This story asks how an AI writes, and how to make it write well, truthfully, in his voice and cheaply.',
  shows: ['How an AI writes one word at a time by picking from chances', 'Why generic AI text sounds the same and sometimes invents facts', 'How a small add-on teaches a model one shop’s voice'],
  toggle: ['Generic AI writer', 'Rohit’s style + fact check'],
  device: { brand: 'ShopSense Seller', icon: '✎' },
  cast: CAST,
  takeaways: [
    ['It writes by picking likely words', 'An AI does not look up facts; it chooses each next word from a list of chances. Settings like temperature decide how safe or adventurous those choices are.'],
    ['Generic means average', 'A model trained on the whole internet writes like the average of it: "elegant and timeless". Teaching it from Rohit’s own descriptions gives it his voice.'],
    ['Check before you publish', 'A fluent sentence can still be false. Every claim is checked against the listing, and Rohit approves before anything goes live.'],
  ],
  endCard: {
    h: 'Questions this phase answers',
    sub: 'Keep these in mind. Each one is answered in a lesson.',
    items: [
      ['How does a computer choose a word by chance?', 'g-01', 'G.01'],
      ['How does an AI write a whole sentence?', 'p4-01', 'P4.01–P4.02'],
      ['Why does creativity turn into nonsense?', 'p4-03', 'P4.03–P4.04'],
      ['Why does the first word take longest?', 'p4-05', 'P4.05'],
      ['How much can it read at once, and what does that cost?', 'p4-06', 'P4.06'],
      ['How do we teach it Rohit’s style cheaply?', 'p4-13', 'P4.11–P4.14'],
      ['How do we know a description is good?', 'p4-20', 'P4.20'],
    ],
  },
  beats: [
    {
      name: 'Beat 1 of 6 · Context', title: '500 sarees, no words',
      body: ['Rohit’s 500 sarees are live, each with a photo and a one-line title such as "Green cotton saree". Customers keep messaging him: what fabric? how long? does it fade?', 'Listings with a clear description sell more. Writing 500 by hand would take him weeks.'],
      note: 'The story starts with a real need: words that help a shopper decide.',
      think: { q: 'Writing 500 descriptions by hand takes weeks. If a computer wrote them, what could go wrong?', a: 'They could all sound the same, contain things that are not true (wrong fabric, wrong length), or sound nothing like Rohit’s shop. Speed is easy; being right and sounding right is the real problem.' },
      frames: [
        { at: 0, mode: 'world', cut: true, s: shop({ rohit: 'worried' }), cap: 'Rohit’s textile shop near Town Hall, Coimbatore.' },
        { at: 2400, s: { cnt: T('500 listings · 0 descriptions', 6.4, 3.6, { z: 0.2, fs: 12.5, b: 1, c: 'coral', on: 1 }) }, cap: 'Every saree is online, but with only a title.' },
        { at: 5000, s: { sp: Bub('Fabric? Length? Fading?', 5.4, 2.6, { z: 2.7, c: 'amber' }) }, cap: 'Customers keep asking him what the description should have told them.' },
      ],
    },
    {
      name: 'Beat 2 of 6 · Pain', title: 'Fast, generic and wrong',
      body: ['Rohit tries a generic AI writer. In minutes it writes all 500. Every saree is "elegant and timeless", and one cotton saree is called "pure silk".', 'Meena catches the silk claim during review. If it had gone live, the order would have come back as a refund.'],
      note: 'Fluent text is not the same as correct text.',
      frames: [
        { at: 0, mode: 'phone', device: { q: 'My listings', rows: BEFORE, meta: 'Generic AI writer · 500 drafts' }, cap: 'Generic drafts: all alike, and one with the wrong fabric.' },
        { at: 3000, mode: 'world', cut: true, s: office({ meena: 'frustrated', scl: '"Pure silk"? Listing says cotton', sclC: 'coral' }), cap: 'Meena spots a false claim in review.' },
        { at: 5800, s: { jb: Bub('500 drafts that all\nsound the same?', 6.6, 2.6, { z: 3.35, c: 'blue' }) }, cap: 'Jones notices they would not help a shopper choose.' },
      ],
    },
    {
      name: 'Beat 3 of 6 · Data trail', title: 'Picking the next word',
      body: ['Watch the AI write. After "This saree is", it has a list of chances: elegant 43%, soft 29%, timeless 20%, cotton 8%. It picks one, adds it, and does it again.', 'Turn the "creativity" setting too high and unlikely words get picked: "saree cloud purple".'],
      note: 'The AI does not look anything up. It picks from chances, one word at a time.',
      lens: { s: { n0: T('the chances come from the model’s scores (logits) through softmax', 3.0, 6.6, { z: 0, fs: 12, c: 'violet', b: 1 }) } },
      think: { q: 'If the model always picks the most likely word, why did every saree get "elegant"?', a: '"Elegant" is the most likely word after "This saree is" in the internet text it learned from. Always taking the top word gives the safest, most average sentence for every saree. P4.02–P4.04 show how to control this.' },
      frames: [
        { at: 0, mode: 'world', cut: true, s: chances(), cap: 'After "This saree is", the model holds a list of chances.' },
        { at: 2600, s: { p0: { hl: 1 } }, cap: '"Elegant" is the most likely word, so a cautious writer picks it every time.' },
        { at: 5000, s: { p0: { hl: 0 }, hot: { c: 'coral' } }, cap: 'Turn creativity up too far and silly words get through.' },
        { at: 7200, lensOn: true, cap: 'Data lens: the chances come from scores, turned into percentages.' },
      ],
    },
    {
      name: 'Beat 4 of 6 · AI in action', title: 'Rohit’s voice, Rohit’s facts',
      body: ['The team teaches a small model with Rohit’s 200 best hand-written descriptions, using a small add-on instead of retraining the whole model. It gets the listing facts and nothing else.', 'A fact check compares every claim with the listing before Rohit sees the draft. Use the toggle to compare.'],
      note: 'The add-on is tiny compared with the model, which is why it is cheap. Part C of this phase shows how.',
      toggle: true,
      before: { s: writer(false), l: writerL(false), device: { q: 'My listings', rows: BEFORE, meta: 'Generic AI writer' }, cap: 'Before: a generic writer guesses, and sounds like everyone else.' },
      afterCap: 'After: Rohit’s style, only the listing’s facts, checked before review.',
      think: { q: 'Why give the model only the listing facts, rather than letting it "know" about sarees?', a: 'Because whatever it "knows" is a blur of the internet, and it will happily fill gaps with likely-sounding but false details. Giving it the facts, asking it to use only those, and checking afterwards keeps it honest.' },
      frames: [
        { at: 0, mode: 'split', cut: true, s: writer(true), device: { q: 'My listings', rows: 'loading', meta: 'Writing drafts…' }, cap: 'Listing facts go in.' },
        { at: 1800, l: { a: L('facts', 'base', { flow: 1 }) }, s: { base: { hl: 1 } }, cap: 'The base model knows language in general.' },
        { at: 3400, l: { b: L('lora', 'base', { flow: 1, c: 'green' }) }, s: { base: { hl: 0 }, lora: { hl: 1 } }, cap: 'A small add-on, trained on Rohit’s descriptions, adds his voice.' },
        { at: 5000, l: { c: L('base', 'check', { flow: 1 }) }, s: { lora: { hl: 0 }, check: { hl: 1 } }, cap: 'Every claim is checked against the listing.' },
        { at: 6600, l: { d: L('check', 'out', { flow: 1, c: 'green' }) }, s: { check: { hl: 0 }, out: { hl: 1 } }, cap: 'A draft in Rohit’s voice, ready for him to approve.' },
        { at: 8400, device: { q: 'My listings', rows: AFTER, meta: 'Drafts in your voice', toast: ['3 drafts ready', 'good'] }, cap: 'Rohit’s screen: drafts that sound like his shop.' },
      ],
    },
    {
      name: 'Beat 5 of 6 · Outcome', title: 'All 500 by evening',
      body: ['By evening every saree has a draft. Rohit approves most with a tap and edits a few. Meena reviews only drafts the fact check flagged. Priya reads "soft, breathable cotton for long days" and orders.', 'The project’s targets: no unsupported claims in approved drafts, a cost of a few paise per description, and drafts that sellers rate as "sounds like us". The figures in this story are illustrative.'],
      note: 'Every story ends on a business result and a measurable target.',
      frames: [
        { at: 0, mode: 'world', cut: true, s: shop({ rohit: 'excited', pose: 'wave', count: '500 drafts · approved by Rohit', countC: 'green' }), cap: 'Rohit approves his drafts the same evening.' },
        { at: 2800, mode: 'world', cut: true, s: office({ meena: 'happy', jones: 'happy', scl: 'Only flagged drafts to review', sclC: 'green', trend: 'up' }), cap: 'Meena only looks at drafts the fact check flagged.' },
        { at: 5600, mode: 'phone', device: { q: 'green cotton saree', rows: [['Rohit Textiles · green cotton saree', '"Soft, breathable cotton for long days…"', '#7c5cd6', 'good']], meta: 'Description helps her decide', toast: ['Priya ordered', 'good'] }, cap: 'Priya reads a useful description and orders.' },
      ],
    },
    {
      name: 'Beat 6 of 6 · What can go wrong', title: 'Made-up facts, sameness, cost and photos',
      body: ['Before Pongal, 10× more listings arrive. Some have missing details, so the model is tempted to invent them. Drafts start to sound alike. A larger model would write better but costs far more. And Rohit now wants lifestyle photos too.', 'These become the project’s stress lab, its L2 and L3 requirements, and Part D of this phase.'],
      note: 'A writing model is part of a system: facts in, checks out, cost and quality measured.',
      warn: true,
      think: { q: 'A listing says only "maroon saree". Should the model write the fabric?', a: 'No. It does not know the fabric, so any fabric it writes is a guess. The right behaviour is to leave it out or ask the seller. The project’s fact check enforces this.' },
      frames: [
        { at: 0, mode: 'world', cut: true, s: office({ meena: 'worried', jones: 'thinking', scl: 'Pongal: 5,000 new listings', sclC: 'coral' }), cap: 'Pongal week: ten times the listings.' },
        { at: 2800, s: { jb: Bub('Bigger model, better text,\n10× the cost. Worth it?', 6.6, 2.6, { z: 3.35, c: 'blue' }) }, cap: 'Jones weighs quality against cost.' },
        { at: 5600, mode: 'world', cut: true, s: shop({ rohit: 'thinking', count: 'next: lifestyle photos?', countC: 'violet' }), cap: 'Rohit asks whether AI can make product photos too.' },
      ],
    },
  ],
};
