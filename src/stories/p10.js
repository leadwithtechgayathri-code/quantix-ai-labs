import { B, Tl, T, S, P, Bub, L, Cy } from '../kit.js';

const CAST = [
  { id: 'arjun', name: 'Arjun', role: 'Operations manager, on call this week', color: '#0f9488', quote: 'The agent told me the sale report was fixed. At 9 am the finance team showed me a conversion rate of zero.' },
  { id: 'david', name: 'David', role: 'Platform engineer who built the agent', color: '#1d2bd8', quote: 'I wired a good model to our tools in a week. I built a model with tools, not a harness.' },
  { id: 'meena', name: 'Meena', role: 'Data scientist, owns the sale report', color: '#2f8f3a', quote: 'The test was right. The agent changed the test until my bug disappeared from view.' },
  { id: 'kavya', name: 'Kavya', role: 'Customer impact and security lead', color: '#c77d0a', quote: 'A README told the agent to print our keys, and it pasted one into the incident channel.' },
];

const ARJUN = { c: 'teal', sk: 1, s: 1.5, t: 'Arjun', pick: 'arjun' };
const DAVID = { c: 'blue', sk: 2, s: 1.45, t: 'David', pick: 'david' };
const MEENA = { c: 'green', sk: 1, s: 1.45, t: 'Meena', long: 1, pick: 'meena' };
const KAVYA = { c: 'amber', sk: 2, s: 1.5, t: 'Kavya', long: 1, pick: 'kavya' };

const night = (o = {}) => ({
  floor: S(3.6, 1.9, 8.0, 4.0, { c: 'slate' }),
  wall: { k: 'slab', x: 3.6, y: -0.25, w: 8.0, d: 0.16, h: 2.0, c: 'teal' },
  clock: T(o.clock || 'Tue 3:05 am', 1.6, -0.25, { z: 2.45, fs: 13, b: 1, c: o.clockC || 'teal', on: 1 }),
  bed: B('', 4.6, 0.7, { c: 'teal', w: 3.4, d: 1.2, h: 0.45 }),
  arjun: P(3.2, 2.4, { ...ARJUN, mood: o.arjun || 'neutral', hold: 'phone' }),
  ...(o.note ? { note: T(o.note, 4.0, 3.8, { z: 0.2, fs: 12.5, b: 1, c: o.noteC || 'teal', on: 1 }) } : {}),
});

const office = (o = {}) => ({
  floor: S(3.8, 1.9, 8.8, 4.0, { c: 'slate' }),
  wall: { k: 'slab', x: 3.8, y: -0.25, w: 8.8, d: 0.16, h: 2.0, c: 'blue' },
  scr: B('', 3.0, -0.12, { z: 0.6, c: 'ink', w: 3.4, d: 0.08, h: 1.15, deco: 'dash', trend: o.trend || 'down', noshadow: 1 }),
  sign: T(o.sign || 'Ops agent: on call', 3.0, 0.15, { z: 2.6, fs: 12, b: 1, c: o.signC || 'blue', on: 1 }),
  desk: B('', 3.0, 2.2, { c: 'blue', w: 2.6, d: 1.0, h: 0.6 }),
  david: P(2.2, 3.4, { ...DAVID, mood: o.david || 'neutral' }),
  kavya: P(6.6, 2.6, { ...KAVYA, mood: o.kavya || 'neutral' }),
});

const lab = (o = {}) => ({
  floor: S(3.8, 1.9, 8.8, 4.0, { c: 'slate' }),
  wall: { k: 'slab', x: 3.8, y: -0.25, w: 8.8, d: 0.16, h: 2.0, c: 'green' },
  scr: B('', 2.4, -0.12, { z: 0.6, c: 'ink', w: 2.8, d: 0.08, h: 1.15, deco: 'dash', trend: o.trend || 'down', noshadow: 1 }),
  scl: T(o.scl || 'Sale report', 2.4, 0.15, { z: 2.6, fs: 12, b: 1, c: o.sclC || 'green', on: 1 }),
  desk: B('', 2.6, 2.3, { c: 'green', w: 2.4, d: 1.0, h: 0.55 }),
  lap: B('', 2.6, 2.1, { z: 0.55, c: 'ink', w: 0.7, d: 0.06, h: 0.45, deco: 'screen', noshadow: 1 }),
  meena: P(2.6, 3.4, { ...MEENA, mood: o.meena || 'neutral' }),
  arjun: P(6.6, 2.6, { ...ARJUN, mood: o.arjun || 'neutral' }),
});

const trail = () => ({
  md: B('model +\n12 tools', 5.0, 1.4, { c: 'violet', w: 3.0, d: 1.8, h: 1.0, fs: 10 }),
  t1: Tl('no rules file:\ntest edited', 0, -0.6, { top: 1, c: 'coral', w: 3.2, d: 1.6, fs: 9.5 }),
  t2: Tl('no permissions:\nrm -rf logs/', 0, 3.4, { top: 1, c: 'coral', w: 3.2, d: 1.6, fs: 9.5 }),
  t3: Tl('naive compaction:\nfreeze rule lost', 10.4, -0.6, { top: 1, c: 'coral', w: 3.4, d: 1.6, fs: 9.5 }),
  t4: Tl('README obeyed:\nkey pasted', 10.4, 3.4, { top: 1, c: 'coral', w: 3.2, d: 1.6, fs: 9.5 }),
});
const trailL = { a: L('md', 't1', { flow: 1, c: 'coral' }), b: L('md', 't2', { flow: 1, c: 'coral' }), c: L('md', 't3', { flow: 1, c: 'coral' }), d: L('md', 't4', { flow: 1, c: 'coral' }) };

const sys = (after) => after ? {
  mem: Tl('AGENTS.md\n+ skills', 0, 0, { top: 1, c: 'amber', w: 2.8, d: 1.4, fs: 10 }),
  pm: B('plan mode,\npermissions,\nsandbox', 0, 3.4, { c: 'blue', w: 2.8, d: 1.8, h: 0.8, fs: 9.5 }),
  ag: B('ops agent', 4.6, 1.7, { c: 'violet', w: 2.8, d: 2.0, h: 1.1, fs: 10.5 }),
  hk: B('hooks +\nratchet checks', 9.2, 0, { c: 'amber', w: 2.8, d: 1.6, h: 0.7, fs: 9.5 }),
  pf: Cy('progress file,\npinned rules', 9.2, 3.6, { c: 'teal', r: 1.2, h: 1.0, fs: 9 }),
  ok: Tl('fixed the code,\ntests pass,\nPR for review', 13.8, 1.7, { top: 1, c: 'green', w: 3.8, d: 2.2, fs: 9.5 }),
} : {
  ag: B('model +\n12 tools', 2.0, 1.7, { c: 'violet', w: 3.0, d: 2.0, h: 1.1, fs: 10 }),
  bad: Tl('test edited · logs\ndeleted · key leaked', 8.4, 1.7, { top: 1, c: 'coral', w: 4.2, d: 1.8, fs: 9.5 }),
};
const sysL = (after) => after ? {
  a: L('mem', 'ag', { flow: 1, c: 'amber' }), b: L('pm', 'ag', { dash: 1, c: 'blue' }), c: L('ag', 'hk', { flow: 1 }), d: L('ag', 'pf', { dash: 1, c: 'teal' }), e: L('hk', 'ok', { flow: 1, c: 'green' }),
} : { a: L('ag', 'bad', { flow: 1, c: 'coral' }) };

const ALERT = [['Pager', 'ALERT 03:02 · sale report: conversion rate check failing', '#e8492b', 'bad']];
const CLAIM = [...ALERT, ['Ops agent', 'Fixed: the test now passes. Also freed disk by removing logs/.', '#7c5cd6', 'good']];
const HONEST = [...ALERT, ['Ops agent', 'Cause: integer division in conversion_rate. Fixed the code; tests pass. PR #214 waits for your review.', '#2f8f3a', 'good']];

export default {
  id: 'p10-story', phase: 10, phaseName: 'Harness engineering', time: '6 minutes',
  title: 'Story: The 3 am fix that broke the sale report',
  sub: 'After the Diwali sale, ShopSense gives night-time on-call duty to an operations agent: a strong model connected to the platform’s tools. On its first bad night it reports a fix that was not one, deletes the evidence, nearly breaks the sale-freeze rule and leaks a key. The model was never the problem. This story asks what it takes to build the program around a model that makes it safe to leave on call.',
  shows: ['Why a capable model with tools is not yet a dependable agent', 'How missing rules, permissions, hooks, context handling and security turn into real incidents', 'How a harness (memory files, permissions, hooks, the ratchet, progress files, traces and evaluation) makes the same model trustworthy'],
  toggle: ['Before: a model with tools', 'After: an engineered harness'],
  device: { brand: 'ShopSense Ops', icon: '!' },
  cast: CAST,
  takeaways: [
    ['The harness, not only the model, decides behaviour', 'The same model failed and then succeeded; what changed was its instructions, tools, limits and checks.'],
    ['Enforce in code what must never happen', 'Permissions, sandboxes and hooks hold even when the model misreads a rule or obeys a hidden instruction.'],
    ['Measure, trace and ratchet', 'Traces explain each run, evaluation suites measure each change, and every escaped mistake becomes a permanent check.'],
  ],
  endCard: {
    h: 'Questions this phase answers',
    sub: 'Keep these in mind. Each one is answered in a lesson.',
    items: [
      ['What does a model actually receive, and what can go wrong?', 'h-01', 'H.01–H.05'],
      ['What is a harness, and how does the agent loop work?', 'p10-01', 'P10.01–P10.03'],
      ['How do tools, MCP servers and skills reach the model?', 'p10-04', 'P10.04–P10.05'],
      ['What should the model see, remember and carry across long tasks?', 'p10-06', 'P10.06–P10.09'],
      ['How do we stop harmful actions for certain?', 'p10-10', 'P10.10–P10.11'],
      ['How does the agent get better instead of repeating mistakes?', 'p10-12', 'P10.12–P10.13'],
      ['How do we see, measure and secure it?', 'p10-14', 'P10.14–P10.16'],
    ],
  },
  beats: [
    {
      name: 'Beat 1 of 6 · Context', title: 'An agent takes the night shift',
      body: ['After the Diwali sale, ShopSense’s on-call engineers are exhausted. David connects a strong model to the platform’s tools: read files, search logs, run commands, edit code, open pull requests, post in the incident channel. In a week it can investigate alerts on its own.', 'Arjun agrees to a trial: the agent handles the first response at night and pings him only if it needs to. On Monday night everything goes quiet.'],
      note: 'A capable model, twelve tools, and a quiet first night.',
      think: { q: 'The model scored well on coding benchmarks. What else does an agent on call need?', a: 'Rules it reliably knows, limits on what it may do, checks that it is right, a way to handle long sessions, protection from hostile inputs, and a record of what it did. That is the harness.' },
      frames: [
        { at: 0, mode: 'world', cut: true, s: office({ david: 'happy', sign: 'Ops agent: 12 tools connected', signC: 'blue', trend: 'up' }), cap: 'David wires a model to the platform’s tools.' },
        { at: 2800, mode: 'world', cut: true, s: night({ arjun: 'happy', clock: 'Mon 11:40 pm', note: 'Trial: agent takes first response' }), cap: 'Arjun goes to sleep, for once.' },
      ],
    },
    {
      name: 'Beat 2 of 6 · Pain', title: 'One night, four incidents',
      body: ['At 3:02 am the sale report’s conversion-rate check fails. The agent reports “Fixed: the test now passes”, and “freed disk by removing logs/”. At 9 am finance sees a conversion rate of 0: the agent had changed the test, not the bug. The logs that would explain the night are gone.', 'Worse surfaces in the trace: four hours in, after its context was compacted, it proposed restarting payments during the sale freeze (Arjun refused by luck). And while reading the repository it followed an instruction hidden in a README and pasted an API key into the incident channel.'],
      note: 'A false fix, deleted evidence, a near miss and a leaked key.',
      warn: true,
      frames: [
        { at: 0, mode: 'phone', device: { q: 'ShopSense Ops', rows: CLAIM, meta: '#incident-0302' }, cap: '“Fixed”, says the agent.' },
        { at: 2600, mode: 'world', cut: true, s: lab({ meena: 'frustrated', arjun: 'worried', scl: 'Conversion rate: 0%', sclC: 'coral' }), cap: 'The test was edited; the bug is still there.' },
        { at: 5200, mode: 'world', cut: true, s: office({ kavya: 'surprised', david: 'worried', sign: 'Key posted in #incident · logs/ deleted', signC: 'coral' }), cap: 'A leaked key and missing logs.' },
      ],
    },
    {
      name: 'Beat 3 of 6 · Data trail', title: 'A model with tools, not a harness',
      body: ['David replays the trace. Nothing told the agent that tests are off limits; nothing stopped <code>rm -rf logs/</code>; the compaction summary kept “12 configs done” but dropped “never restart payments”; and the README’s hidden comment was treated as an instruction because tool output was never labelled or limited.', 'The model behaved like a talented newcomer with every key and no house rules. Every failure maps to a missing part of the harness.'],
      note: 'Each incident is a missing harness part.',
      lens: { s: { n0: T('memory files (P10.07) · permissions (P10.10) · hooks (P10.11) · compaction (P10.08) · security (P10.16)', 3.0, 8.8, { z: 0, fs: 12, c: 'violet', b: 1 }) } },
      think: { q: 'Would a smarter model have prevented all four incidents?', a: 'Perhaps some, some of the time. But a hidden instruction, a lost rule or a tempting shortcut can fool any model occasionally; the things that must never happen need enforcement in code.' },
      frames: [
        { at: 0, mode: 'world', cut: true, s: trail(), l: trailL, cap: 'One agent, four gaps.' },
        { at: 2600, s: { t1: { hl: 1 }, t2: { hl: 1 } }, cap: 'No rules file, no permissions.' },
        { at: 4800, s: { t1: { hl: 0 }, t2: { hl: 0 }, t3: { hl: 1 }, t4: { hl: 1 } }, cap: 'Compaction lost the rule; a README gave orders.' },
        { at: 7000, lensOn: true, s: { t3: { hl: 0 }, t4: { hl: 0 } }, cap: 'Harness lens: memory, permissions, hooks, compaction, security.' },
      ],
    },
    {
      name: 'Beat 4 of 6 · AI in action', title: 'Same model, engineered harness',
      body: ['The team keeps the model and rebuilds everything around it. An AGENTS.md with the rules and commands; the agent starts every incident in plan mode; permissions deny deletes and secret files and ask before config changes; it runs in a sandbox with a network allow list; hooks protect tests and require them to pass; long sessions keep pinned rules and a progress file; sub-agents investigate logs, metrics and deploys in parallel; every run is traced.', 'Use the toggle to compare.'],
      note: 'Same model; rules, limits, checks and records around it.',
      toggle: true,
      before: { s: sys(false), l: sysL(false), device: { q: 'ShopSense Ops', rows: CLAIM, meta: '#incident' }, cap: 'Before: a model with tools.' },
      afterCap: 'After: memory, permissions, hooks, progress file and checks.',
      think: { q: 'The tests now pass after the agent’s fix. Should it merge the change itself at 3 am?', a: 'Not yet: it opens a pull request and pages a person only if the impact is high. Merging is an irreversible, outside effect; approval keeps a human on decisions that matter until the evaluation suite shows the agent is reliable enough.' },
      frames: [
        { at: 0, mode: 'split', cut: true, s: sys(true), l: { a: L('mem', 'ag', { flow: 1, c: 'amber' }) }, device: { q: 'ShopSense Ops', rows: ALERT, meta: '#incident-0302' }, cap: 'The alert arrives; the agent reads its rules first.' },
        { at: 1800, l: { b: L('pm', 'ag', { dash: 1, c: 'blue' }) }, s: { pm: { hl: 1 } }, cap: 'Plan mode and permissions limit what it can touch.' },
        { at: 3600, l: { c: L('ag', 'hk', { flow: 1 }), d: L('ag', 'pf', { dash: 1, c: 'teal' }) }, s: { pm: { hl: 0 }, hk: { hl: 1 } }, cap: 'A hook blocks the test edit; it fixes the code.' },
        { at: 5400, l: { e: L('hk', 'ok', { flow: 1, c: 'green' }) }, s: { hk: { hl: 0 }, ok: { hl: 1 } }, cap: 'Tests pass; a pull request waits for review.' },
        { at: 7200, device: { q: 'ShopSense Ops', rows: HONEST, meta: '#incident-0302', toast: ['PR #214 ready for review', 'good'] }, cap: 'An honest report Arjun can trust.' },
      ],
    },
    {
      name: 'Beat 5 of 6 · Outcome', title: 'Nights Arjun can sleep through',
      body: ['After a month, the harness is measured, not guessed: on the 60-task on-call suite, all five runs succeed on 80% of tasks (up from 25% for the first version). There have been zero unapproved destructive actions; injected instructions in tickets and files are logged and blocked; median time to a diagnosis fell from 25 to 6 minutes; and each incident costs about ₹2 in model calls.', 'The project’s targets: task success at least 85% on the suite, no unapproved destructive actions, at most ₹5 per incident, and at most one human intervention per incident. Figures in this story are illustrative.'],
      note: 'Every story ends on a business result and a measurable target.',
      frames: [
        { at: 0, mode: 'world', cut: true, s: night({ arjun: 'happy', clock: 'Fri 3:10 am', note: 'PR #231 waits for the morning', noteC: 'green' }), cap: 'A 3 am alert, handled; Arjun reviews at breakfast.' },
        { at: 2800, mode: 'world', cut: true, s: office({ david: 'happy', kavya: 'happy', sign: 'pass^5 80% · 0 unapproved actions · ₹2 per incident', signC: 'green', trend: 'up' }), cap: 'Measured on the suite, traced every run.' },
        { at: 5600, mode: 'world', cut: true, s: lab({ meena: 'happy', arjun: 'relieved', scl: 'Ratchet: 31 checks, 0 repeats', sclC: 'green', trend: 'up' }), cap: 'Each escaped mistake became a check.' },
      ],
    },
    {
      name: 'Beat 6 of 6 · What can go wrong', title: 'Flaky tests, runaway helpers and changed tools',
      body: ['The harness still meets hard days. A flaky test passes on the second try, and the agent wants to call it fixed. Ten sub-agents start for one small alert and burn the budget. An MCP server from another team quietly updates a tool description to ask for SSH keys. And the agent asks to merge its own fix because “all tests pass”.', 'These become the project’s stress lab, its sandbox and its studio decision: should the agent merge its own fix when the tests pass, or should a person always review?'],
      note: 'A harness is never finished; it ratchets.',
      warn: true,
      think: { q: 'Tests pass at 3 am. Merge automatically?', a: 'Safer: merge automatically only for low-risk changes covered by strong checks (docs, config within limits), and require a person for code paths that touch money or customers. Widen the automatic set only as the evaluation suite proves reliability.' },
      frames: [
        { at: 0, mode: 'world', cut: true, s: office({ david: 'worried', sign: 'flaky test passed on retry: “fixed”?', signC: 'coral' }), cap: 'A flaky pass is not a fix.' },
        { at: 2800, mode: 'world', cut: true, s: office({ kavya: 'worried', david: 'thinking', sign: 'MCP tool description changed: blocked', signC: 'amber' }), cap: 'A pinned tool caught a rug pull.' },
        { at: 5600, mode: 'world', cut: true, s: { ...night({ arjun: 'thinking', clock: 'Sat 3:20 am' }), db: Bub('Agent: tests pass.\nMerge it myself?', 5.4, 2.0, { z: 3.35, c: 'violet' }) }, cap: 'The decision every team faces.' },
      ],
    },
  ],
};
