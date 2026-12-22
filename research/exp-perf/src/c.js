import { mount, unmount, flushSync } from 'svelte';
import Marks from './Marks.svelte';
import { makeData, stats, frame, settle, host, shuffle, gc } from './lib.js';
import { points } from './model.js';
const kinds = ['line', 'dots', 'dots-component', 'bars', 'dots-batched', 'canvas'];
window.run = async ({ iters = 12 } = {}) => {
  const out = {};
  for (const n of [1000, 5000, 10000]) { const acc = {}; const { pts } = points(makeData(n), 800, 400);
    for (let i = -2; i < iters; i++) for (const kind of shuffle([...kinds])) { const el = host(); let app; gc(); await settle(1);
      const r = await frame(() => { app = mount(Marks, { target: el, props: { pts, kind } }); flushSync(); }); await settle(1);
      const nodes = el.querySelectorAll('svg *').length; const u = await frame(() => { unmount(app); el.remove(); });
      if (i >= 0) (acc[kind] ??= []).push({ sync: r.sync, total: r.total, un: u.total, nodes }); }
    for (const k in acc) out[`${k}/${n}`] = { sync: stats(acc[k].map(r => r.sync)), total: stats(acc[k].map(r => r.total)), unmount: stats(acc[k].map(r => r.un)), nodes: acc[k][0].nodes }; }
  return out;
};
