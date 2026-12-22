import React from 'react'; import { createRoot } from 'react-dom/client'; import { flushSync as rflush } from 'react-dom';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip } from 'recharts';
import { mount, unmount, flushSync } from 'svelte'; import Fine from './Fine.svelte';
import { makeData, stats, frame, input, settle, host, sweep, shuffle, gc } from './lib.js';
const h = React.createElement;
const chart = (data, dots, anim = false) => h(LineChart, { width: 800, height: 400, data }, h(CartesianGrid), h(XAxis, { dataKey: 'name' }), h(YAxis), h(Tooltip, { isAnimationActive: false }), h(Line, { dataKey: 'uv', dot: dots, isAnimationActive: anim }));
const libs = {
  recharts: { go(el, data, dots) { const root = createRoot(el); rflush(() => root.render(chart(data, dots))); return () => root.unmount(); }, target: '.recharts-wrapper', ev: 'mousemove', tip: '.recharts-tooltip-label' },
  proto: { go(el, data, dots) { const a = mount(Fine, { target: el, props: { data, dots: dots ? 'overlay' : 'none' } }); flushSync(); return () => unmount(a); }, target: '.proto', ev: 'pointermove', tip: '.tip p' },
};
window.run = async ({ part = 'mount', hovers = 100 } = {}) => {
  const out = {}; const cases = [[1000, false, 20], [1000, true, 16], [10000, false, 12], [10000, true, 8]];
  if (part === 'mount') for (const [n, dots, it] of cases) { const data = makeData(n), acc = { recharts: [], proto: [] }, warm = n === 1000 ? 3 : 1;
    for (let i = -warm; i < it; i++) for (const lib of shuffle(Object.keys(libs))) { const el = host(); let stop; gc(); await settle(2); const m0 = await window.__metrics();
      const r = await frame(() => { stop = libs[lib].go(el, data, dots); }); await settle(4); const m1 = await window.__metrics();
      const nodes = el.querySelectorAll('*').length, len = [...el.querySelectorAll('path')].reduce((s, p) => Math.max(s, p.getAttribute('d')?.length ?? 0), 0);
      const u = await frame(stop); el.remove(); if (len < n * 5) throw Error(lib + ' path missing ' + len);
      if (i >= 0) acc[lib].push({ ...r, un: u.total, settled: (m1.TaskDuration - m0.TaskDuration) * 1000, nodes }); }
    for (const l in acc) out[`mount/${l}/${n}/${dots ? 'dots' : 'nodots'}`] = { sync: stats(acc[l].map(r => r.sync)), total: stats(acc[l].map(r => r.total)), settled: stats(acc[l].map(r => r.settled)), unmount: stats(acc[l].map(r => r.un)), nodes: acc[l][0].nodes }; }
  if (part === 'hover') for (const [n, dots] of cases) for (const lib of shuffle(Object.keys(libs))) { const L = libs[lib], data = makeData(n), el = host(), stop = L.go(el, data, dots); await settle(4);
      const t = el.querySelector(L.target), fire = sweep(t, L.ev, hovers); for (let k = 0; k < 10; k++) await input(() => fire(k)); gc();
      const total = [], hd = []; let changes = 0, last = ''; const m0 = await window.__metrics();
      for (let k = 0; k < hovers; k++) { const r = await input(() => fire(k)); total.push(r.total); hd.push(r.handler); const s = el.querySelector(L.tip)?.textContent ?? ''; if (s !== last) changes++; last = s; }
      const m1 = await window.__metrics(); out[`hover/${lib}/${n}/${dots ? 'dots' : 'nodots'}`] = { total: stats(total), handler: stats(hd), taskPerHover: (m1.TaskDuration - m0.TaskDuration) * 1000 / hovers, changes }; stop(); el.remove(); await settle(2); }
  if (part === 'anim') for (const n of [1000, 10000]) { const A = makeData(n, 1), B = makeData(n, 2), el = host(), root = createRoot(el); rflush(() => root.render(chart(A, false, true))); await new Promise(r => setTimeout(r, 2500));
      const P = () => el.querySelector('.recharts-line-curve').getAttribute('d'); let last = P(), moved = 0; const m0 = await window.__metrics(), ts = [], work = []; rflush(() => root.render(chart(B, false, true)));
      const end = performance.now() + 1300; while (performance.now() < end) { const r = await input(() => {}); work.push(r.total); ts.push(performance.now()); const d = P(); if (d !== last) moved++; last = d; }
      const m1 = await window.__metrics(); const dt = ts.slice(1).map((x, i) => x - ts[i]); out[`anim/recharts/${n}`] = { work: stats(work), interval: stats(dt), late: dt.filter(x => x > 20).length, frames: ts.length, moved, taskPerFrame: (m1.TaskDuration - m0.TaskDuration) * 1000 / ts.length }; root.unmount(); el.remove(); }
  return out;
};
