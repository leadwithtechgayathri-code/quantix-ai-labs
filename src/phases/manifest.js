// What is published, per phase, without loading the phase itself.
// tools/check.mjs verifies this list against the phase bundles before every build.
export const LOADERS = {
  w: () => import('./w.js'),
  d: () => import('./d.js'),
  p2: () => import('./p2.js'),
  p3: () => import('./p3.js'),
  g: () => import('./g.js'),
  p4: () => import('./p4.js'),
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
