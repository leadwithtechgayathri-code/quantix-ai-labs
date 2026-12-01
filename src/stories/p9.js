import { B, Tl, T, S, P, Bub, L, Cy } from '../kit.js';

const CAST = [
  { id: 'priya', name: 'Priya', role: 'Shopper, a teacher in Coimbatore', color: '#7c5cd6', quote: 'I opened the app for Diwali sarees and it showed me winter jackets. Then it just kept spinning.' },
  { id: 'arjun', name: 'Arjun', role: 'Operations manager', color: '#0f9488', quote: 'Two days before the sale, the load test fell over at three times normal traffic. I had promised the board 99.9%.' },
  { id: 'david', name: 'David', role: 'Platform engineer', color: '#1d2bd8', quote: 'Models arrived as files on Slack. Nobody could tell me which one was running, or how to go back.' },
  { id: 'meena', name: 'Meena', role: 'Data scientist', color: '#2f8f3a', quote: 'My model was fine in October. Then the catalogue changed and nobody was watching what it saw.' },
  { id: 'kavya', name: 'Kavya', role: 'Customer impact lead', color: '#c77d0a', quote: 'Someone made the assistant “more helpful” in production. Answers got longer, and the bill doubled overnight.' },
];

const PRIYA = { c: 'violet', sk: 2, s: 1.5, t: 'Priya', long: 1, pick: 'priya' };
const ARJUN = { c: 'teal', sk: 1, s: 1.5, t: 'Arjun', pick: 'arjun' };
const DAVID = { c: 'blue', sk: 2, s: 1.45, t: 'David', pick: 'david' };
const MEENA = { c: 'green', sk: 1, s: 1.45, t: 'Meena', long: 1, pick: 'meena' };
const KAVYA = { c: 'amber', sk: 2, s: 1.5, t: 'Kavya', long: 1, pick: 'kavya' };

const home = (o = {}) => ({
  floor: S(3.6, 1.9, 8.0, 4.0, { c: 'slate' }),
  wall: { k: 'slab', x: 3.6, y: -0.25, w: 8.0, d: 0.16, h: 2.0, c: 'violet' },
  clock: T(o.clock || 'Fri 8:15 pm', 1.6, -0.25, { z: 2.45, fs: 13, b: 1, c: 'violet', on: 1 }),
  sofa: B('', 4.4, 0.6, { c: 'violet', w: 3.2, d: 1.0, h: 0.5 }),
  diya: B('', 2.0, 2.4, { c: 'amber', w: 1.2, d: 1.0, h: 0.45 }),
  priya: P(4.4, 2.0, { ...PRIYA, mood: o.priya || 'neutral', hold: 'phone' }),
  ...(o.note ? { note: T(o.note, 4.4, 3.7, { z: 0.2, fs: 12.5, b: 1, c: o.noteC || 'violet', on: 1 }) } : {}),
});

const war = (o = {}) => ({
  floor: S(3.8, 1.9, 8.8, 4.0, { c: 'slate' }),
  wall: { k: 'slab', x: 3.8, y: -0.25, w: 8.8, d: 0.16, h: 2.0, c: 'teal' },
  scr: B('', 3.0, -0.12, { z: 0.6, c: 'ink', w: 3.4, d: 0.08, h: 1.15, deco: 'dash', trend: o.trend || 'down', noshadow: 1 }),
  sign: T(o.sign || 'Diwali sale readiness', 3.0, 0.15, { z: 2.6, fs: 12, b: 1, c: o.signC || 'teal', on: 1 }),
  desk: B('', 3.0, 2.2, { c: 'teal', w: 2.6, d: 1.0, h: 0.6 }),
  arjun: P(2.2, 3.4, { ...ARJUN, mood: o.arjun || 'neutral' }),
  david: P(6.6, 2.6, { ...DAVID, mood: o.david || 'neutral' }),
});

const lab = (o = {}) => ({
  floor: S(3.8, 1.9, 8.8, 4.0, { c: 'slate' }),
  wall: { k: 'slab', x: 3.8, y: -0.25, w: 8.8, d: 0.16, h: 2.0, c: 'green' },
  scr: B('', 2.4, -0.12, { z: 0.6, c: 'ink', w: 2.8, d: 0.08, h: 1.15, deco: 'dash', trend: o.trend || 'down', noshadow: 1 }),
  scl: T(o.scl || 'Recommendations', 2.4, 0.15, { z: 2.6, fs: 12, b: 1, c: o.sclC || 'green', on: 1 }),
  desk: B('', 2.6, 2.3, { c: 'green', w: 2.4, d: 1.0, h: 0.55 }),
  lap: B('', 2.6, 2.1, { z: 0.55, c: 'ink', w: 0.7, d: 0.06, h: 0.45, deco: 'screen', noshadow: 1 }),
  meena: P(2.6, 3.4, { ...MEENA, mood: o.meena || 'neutral' }),
  kavya: P(6.6, 2.6, { ...KAVYA, mood: o.kavya || 'neutral' }),
});

const trail = () => ({
  sl: Tl('model file\nsent on Slack', 0, 0, { top: 1, c: 'coral', w: 3.0, d: 1.6, fs: 10 }),
  pr: Tl('prompt edited\nin production', 0, 3.2, { top: 1, c: 'coral', w: 3.0, d: 1.6, fs: 10 }),
  dp: B('deploy to all\nat once, by hand', 5.0, 1.4, { c: 'slate', w: 3.0, d: 1.6, h: 0.9, fs: 10 }),
  sc: Tl('2 pods, slow\nautoscaler:\nfails at 3×', 10.2, -0.6, { top: 1, c: 'coral', w: 3.0, d: 1.8, fs: 9.5 }),
  dr: Tl('catalogue changed,\nno drift watch', 10.2, 2.6, { top: 1, c: 'coral', w: 3.2, d: 1.6, fs: 9.5 }),
});
const trailL = { a: L('sl', 'dp', { flow: 1, c: 'coral' }), b: L('pr', 'dp', { flow: 1, c: 'coral' }), c: L('dp', 'sc', { flow: 1, c: 'coral' }), d: L('dp', 'dr', { flow: 1, c: 'coral' }) };

const sys = (after) => after ? {
  rg: Cy('model and\nprompt registry', 0, 1.8, { c: 'blue', r: 1.2, h: 1.1, fs: 9.5 }),
  ci: B('CI gates:\nquality, cost', 4.0, 0.2, { c: 'blue', w: 2.6, d: 1.4, h: 0.7, fs: 9.5 }),
  cn: B('canary 5% →\nauto rollback', 4.0, 3.2, { c: 'green', w: 2.6, d: 1.4, h: 0.7, fs: 9.5 }),
  as: Tl('autoscaling\n+ cache', 8.6, -0.4, { top: 1, c: 'green', w: 2.6, d: 1.4, fs: 10 }),
  mo: Tl('SLOs, drift\nand cost alerts', 8.6, 2.4, { top: 1, c: 'amber', w: 2.8, d: 1.4, fs: 10 }),
  ok: Tl('p95 180 ms\nat 3× traffic', 8.6, 5.0, { top: 1, c: 'green', w: 2.8, d: 1.4, fs: 10 }),
} : {
  rg: Tl('files on\nlaptops, Slack', 0, 1.6, { top: 1, c: 'slate', w: 2.8, d: 1.6, fs: 10 }),
  dp: B('manual deploy\nto everyone', 4.4, 1.4, { c: 'slate', w: 2.8, d: 1.6, h: 0.9, fs: 10 }),
  bad: Tl('p95 2.4 s at 3×,\nstale picks,\ncost × 2', 9.0, 1.4, { top: 1, c: 'coral', w: 3.2, d: 1.8, fs: 10 }),
};
const sysL = (after) => after ? {
  a: L('rg', 'ci', { flow: 1 }), b: L('ci', 'cn', { flow: 1 }), c: L('cn', 'as', { flow: 1 }), d: L('cn', 'mo', { dash: 1, c: 'amber' }), e: L('cn', 'ok', { flow: 1, c: 'green' }),
} : { a: L('rg', 'dp', { flow: 1 }), b: L('dp', 'bad', { flow: 1, c: 'coral' }) };

const ASK = [['You', 'Show me Diwali silk sarees', '#7c5cd6', 'good']];
const DONE = [...ASK, ['ShopSense', 'Kanchipuram silk, ₹6,499 · Mysore silk, ₹4,999 · Festive offers inside', '#2f8f3a', 'good']];
const STALE = [...ASK, ['ShopSense', 'Recommended for you: woollen jacket · winter boots…', '#e8492b', 'bad']];

export default {
  id: 'p9-story', phase: 9, phaseName: 'MLOps and LLMOps', time: '6 minutes',
  title: 'Story: The night before the Diwali sale',
  sub: 'ShopSense has good models: return risk, recommendations and the order assistant. Two days before the Diwali sale, the load test fails at three times normal traffic, recommendations go stale after a catalogue change, and a prompt edited in production doubles the assistant’s cost. This story asks what it takes to run AI reliably when it matters most.',
  shows: ['Why a good model is not enough without a platform around it', 'How missing registries, gates, scaling and monitoring turn into outages and bills', 'How tracking, CI/CD, canaries, autoscaling, drift alerts and a prompt registry make a sale night calm'],
  toggle: ['Before: files, manual deploys, no monitoring', 'After: a production platform'],
  device: { brand: 'ShopSense', icon: '?' },
  cast: CAST,
  takeaways: [
    ['A model is the start, not the end', 'Most production failures come from the system around the model: versions, deploys, capacity and data that moves.'],
    ['Every change goes through gates', 'Models and prompts are versioned, tested for quality and cost, released to a few users first, and rolled back in minutes.'],
    ['Watch what matters and plan for failure', 'SLOs, drift and cost alerts, load tests, fallbacks and drills turn surprises into routine.'],
  ],
  endCard: {
    h: 'Questions this phase answers',
    sub: 'Keep these in mind. Each one is answered in a lesson.',
    items: [
      ['What does a model’s life look like after training, and can we rebuild it?', 'p9-01', 'P9.01–P9.02'],
      ['Which model is running, trained on what data?', 'p9-03', 'P9.03–P9.05'],
      ['How do we package and scale a service?', 'p9-06', 'P9.06–P9.08'],
      ['Batch, real-time or streaming, and how are LLMs served?', 'p9-09', 'P9.09–P9.10'],
      ['How do changes reach customers safely?', 'p9-11', 'P9.11–P9.12'],
      ['How do we notice problems, drift and prompt changes?', 'p9-13', 'P9.13–P9.15'],
      ['Will it survive the sale, and at what cost?', 'p9-16', 'P9.16–P9.17'],
      ['What about outages, attackers and the law?', 'p9-18', 'P9.18–P9.20'],
    ],
  },
  beats: [
    {
      name: 'Beat 1 of 6 · Context', title: 'Two days to the biggest sale of the year',
      body: ['ShopSense expects five times its normal traffic on the first night of the Diwali sale. Three AI systems must hold up: return risk at checkout, recommendations on the home screen, and the order assistant from Phase 8.', 'Arjun has promised 99.9% availability. On Thursday he asks David to run a load test at three times normal traffic.'],
      note: 'The story starts with good models and a big night ahead.',
      think: { q: 'The models scored well in testing. What else could go wrong on sale night?', a: 'Plenty: the service may not handle the traffic, a bad version may ship, the data may change so predictions go stale, and costs may jump. None of these show up in an accuracy score.' },
      frames: [
        { at: 0, mode: 'world', cut: true, s: war({ arjun: 'thinking', sign: 'Sale in 2 days · forecast 5× traffic', signC: 'teal', trend: 'up' }), cap: 'Arjun plans for five times the traffic.' },
        { at: 2800, mode: 'world', cut: true, s: home({ priya: 'happy', clock: 'Thu 9:00 pm', note: 'Saving for a Diwali saree' }), cap: 'Priya is waiting for the sale.' },
        { at: 5200, mode: 'phone', device: { q: 'ShopSense app', rows: DONE, meta: 'Recommendations' }, cap: 'On a normal day, the app works well.' },
      ],
    },
    {
      name: 'Beat 2 of 6 · Pain', title: 'Three failures in one evening',
      body: ['At three times traffic, p95 latency jumps to 2.4 seconds and 9% of requests fail. Meanwhile Meena’s recommendations show winter jackets: the festive catalogue changed last week. And Kavya sees the assistant’s cost per conversation has doubled since someone made its prompt “more detailed”.', 'Nobody can say which model version is running, or how to go back.'],
      note: 'Capacity, drift and an unreviewed prompt change, all at once.',
      warn: true,
      frames: [
        { at: 0, mode: 'world', cut: true, s: war({ arjun: 'frustrated', david: 'worried', sign: 'Load test 3×: p95 2.4 s · 9% errors', signC: 'coral' }), cap: 'The load test falls over.' },
        { at: 2800, mode: 'phone', device: { q: 'ShopSense app', rows: STALE, meta: 'Recommendations' }, cap: 'Recommendations ignore the new festive catalogue.' },
        { at: 5400, mode: 'world', cut: true, s: lab({ kavya: 'surprised', meena: 'worried', scl: 'Assistant cost per chat ×2', sclC: 'coral' }), cap: 'A prompt edit doubled the assistant’s bill.' },
      ],
    },
    {
      name: 'Beat 3 of 6 · Data trail', title: 'No versions, no gates, no eyes',
      body: ['David traces how things reach production. Models arrive as files on Slack and are copied to servers by hand, to everyone at once. Prompts are edited live. Only two pods run, and the autoscaler takes minutes to add more. No one compares this week’s inputs with the training data.', 'The models were fine. The platform around them was missing.'],
      note: 'The gaps are in operations, not in the models.',
      lens: { s: { n0: T('registry (P9.05) · CI and canary (P9.11–12) · scaling (P9.08, 9.16) · drift and LLMOps (P9.14–15)', 3.0, 8.8, { z: 0, fs: 12, c: 'violet', b: 1 }) } },
      think: { q: 'Would a more accurate recommendation model have fixed the winter jackets?', a: 'No. Any model trained before the catalogue change goes stale. What fixes it is noticing the drift and retraining on fresh data, then releasing safely.' },
      frames: [
        { at: 0, mode: 'world', cut: true, s: trail(), l: trailL, cap: 'Files and live edits go straight to everyone.' },
        { at: 2600, s: { sc: { hl: 1 } }, cap: 'Too few pods, and scaling too slow.' },
        { at: 4800, s: { sc: { hl: 0 }, dr: { hl: 1 } }, cap: 'Nothing watched the data change.' },
        { at: 7000, lensOn: true, s: { dr: { hl: 0 } }, cap: 'Data lens: registry, gates, scaling, drift and LLMOps.' },
      ],
    },
    {
      name: 'Beat 4 of 6 · AI in action', title: 'A production platform in 48 hours',
      body: ['Every model and prompt now lives in a registry with its data version and metrics. CI gates check quality and cost before anything ships. New versions go to 5% of traffic first and roll back automatically if errors or latency rise. Autoscaling starts from a pre-warmed minimum, a cache absorbs repeated requests, and dashboards track SLOs, drift and cost per conversation.', 'Use the toggle to compare.'],
      note: 'Same models: versioned, gated, scaled and watched.',
      toggle: true,
      before: { s: sys(false), l: sysL(false), device: { q: 'ShopSense app', rows: STALE, meta: 'Loading…' }, cap: 'Before: files, manual deploys, no monitoring.' },
      afterCap: 'After: registry, gates, canary, autoscaling and alerts.',
      think: { q: 'The retrained recommendation model is ready an hour before the sale. Ship it to everyone?', a: 'No: send it to 5% of traffic with automatic rollback, watch p95, errors and clicks for 15 minutes, then widen. A canary limits the damage if something is wrong.' },
      frames: [
        { at: 0, mode: 'split', cut: true, s: sys(true), l: { a: L('rg', 'ci', { flow: 1 }) }, device: { q: 'ShopSense app', rows: 'loading', meta: 'Finding festive picks…' }, cap: 'A retrained model leaves the registry and meets the gates.' },
        { at: 1800, l: { b: L('ci', 'cn', { flow: 1 }) }, s: { cn: { hl: 1 } }, cap: 'It reaches 5% of shoppers first.' },
        { at: 3600, l: { c: L('cn', 'as', { flow: 1 }), d: L('cn', 'mo', { dash: 1, c: 'amber' }) }, s: { cn: { hl: 0 }, mo: { hl: 1 } }, cap: 'Autoscaling, caching and alerts watch every minute.' },
        { at: 5400, l: { e: L('cn', 'ok', { flow: 1, c: 'green' }) }, s: { mo: { hl: 0 }, ok: { hl: 1 } }, cap: 'The re-run load test passes.' },
        { at: 7200, device: { q: 'ShopSense app', rows: DONE, meta: 'Festive picks', toast: ['Fresh recommendations', 'good'] }, cap: 'Priya sees Diwali sarees again.' },
      ],
    },
    {
      name: 'Beat 5 of 6 · Outcome', title: 'A calm sale night',
      body: ['On the first sale night traffic reaches 4.6 times normal. Recommendations stay under 300 ms at p95. A bad build of the return-risk service is caught by the canary and rolled back in 4 minutes, before most shoppers notice. A cost spike from a new prompt version is flagged within an hour and the alias is moved back.', 'The project’s targets: availability at least 99.9% during the sale, recommendations p95 under 300 ms, assistant p95 under 8 s, errors under 0.5%, at most ₹1 per conversation, and bad deploys rolled back in under 5 minutes. Figures in this story are illustrative.'],
      note: 'Every story ends on a business result and a measurable target.',
      frames: [
        { at: 0, mode: 'world', cut: true, s: home({ priya: 'happy', clock: 'Sat 8:05 pm', note: 'Kanchipuram saree ordered', noteC: 'green' }), cap: 'Priya gets her saree on the first night.' },
        { at: 2800, mode: 'world', cut: true, s: war({ arjun: 'relieved', david: 'happy', sign: '4.6× traffic · p95 180 ms · rollback 4 min', signC: 'green', trend: 'up' }), cap: 'Traffic peaks; the platform holds.' },
        { at: 5600, mode: 'world', cut: true, s: lab({ meena: 'happy', kavya: 'happy', scl: 'Drift alerts on · cost ₹0.70 per chat', sclC: 'green', trend: 'up' }), cap: 'Drift and cost are watched, not discovered.' },
      ],
    },
    {
      name: 'Beat 6 of 6 · What can go wrong', title: 'Alert storms, lost GPUs and bad retraining',
      body: ['At 9 pm a database hiccup fires 400 alerts in ten minutes and the real problem is buried. At 10 pm a GPU node serving the assistant disappears. And an automatic retraining job, triggered by drift, learns from a broken catalogue feed and nearly ships a worse model.', 'These become the project’s stress lab, its sandbox and its studio decision: retrain automatically when drift appears, or wait for a person to approve?'],
      note: 'Running AI is a system of people, process and software.',
      warn: true,
      think: { q: 'Drift alarms fire at midnight during the sale. Retrain automatically?', a: 'Risky: drift can come from a broken pipeline, not a changed world. Safer is to retrain automatically into the registry but require a person (or strong gates and a canary) before it serves customers.' },
      frames: [
        { at: 0, mode: 'world', cut: true, s: war({ arjun: 'worried', sign: '400 alerts in 10 minutes', signC: 'coral' }), cap: 'Too many alerts hide the one that matters.' },
        { at: 2800, mode: 'world', cut: true, s: war({ david: 'worried', arjun: 'thinking', sign: 'GPU node lost · assistant queue rising', signC: 'coral' }), cap: 'A GPU node vanishes mid-sale.' },
        { at: 5600, mode: 'world', cut: true, s: { ...lab({ meena: 'surprised', kavya: 'worried', scl: 'Auto-retrain on a broken feed', sclC: 'coral' }), db: Bub('Retrain now?\nOr wait for a person?', 6.6, 2.6, { z: 3.35, c: 'green' }) }, cap: 'Automatic retraining nearly ships a worse model.' },
      ],
    },
  ],
};
