// What is published, per phase, without loading the phase itself.
// tools/check.mjs verifies this list against the phase bundles before every build.
export const LOADERS = {
  w: () => import('./w.js'),
  d: () => import('./d.js'),
  p2: () => import('./p2.js'),
  p3: () => import('./p3.js'),
  g: () => import('./g.js'),
  p4: () => import('./p4.js'),
  a: () => import('./a.js'),
  p5: () => import('./p5.js'),
  p6: () => import('./p6.js'),
  p7: () => import('./p7.js'),
  s: () => import('./s.js'),
  p8: () => import('./p8.js'),
  o: () => import('./o.js'),
  p9: () => import('./p9.js'),
  h: () => import('./h.js'),
  p10: () => import('./p10.js'),
  p0: () => import('./p0.js'),
  p1: () => import('./p1.js'),
};

const range = (key, n) => Array.from({ length: n }, (_, i) => `${key}-${String(i + 1).padStart(2, '0')}`);

export const MANIFEST = {
  w: { ready: range('w', 10) },
  p0: {
    ready: range('p0', 20),
    story: { id: 'p0-story', title: 'Story: two numbers for one week' },
    project: { id: 'p0-project', title: 'Project: Sales Insights Pipeline' },
  },
  d: { ready: range('d', 4) },
  g: { ready: range('g', 2) },
  p4: {
    ready: range('p4', 20),
    story: { id: 'p4-story', title: 'Story: Rohit’s 500 descriptions' },
    project: { id: 'p4-project', title: 'Project: Brand-Voice Product Descriptions' },
  },
  a: { ready: range('a', 3) },
  p5: {
    ready: range('p5', 15),
    story: { id: 'p5-story', title: 'Story: Priya’s 11 pm question' },
    project: { id: 'p5-project', title: 'Project: Support Reply Assistant' },
  },
  p6: {
    ready: range('p6', 12),
    story: { id: 'p6-story', title: 'Story: Wedding silk, zero results' },
    project: { id: 'p6-project', title: 'Project: Similar Items and Duplicate Listings' },
  },
  p7: {
    ready: range('p7', 16),
    story: { id: 'p7-story', title: 'Story: The policy changed on Tuesday' },
    project: { id: 'p7-project', title: 'Project: Policy and Order Help Assistant' },
  },
  s: { ready: range('s', 3) },
  p8: {
    ready: range('p8', 15),
    story: { id: 'p8-story', title: 'Story: The refund that almost approved itself' },
    project: { id: 'p8-project', title: 'Project: Order Agent with Approvals' },
  },
  o: { ready: range('o', 5) },
  p9: {
    ready: range('p9', 20),
    story: { id: 'p9-story', title: 'Story: The night before the Diwali sale' },
    project: { id: 'p9-project', title: 'Project: Production Platform and Festival-Sale Readiness' },
  },
  h: { ready: range('h', 5) },
  p10: {
    ready: range('p10', 16),
    story: { id: 'p10-story', title: 'Story: The 3 am fix that broke the sale report' },
    project: { id: 'p10-project', title: 'Project: Supervised Operations Agent' },
  },

  p2: {
    ready: range('p2', 22),
    story: { id: 'p2-story', title: 'Story: Rohit’s 200 photos' },
    project: { id: 'p2-project', title: 'Project: Product Image Intelligence' },
  },
  p3: {
    ready: range('p3', 18),
    story: { id: 'p3-story', title: 'Story: Priya’s search' },
    project: { id: 'p3-project', title: 'Project: Review Insights and Semantic Search' },
  },
  p1: {
    ready: range('p1', 22),
    story: { id: 'p1-story', title: 'Story: Priya quietly stops ordering' },
    project: { id: 'p1-project', title: 'Project: Churn and Demand Forecasting' },
  },
};
