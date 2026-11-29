import { B, Tl, O, T, Z, S, P, Cy, Bub, L } from '../kit.js';

const CAST = [
  { id: 'rohit', name: 'Rohit', role: 'Seller, textile shop in Coimbatore', color: '#c77d0a', quote: 'I photograph every saree myself on my phone. Then I wait days for them to go live, and half end up in the wrong place.' },
  { id: 'meena', name: 'Meena', role: 'Catalogue reviewer', color: '#0f9488', quote: 'I fix categories all day. A saree under "bedsheets" is easy for me to spot, but there are thousands of them.' },
  { id: 'jones', name: 'Jones', role: 'Category manager', color: '#1d2bd8', quote: 'Before Diwali, three days late means the collection misses the busiest week of the year.' },
  { id: 'priya', name: 'Priya', role: 'Shopper, a teacher in Coimbatore', color: '#7c5cd6', quote: 'I wait for Rohit’s new collection every festival. If it is not there, I buy somewhere else.' },
];

const ROHIT = { c: 'amber', sk: 2, s: 1.5, t: 'Rohit', pick: 'rohit' };
const MEENA = { c: 'teal', sk: 1, s: 1.5, t: 'Meena', long: 1, pick: 'meena' };
const JONES = { c: 'blue', sk: 1, s: 1.45, t: 'Jones', pick: 'jones' };
const PRIYA = { c: 'violet', sk: 1, s: 1.5, t: 'Priya', long: 1, pick: 'priya' };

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
  if (o.count) s.cnt = T(o.count, 6.4, 3.6, { z: 0.2, fs: 12.5, b: 1, c: o.countC || 'violet' });
  return s;
};

const office = (o = {}) => ({
  floor: S(3.8, 1.9, 8.8, 4.0, { c: 'slate' }),
  wall: { k: 'slab', x: 3.8, y: -0.25, w: 8.8, d: 0.16, h: 2.0, c: 'teal' },
  scr: B('', 2.4, -0.12, { z: 0.6, c: 'ink', w: 2.8, d: 0.08, h: 1.15, deco: 'dash', trend: o.trend || 'down', noshadow: 1 }),
  scl: T(o.scl || 'Review queue', 2.4, 0.15, { z: 2.6, fs: 12, b: 1, c: o.sclC || 'teal', on: 1 }),
  desk: B('', 2.6, 2.3, { c: 'amber', w: 2.4, d: 1.0, h: 0.55 }),
  lap: B('', 2.6, 2.1, { z: 0.55, c: 'ink', w: 0.7, d: 0.06, h: 0.45, deco: 'screen', noshadow: 1 }),
  meena: P(2.6, 3.4, { ...MEENA, mood: o.meena || 'neutral', hold: o.meenaHold === undefined ? null : o.meenaHold, pose: o.meenaPose || '' }),
  jones: P(6.6, 2.6, { ...JONES, mood: o.jones || 'neutral', pose: o.jonesPose || '' }),
  ...(o.pile ? Object.fromEntries(Array.from({ length: o.pile }, (_, i) => ['pp' + i, Tl('', 4.2 + (i % 3) * 0.55, 1.2 + Math.floor(i / 3) * 0.45, { z: 0.55 + Math.floor(i / 3) * 0.02, c: i % 2 ? 'coral' : 'amber', w: 0.45, d: 0.35, noshadow: 1 })])) : {}),
});

// ---------- the photo as numbers (data trail) ----------
const photo = () => {
  const s = {
    img: B('', 0, 0.9, { c: 'coral', w: 1.6, d: 0.1, h: 1.6, sub: 'saree photo', noshadow: 1 }),
  };
  const vals = ['212', '198', '37', '205', '41', '188', '19', '220', '176', '33', '201', '45'];
  vals.forEach((v, i) => { s['px' + i] = Tl(v, 2.6 + (i % 4) * 1.15, -0.2 + Math.floor(i / 4) * 1.15, { top: 1, c: i % 3 === 2 ? 'amber' : 'coral', w: 0.95, d: 0.95, fs: 11 }); });
  s.dots = T('… 150,516 more', 4.3, 3.4, { z: 0, fs: 12.5, b: 1, c: 'muted' });
  s.zt = T('one photo = 150,528 numbers', 1.4, 5.4, { z: 0, fs: 13, b: 1, c: 'violet' });
  s.rule = Tl('colour rule', 9.0, -0.4, { top: 1, c: 'slate', w: 2.4, d: 1.1, fs: 11 });
  s.rf = Tl('hand-made\nfeatures: 71%', 9.0, 1.9, { top: 1, c: 'slate', w: 2.4, d: 1.3, fs: 11 });
  return s;
};
const photoL = () => ({ a: L('img', 'px0', { c: 'muted', flow: 1 }) });

// ---------- the network (AI in action) ----------
const net = (after) => after ? {
  img: B('', 0, 1.4, { c: 'coral', w: 1.2, d: 0.1, h: 1.2, sub: 'photo', noshadow: 1 }),
  l1: B('edges', 2.2, 1.4, { c: 'teal', w: 1.1, d: 2.2, h: 0.5, fs: 11 }),
  l2: B('patterns', 4.0, 1.4, { c: 'teal', w: 1.1, d: 1.7, h: 0.7, fs: 11 }),
  l3: B('borders', 5.8, 1.4, { c: 'teal', w: 1.1, d: 1.2, h: 0.9, fs: 11 }),
  out: Tl('saree 94%', 8.0, 0.4, { top: 1, c: 'green', w: 1.9, d: 1.0, fs: 12 }),
  unsure: Tl('58% → Meena', 8.0, 2.6, { top: 1, c: 'amber', w: 1.9, d: 1.0, fs: 12 }),
} : photo();
const netL = (after) => after ? {
  a: L('img', 'l1', { flow: 1 }), b: L('l1', 'l2', { flow: 1 }), c: L('l2', 'l3', { flow: 1 }),
  d: L('l3', 'out', { flow: 1, c: 'green' }), e: L('l3', 'unsure', { flow: 1, c: 'amber' }),
} : photoL();

// ---------- phone screens ----------
const BEFORE = [
  ['Silk saree, maroon', 'listed under Bedsheets', '#e8492b', 'bad'],
  ['Cotton saree, green', 'listed under Fabric', '#e8492b', 'bad'],
  ['Kanchipuram saree', 'waiting for review', '#8a8fa3', 'bad'],
];
const AFTER = [
  ['Silk saree, maroon', 'Sarees · 94%', '#2f8f3a', 'good'],
  ['Cotton saree, green', 'Sarees · 91%', '#2f8f3a', 'good'],
  ['Dark photo', 'sent to review · 58%', '#c77d0a', 'good'],
];

export default {
  id: 'p2-story', phase: 2, phaseName: 'Deep learning', time: '6 minutes',
  title: 'Story: Rohit’s 200 photos',
  sub: 'A saree is easy for you to recognise and very hard to describe in rules. This story asks how a machine could learn to see, and sets up everything in Phase 2.',
  shows: ['Why rules and hand-made features fail on photos', 'How a network builds up edges, patterns and shapes on its own', 'When a model should not answer, and what can still go wrong'],
  toggle: ['Before the model', 'After the model'],
  device: { brand: 'ShopSense Seller', icon: '▣' },
  cast: CAST,
  takeaways: [
    ['Some knowledge cannot be written as rules', 'You recognise a saree instantly but cannot list the rules. Deep learning learns the pattern from examples instead.'],
    ['Layers build understanding', 'Early layers find edges, later ones find patterns and shapes. Nobody programs these; they are learned from mistakes.'],
    ['A good model knows when it is unsure', 'Sending a 58% photo to Meena is better than guessing. Confidence, speed and new categories are part of the job.'],
  ],
  endCard: {
    h: 'Questions this phase answers',
    sub: 'Keep these in mind. Each one is answered in a lesson.',
    items: [
      ['How does one artificial neuron decide?', 'p2-01', 'P2.01'],
      ['How does a network learn from its mistakes?', 'p2-06', 'P2.05–P2.06'],
      ['How can it find edges and patterns in a photo?', 'p2-14', 'P2.14'],
      ['How do we train well with only a few photos per category?', 'p2-16', 'P2.16'],
      ['How do we catch duplicate listings?', 'p2-18', 'P2.18'],
      ['When should the model ask Meena instead of answering?', 'p2-19', 'P2.19'],
      ['How does it answer in under 100 ms?', 'p2-22', 'P2.22'],
    ],
  },
  beats: [
    {
      name: 'Beat 1 of 6 · Context', title: 'Easy for us',
      body: ['Rohit photographs 200 new sarees on his phone in his shop and uploads them before Diwali. Priya is waiting for his new collection.', 'Look at the sarees on the wall. You can tell they are sarees in half a second.'],
      note: 'The story starts with something humans find effortless. Keep asking: how would a computer do this?',
      think: { q: 'You can tell a saree from a bedsheet in half a second. How do you do it? Try to write it as rules.', a: 'You notice the border, the pallu, the way the cloth drapes and the zari pattern. You know it instantly, but you cannot turn it into exact rules. That gap is why we need a model that learns from examples.' },
      frames: [
        { at: 0, mode: 'world', cut: true, s: shop(), cap: 'Rohit’s textile shop near Town Hall, Coimbatore.' },
        { at: 2400, s: { sp: Bub('200 new sarees.\nUploading before Diwali!', 4.6, 2.2, { z: 3.4, c: 'amber' }) }, cap: 'He photographs every saree on his phone.' },
        { at: 5200, s: { sp: null, cnt: T('200 photos uploaded', 6.4, 3.6, { z: 0.2, fs: 12.5, b: 1, c: 'violet', on: 1 }) }, cap: 'All 200 photos go up in one evening.' },
      ],
    },
    {
      name: 'Beat 2 of 6 · Pain', title: 'Hard for the machine',
      body: ['Sellers choose categories by hand, and many are wrong: sarees under "Bedsheets", sarees under "Fabric".', 'Meena fixes them one by one. Rohit’s collection goes live three days late, and Priya buys elsewhere.'],
      note: 'The cost is real: a reviewer’s whole day, and a collection that misses the festival week.',
      frames: [
        { at: 0, mode: 'phone', device: { q: 'My listings', rows: BEFORE, meta: '200 photos · categories chosen by hand' }, cap: 'Rohit’s seller app: many sarees are in the wrong category.' },
        { at: 3000, mode: 'world', cut: true, s: office({ meena: 'frustrated', pile: 9, scl: 'Review queue: 3 days', sclC: 'coral' }), cap: 'At the ShopSense office, Meena works through the pile by hand.' },
        { at: 6000, s: { jb: Bub('Three days late. We miss\nthe Diwali week.', 6.6, 2.6, { z: 3.35, c: 'blue' }) }, cap: 'Jones counts the cost: the collection misses the busiest week.' },
      ],
    },
    {
      name: 'Beat 3 of 6 · Data trail', title: 'First attempts fail',
      body: ['A rule such as "mostly red with a gold edge means saree" breaks on the first red bedsheet. Hand-made features from Phase 1 (colours, edges) reach about 71%: better, but still missing drape and borders.', 'Turn on the data lens: to a computer, one photo is just 150,528 numbers.'],
      note: 'No single number means "saree". The pattern lives in combinations of numbers.',
      lens: {
        s: {
          n0: T('each tile: a colour value, 0 to 255', -0.6, 3.4, { z: 0, fs: 12, c: 'violet', b: 1 }),
          n1: T('both miss drape and borders', 9.0, 3.8, { z: 0, fs: 12, c: 'coral', b: 1 }),
        },
      },
      think: { q: 'Which of these 150,528 numbers says "saree"?', a: 'None of them on its own. "Saree" lives in combinations of numbers, and in combinations of those combinations. Finding these layers of patterns automatically is exactly what deep learning does.' },
      frames: [
        { at: 0, mode: 'world', cut: true, s: photo(), l: photoL(), cap: 'One saree photo, as the computer sees it.' },
        { at: 2600, s: { rule: { c: 'coral' } }, cap: 'A colour rule breaks on the first red bedsheet.' },
        { at: 5000, s: { rule: { c: 'coral' }, rf: { c: 'coral' } }, cap: 'Hand-made features do better, about 71%, but still miss what makes a saree a saree.' },
        { at: 7400, lensOn: true, cap: 'Data lens: thousands of numbers, and none of them alone says "saree".' },
      ],
    },
    {
      name: 'Beat 4 of 6 · AI in action', title: 'Watching a network see',
      body: ['A deep network looks at the photo in layers. The first layer finds edges, the next finds textures and zari patterns, the next finds borders and pleats. The last step says: saree, 94%.', 'A dark, blurry photo gets only 58%, so it goes to Meena instead of being guessed. Use the toggle to compare Rohit’s screen before and after.'],
      note: 'Nobody told the network what an edge or a border is. Phase 2 shows how it learns them.',
      toggle: true,
      before: { s: net(false), l: netL(false), device: { q: 'My listings', rows: BEFORE, meta: 'categories chosen by hand' }, cap: 'Before: categories chosen by hand, many wrong.' },
      afterCap: 'After: the network sorts photos instantly and sends unsure ones to Meena.',
      think: { q: 'Nobody told the network what a "border" is. So where did that layer come from?', a: 'It learned it from its mistakes. Each wrong guess nudges thousands of numbers inside the network a little, until useful detectors such as "border" appear by themselves. P2.05 and P2.06 show you exactly how.' },
      frames: [
        { at: 0, mode: 'split', cut: true, s: net(true), device: { q: 'My listings', rows: 'loading', meta: 'Sorting 200 photos…' }, cap: 'Rohit’s photo enters the network.' },
        { at: 1800, l: { a: L('img', 'l1', { flow: 1 }) }, s: { l1: { hl: 1 } }, cap: 'Layer 1 finds edges.' },
        { at: 3400, l: { b: L('l1', 'l2', { flow: 1 }) }, s: { l1: { hl: 0 }, l2: { hl: 1 } }, cap: 'Layer 2 combines edges into textures and zari patterns.' },
        { at: 5000, l: { c: L('l2', 'l3', { flow: 1 }) }, s: { l2: { hl: 0 }, l3: { hl: 1 } }, cap: 'Layer 3 combines patterns into borders and pleats.' },
        { at: 6600, l: { d: L('l3', 'out', { flow: 1, c: 'green' }), e: L('l3', 'unsure', { flow: 1, c: 'amber' }) }, s: { l3: { hl: 0 }, out: { hl: 1 } }, cap: 'Saree, 94%. A dark photo at 58% goes to Meena instead.' },
        { at: 8600, device: { q: 'My listings', rows: AFTER, meta: 'Sorted in seconds', toast: ['200 photos sorted', 'good'] }, cap: 'Rohit’s screen: categories filled in, unsure photos sent for review.' },
      ],
    },
    {
      name: 'Beat 5 of 6 · Outcome', title: 'Live the same day',
      body: ['Rohit’s collection is live the same evening. Meena only checks the unsure photos, and Priya finds her saree before Diwali.', 'The project’s target: at least 95% precision on auto-assigned categories. The figures in this story are illustrative.'],
      note: 'Every story ends on a business result and a measurable target.',
      frames: [
        { at: 0, mode: 'world', cut: true, s: office({ meena: 'happy', pile: 2, scl: 'Review queue: only unsure photos', sclC: 'green', trend: 'up', jones: 'happy' }), cap: 'Meena’s queue now holds only the photos the model was unsure about.' },
        { at: 3000, mode: 'world', cut: true, s: shop({ rohit: 'excited', pose: 'wave', count: 'collection live the same day', countC: 'green' }), cap: 'Rohit’s collection goes live the same evening.' },
        { at: 6000, mode: 'phone', device: { q: 'cotton saree', rows: [['Rohit Textiles · green cotton saree', '₹1,299 · arrives Thursday', '#7c5cd6', 'good'], ['Rohit Textiles · maroon silk saree', '₹4,899', '#7c5cd6', 'good']], meta: 'New this week', toast: ['Priya ordered', 'good'] }, cap: 'Priya finds Rohit’s new sarees and orders before Diwali.' },
      ],
    },
    {
      name: 'Beat 6 of 6 · What can go wrong', title: 'Dark photos, new categories, festival rush',
      body: ['Festival uploads triple overnight. Some phone photos are taken in poor light. Sellers start a brand-new category, "kurta sets", that the model has never seen. And the most accurate model takes 400 ms per photo, against a budget of 100 ms.', 'These become the project’s stress lab and its L2 and L3 requirements.'],
      note: 'A model is part of a system: it must know when it is unsure, handle surprises and stay fast.',
      warn: true,
      think: { q: 'Should the model always give an answer?', a: 'No. When it is unsure, or sees something it was never trained on, the honest answer is "ask a person". Choosing that threshold well is part of the Phase 2 project (P2.19).' },
      frames: [
        { at: 0, mode: 'world', cut: true, s: office({ meena: 'worried', pile: 12, scl: 'Uploads ×3 · new category', sclC: 'coral', jones: 'thinking' }), cap: 'Festival week: three times the uploads, and a category the model has never seen.' },
        { at: 2800, s: { jb: Bub('400 ms per photo. Our budget\nis 100 ms. What now?', 6.6, 2.6, { z: 3.35, c: 'blue' }) }, cap: 'Jones has a speed problem as well as an accuracy one.' },
        { at: 5600, s: { jb: null, scl: null, mb: Bub('Should it guess on photos\nit has never seen?', 2.6, 3.4, { z: 3.45, c: 'teal' }) }, cap: 'Meena asks the most important question.' },
      ],
    },
  ],
};
