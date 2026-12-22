import { flushSync } from 'svelte';
import { makeData, stats, gc, shuffle, nextFrame } from './lib.js';
import { points, d3path } from './model.js';
const mk = {
  proxy: init => { let data = $state(init); return { get: () => data, set: v => (data = v), push: p => { data.push(p); } }; },
  raw: init => { let data = $state.raw(init); return { get: () => data, set: v => (data = v), push: p => { data = [...data, p]; } }; },
};
function once(kind, n, seed) {
  const plain = makeData(n, seed), plain2 = makeData(n, seed + 1), r = {};
  let t = performance.now(); const box = mk[kind](plain); r.create = performance.now() - t;
  let w = $state(800), sink; let len = 0;
  t = performance.now();
  const stop = $effect.root(() => { const d = $derived(d3path(points(box.get(), w, 400).pts)); $effect(() => { sink = d; }); });
  flushSync(); r.first = performance.now() - t; len = sink.length;
  t = performance.now(); w = 801; flushSync(); r.recompute = performance.now() - t;
  t = performance.now(); box.push({ name: 'x', uv: 1, pv: 1 }); flushSync(); r.append = performance.now() - t;
  t = performance.now(); box.set(plain2); flushSync(); r.replace = performance.now() - t;
  t = performance.now(); stop(); r.destroy = performance.now() - t;
  if (!len || !sink.length) throw Error('no path');
  return r;
}
async function heap(kind, n) { // retained heap of the state + a derived reading it, beyond the plain data
  const plain = makeData(n, 9); gc(); await nextFrame(); gc(); const b = performance.memory.usedJSHeapSize;
  const box = mk[kind](plain); let sink; const stop = $effect.root(() => { $effect(() => { let s = 0; const d = box.get(); for (let i = 0; i < d.length; i++) s += d[i].uv; sink = s; }); }); flushSync();
  gc(); await nextFrame(); gc(); const a = performance.memory.usedJSHeapSize; stop(); return Math.round((a - b) / 1024) + (sink ? 0 : 0);
}
window.run = async () => {
  const out = {}; for (const k of ['proxy', 'raw']) for (let i = 0; i < 40; i++) once(k, 1000, i);
  for (const [n, it] of [[1000, 60], [10000, 40], [100000, 12]]) {
    const acc = { proxy: [], raw: [] };
    for (let i = 0; i < it; i++) for (const k of shuffle(['proxy', 'raw'])) { gc(); acc[k].push(once(k, n, i + 1)); if (i % 5 === 0) await nextFrame(); }
    for (const k in acc) { const o = (out[`${k}/${n}`] = {}); for (const f in acc[k][0]) o[f] = stats(acc[k].map(r => r[f])); o.heapKB = await heap(k, n); }
  }
  return out;
};
