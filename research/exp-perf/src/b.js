import { mount, unmount, flushSync } from 'svelte';
import Fine from './Fine.svelte'; import Layered from './Layered.svelte'; import All from './All.svelte';
import { makeData, stats, input, settle, host, sweep, shuffle, gc } from './lib.js';
import { points, linearNearest, bisectNearest } from './model.js';
const cfg = { 'fine/path': [Fine, 'none'], 'all/path': [All, 'none'], 'fine/dots-overlay': [Fine, 'overlay'], 'fine/dots-self': [Fine, 'self'], 'all/dots': [All, 'overlay'], 'layered/dots': [Layered, 'overlay', false], 'layered-promoted/dots': [Layered, 'overlay', true] };
window.run = async ({ hovers = 100 } = {}) => {
  const out = {};
  for (const n of [1000, 10000]) for (const key of shuffle(Object.keys(cfg))) {
    const [C, dots, promote] = cfg[key], data = makeData(n), el = host(); const app = mount(C, { target: el, props: { data, dots, promote } }); flushSync(); await settle();
    const t = el.querySelector('.proto'), fire = sweep(t, 'pointermove', hovers); gc();
    for (let k = 0; k < 15; k++) await input(() => fire(k));
    const total = [], handler = []; let changes = 0, last = ''; const m0 = await window.__metrics();
    for (let k = 0; k < hovers; k++) { const r = await input(() => fire(k)); total.push(r.total); handler.push(r.handler); const s = el.querySelector('.tip p').textContent; if (s !== last) changes++; last = s; }
    const m1 = await window.__metrics();
    out[`${key}/${n}`] = { total: stats(total), handler: stats(handler), taskPerHover: (m1.TaskDuration - m0.TaskDuration) * 1000 / hovers, scriptPerHover: (m1.ScriptDuration - m0.ScriptDuration) * 1000 / hovers, changes };
    unmount(app); el.remove(); await settle(2);
  }
  // nearest lookup, microseconds per call
  for (const n of [1000, 10000, 100000]) { const { pts } = points(makeData(n), 800, 400); let s = 0;
    for (const [nm, f] of [['linear', linearNearest], ['bisect', bisectNearest]]) { const a = []; const reps = nm === 'linear' ? Math.max(5, 2e5 / n | 0) : 5000;
      for (let r = 0; r < 30; r++) { const t0 = performance.now(); for (let i = 0; i < reps; i++) s += f(pts, 60 + ((i * 131 + r * 17) % 735)); a.push((performance.now() - t0) * 1000 / reps); } out[`lookup-us/${nm}/${n}`] = stats(a); }
    window.__s = s; }
  // layout read in handler: 4 events per frame, each moves a tooltip; rect read every event vs cached
  for (const n of [0, 1000, 10000]) for (const mode of ['read', 'cached']) { const el = host(); el.innerHTML = `<svg width=800 height=400>${makeData(n).map((p, i) => `<text x="${i / n * 800}" y="${p.pv}">1</text>`).join('')}</svg><div style="position:absolute;top:0">tip</div>`; const tip = el.lastChild; await settle(); const a = []; let c = el.getBoundingClientRect(), z = 0;
    for (let k = 0; k < 40; k++) { const r = await input(() => { for (let e = 0; e < 4; e++) { const q = mode === 'read' ? el.getBoundingClientRect() : c; z += q.left; tip.style.left = (k * 4 + e) % 500 + 'px'; tip.textContent = 'tip ' + (k * 4 + e); } }); a.push(r.total); }
    out[`layoutread/${mode}/${n}`] = stats(a); el.remove(); await settle(2); window.__z = z; }
  // constructed worst case: other app code dirties a 3000-row flow block between events
  for (const mode of ['read', 'cached']) { const el = host(), big = document.createElement('div'); big.innerHTML = Array.from({ length: 3000 }, (_, i) => '<p>row ' + i + ' lorem ipsum dolor</p>').join(''); document.body.append(big); await settle(); const a = []; const c = el.getBoundingClientRect(); let z = 0;
    for (let k = 0; k < 30; k++) { const r = await input(() => { for (let e = 0; e < 4; e++) { big.style.width = 300 + ((k * 4 + e) % 7) + 'px'; z += (mode === 'read' ? el.getBoundingClientRect() : c).left; } }); a.push(r.total); }
    out['layoutread-dirtypage/' + mode] = stats(a); big.remove(); el.remove(); await settle(2); window.__z = z; }
  return out;
};
