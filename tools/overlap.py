"""Automatic label check for every animation step.

Opens each lesson (and story beat) in a headless browser at desktop and phone sizes,
then measures every visible label in the diagram. It reports:
  * labels that overlap another label,
  * labels that run off the edge of the diagram,
  * labels covered by the legend or the step badge.

Usage:
  python3 tools/overlap.py dist-single/index.html p2-01,p2-02     # chosen lessons
  python3 tools/overlap.py dist-single/index.html all             # every ready lesson
Exit code is 1 when any problem is found.
"""
import asyncio
import json
import sys
from pathlib import Path

from playwright.async_api import async_playwright

MEASURE = r"""
() => {
  const stage = document.querySelector('#layer .stage') || document.querySelector('.stage');
  if (!stage) return null;
  const sr = stage.getBoundingClientRect();
  const eff = (el) => {                       // effective opacity through ancestors
    let o = 1;
    for (let n = el; n && n !== stage; n = n.parentElement) {
      const cs = getComputedStyle(n);
      if (cs.display === 'none' || cs.visibility === 'hidden') return 0;
      o *= parseFloat(cs.opacity || '1');
      const a = n.getAttribute && n.getAttribute('opacity');
      if (a !== null && a !== undefined && a !== '') o *= parseFloat(a);
    }
    return o;
  };
  const scr = (p) => {                        // polygon corners in screen pixels
    const m = p.getScreenCTM(); return [...p.points].map((q) => [m.a * q.x + m.c * q.y + m.e, m.b * q.x + m.d * q.y + m.f]);
  };
  const inside = (pt, poly) => {
    let c = false;
    for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
      const [xi, yi] = poly[i], [xj, yj] = poly[j];
      if ((yi > pt[1]) !== (yj > pt[1]) && pt[0] < ((xj - xi) * (pt[1] - yi)) / (yj - yi) + xi) c = !c;
    }
    return c;
  };
  const allShapes = [...stage.querySelectorAll('g.obj polygon')].filter((p) => !p.classList.contains('hl') && !p.classList.contains('zone') && eff(p) >= 0.5).map((p) => ({ p, poly: scr(p) }));
  const labels = [];
  for (const t of stage.querySelectorAll('svg text')) {
    const txt = (t.textContent || '').trim();
    if (!txt) continue;
    const r = t.getBoundingClientRect();
    if (r.width < 1 || r.height < 1) continue;
    if (eff(t) < 0.5) continue;
    const of = t.closest('[data-of]');
    const g = of ? stage.querySelector(`g.obj[data-id="${CSS.escape(of.dataset.of)}"]`) : t.closest('g.obj');
    const own = g ? [...g.querySelectorAll('polygon')].filter((p) => !p.classList.contains('hl')) : [];
    const cy = r.top + r.height / 2;
    let past = false, over = 0;
    if (own.length) {                          // a label on a shape must stay on that shape
      const polys = own.map(scr);
      for (const x of [r.left + 3, r.right - 3]) if (!polys.some((q) => inside([x, cy], q))) past = true;
    } else if (!of && !t.closest('g.obj') && !t.closest('g.bub') && !t.classList.contains('on')) {    // free text must not sit on top of shapes
      for (let k = 1; k <= 7; k++) {
        const pt = [r.left + (r.width * k) / 8, cy];
        if (allShapes.some((s) => inside(pt, s.poly))) over++;
      }
    }
    labels.push({ txt: txt.slice(0, 40), x: r.left, y: r.top, w: r.width, h: r.height, past, over });
  }
  const covers = [];
  for (const sel of ['.legend', '.badge', '.cap']) {
    const e = stage.querySelector(sel);
    if (e && e.offsetParent !== null) { const r = e.getBoundingClientRect(); covers.push({ what: sel.slice(1), x: r.left, y: r.top, w: r.width, h: r.height }); }
  }
  return { stage: { x: sr.left, y: sr.top, w: sr.width, h: sr.height }, labels, covers };
}
"""


def inter(a, b):
    w = min(a['x'] + a['w'], b['x'] + b['w']) - max(a['x'], b['x'])
    h = min(a['y'] + a['h'], b['y'] + b['h']) - max(a['y'], b['y'])
    return (w, h) if w > 0 and h > 0 else (0, 0)


def problems(m):
    out = []
    L, S = m['labels'], m['stage']
    for i in range(len(L)):
        for j in range(i + 1, len(L)):
            a, b = L[i], L[j]
            w, h = inter(a, b)
            if w > 3 and h > 3 and w * h > 0.10 * min(a['w'] * a['h'], b['w'] * b['h']):
                out.append(f"overlap: '{a['txt']}' / '{b['txt']}'")
    for a in L:
        if a.get('past'):
            out.append(f"past its shape: '{a['txt']}'")
        if a.get('over', 0) >= 2:
            out.append(f"text over a shape: '{a['txt']}'")
        if a['x'] < S['x'] - 2 or a['y'] < S['y'] - 2 or a['x'] + a['w'] > S['x'] + S['w'] + 2 or a['y'] + a['h'] > S['y'] + S['h'] + 2:
            out.append(f"off edge: '{a['txt']}'")
        for c in m['covers']:
            w, h = inter(a, c)
            if w > 2 and h > 2:
                out.append(f"under {c['what']}: '{a['txt']}'")
    return out


async def check(url, ids, sizes):
    found = {}
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        for (w, h, tag) in sizes:
            pg = await b.new_page(viewport={'width': w, 'height': h}, reduced_motion='reduce')
            if ids == ['all']:
                await pg.goto(url); await pg.wait_for_timeout(400)
                ids_here = await pg.evaluate("window.__qx.NAV.filter(x => !x.kind).map(x => x.id)")
            else:
                ids_here = ids
            for lid in ids_here:
                await pg.goto(f'{url}#{lid}'); await pg.wait_for_timeout(500)
                dots = '#s-dots' if lid.endswith('-story') else '#c-dots'
                k = await pg.locator(f'{dots} button').count()
                for i in range(k):
                    await pg.click(f'{dots} button[data-i="{i}"]'); await pg.wait_for_timeout(260)
                    m = await pg.evaluate(MEASURE)
                    if not m:
                        continue
                    for prob in problems(m):
                        found.setdefault(f'{lid} step {i + 1} [{tag}]', []).append(prob)
            await pg.close()
        await b.close()
    return found


if __name__ == '__main__':
    html = Path(sys.argv[1]).resolve()
    ids = sys.argv[2].split(',')
    res = asyncio.run(check(f'file://{html}', ids, [(1280, 900, 'desktop'), (390, 844, 'phone')]))
    for where, probs in res.items():
        print(where)
        for pr in sorted(set(probs)):
            print('   ', pr)
    print(f"{sum(len(set(v)) for v in res.values())} problem(s) in {len(res)} step view(s)")
    sys.exit(1 if res else 0)
