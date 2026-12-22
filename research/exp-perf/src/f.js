import { mount, unmount, flushSync } from 'svelte'; import Bars from './Bars.svelte'; import LineA from './LineA.svelte';
import { makeData, stats, frame, settle, host, shuffle, gc } from './lib.js'; import { points } from './model.js';
const text = {
  sequential(L, el) { const s = document.createElement('span'); s.style.cssText = 'position:absolute;top:-2000px;white-space:pre'; el.append(s); const w = L.map(t => { s.textContent = t; return s.getBoundingClientRect().width; }); s.remove(); return w; },
  batched(L, el) { const c = document.createElement('div'); c.style.cssText = 'position:absolute;top:-2000px;white-space:pre;contain:layout style'; const S = L.map(t => { const s = document.createElement('span'); s.style.position = 'absolute'; s.textContent = t; c.append(s); return s; }); el.append(c); const w = S.map(s => s.getBoundingClientRect().width); c.remove(); return w; },
  canvas(L) { const g = document.createElement('canvas').getContext('2d'); g.font = '12px sans-serif'; return L.map(t => g.measureText(t).width); },
};
window.run = async () => { const out = {};
  for (const n of [1000, 10000]) { const L = makeData(n).map(d => d.name), acc = {}; let ref, dev = {};
    for (let i = -1; i < 10; i++) for (const k of shuffle(Object.keys(text))) { const el = host(); await settle(1); const t0 = performance.now(), w = text[k](L, el), t = performance.now() - t0; if (k === 'sequential') ref = w; if (i >= 0) { (acc[k] ??= []).push(t); if (ref) dev[k] = Math.max(...[0, 9, 99, 999].map(j => Math.abs(w[j] - ref[j]))); } el.remove(); }
    for (const k in acc) out[`text/${k}/${n}`] = { ms: stats(acc[k]), maxDevPx: dev[k] }; }
  for (const [C, nm, Ns] of [[Bars, 'bars', [100, 1000, 5000]], [LineA, 'line', [1000, 10000]]]) for (const n of Ns) { const a = points(makeData(n, 1), 800, 400).pts, b = points(makeData(n, 2), 800, 400).pts;
    for (const mode of shuffle(['reactive', 'direct'])) { const el = host(), app = mount(C, { target: el, props: { a, b, mode } }); flushSync(); gc(); await settle(4); const rs = [];
      for (let k = -8; k < 60; k++) { const r = await frame(() => { app.set((k + 9) / 69); flushSync(); }); if (k >= 0) rs.push(r); }
      const dt = rs.slice(1).map((r, i) => r.ts - rs[i].ts); out[`anim-${nm}/${mode}/${n}`] = { sync: stats(rs.map(r => r.sync)), total: stats(rs.map(r => r.total)), interval: stats(dt), late: dt.filter(x => x > 20).length }; unmount(app); el.remove(); await settle(2); } }
  return out; };
