import { mount, unmount, flushSync } from 'svelte';
import Anim from './Anim.svelte';
import { makeData, stats, frame, settle, host, shuffle, gc } from './lib.js';
import { points } from './model.js';
window.run = async ({ frames = 75 } = {}) => {
  const out = {};
  for (const n of [1000, 10000]) { const a = points(makeData(n, 1), 800, 400).pts, b = points(makeData(n, 2), 800, 400).pts;
    const kinds = ['objects', 'typed', 'reveal-clip', 'reveal-dash']; if (n > 1000) kinds.push('typed-lttb');
    for (const kind of shuffle(kinds)) { const el = host(); const app = mount(Anim, { target: el, props: { a, b, kind } }); flushSync(); gc(); await settle(4);
      const rs = []; for (let k = -8; k < frames; k++) { const r = await frame(() => { app.set((k + 9) / (frames + 9)); flushSync(); }); if (k >= 0) rs.push(r); }
      const dt = rs.slice(1).map((r, i) => r.ts - rs[i].ts);
      const p = el.querySelector('path[stroke]'); const g = []; for (let k = 0; k < 10; k++) { p.setAttribute('d', p.getAttribute('d') + `M${k},0`); const t0 = performance.now(); p.getTotalLength(); g.push(performance.now() - t0); }
      out[`${kind}/${n}`] = { sync: stats(rs.map(r => r.sync)), total: stats(rs.map(r => r.total)), interval: stats(dt), late: dt.filter(x => x > 20).length, getTotalLength: stats(g) };
      unmount(app); el.remove(); await settle(2); } }
  return out;
};
