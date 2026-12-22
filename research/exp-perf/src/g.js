import { stats, settle, host, shuffle, frame, makeData } from './lib.js'; import { points } from './model.js';
// a 3000-row flow block is dirtied before each event by "other app code"; the chart then moves its tooltip in rAF
window.run = async () => { const out = {}; const el = host(); el.innerHTML = '<svg width=800 height=400></svg><div style="position:absolute;top:0">tip</div>'; const tip = el.lastChild, big = document.createElement('div'); big.innerHTML = Array.from({ length: 3000 }, (_, i) => '<p>row ' + i + ' lorem ipsum dolor</p>').join(''); document.body.append(big); await settle(); let z = 0;
  const one = (mode, ev, k) => new Promise(res => { const ch = new MessageChannel(); let a, h = 0; ch.port1.onmessage = () => { ch.port1.close(); res(performance.now() - a + h); };
    requestAnimationFrame(() => { a = performance.now(); ch.port2.postMessage(0); }); const c = window.__c; let r = c;
    const t0 = performance.now(); for (let e = 0; e < ev; e++) { big.style.width = 300 + ((k * ev + e) % 7) + 'px'; if (mode === 'handler') r = el.getBoundingClientRect(); } h = performance.now() - t0;
    requestAnimationFrame(() => { if (mode === 'raf-first') r = el.getBoundingClientRect(); z += r.left; tip.style.transform = `translate(${k * 7 % 500}px,0)`; tip.textContent = 'tip ' + k; }); });
  window.__c = el.getBoundingClientRect();
  for (const ev of [1, 4]) for (const mode of shuffle(['handler', 'raf-first', 'cached'])) { const a = []; for (let k = -5; k < 40; k++) { const t = await one(mode, ev, k + 5); if (k >= 0) a.push(t); } out[`rect/${mode}/${ev}ev`] = stats(a); }
  big.remove(); el.remove();
  for (const n of [1000, 10000]) { const { pts } = points(makeData(n), 800, 400); for (const kind of shuffle(['circles', 'batched', 'canvas'])) { const h = host(); const r = v => Math.round(v * 10) / 10;
    const base = kind === 'circles' ? pts.map(p => `<circle cx="${p.x}" cy="${p.y}" r="3" fill="#fff" stroke="#8884d8"/>`).join('') : kind === 'batched' ? `<path fill="#fff" stroke="#8884d8" d="${pts.map(p => `M${r(p.x - 3)},${r(p.y)}a3,3 0 1,0 6,0a3,3 0 1,0 -6,0`).join('')}"/>` : '';
    h.innerHTML = (kind === 'canvas' ? '<canvas width=800 height=400 style="position:absolute"></canvas>' : '') + `<svg width=800 height=400 style="position:absolute">${base}<line y1="5" y2="370" stroke="#999"/><circle r="4" fill="#8884d8"/></svg>`;
    if (kind === 'canvas') { const g = h.querySelector('canvas').getContext('2d'); g.strokeStyle = '#8884d8'; g.fillStyle = '#fff'; for (const p of pts) { g.beginPath(); g.arc(p.x, p.y, 3, 0, 6.2832); g.fill(); g.stroke(); } }
    const svg = h.querySelector('svg'), dot = svg.lastChild, ln = dot.previousSibling; await settle(4); const a = [];
    for (let k = -10; k < 80; k++) { const p = pts[(k + 10) * 37 % 90 * Math.floor(n / 90)]; const f = await frame(() => { ln.setAttribute('x1', p.x); ln.setAttribute('x2', p.x); dot.setAttribute('cx', p.x); dot.setAttribute('cy', p.y); }); if (k >= 0) a.push(f.total); }
    out[`hoverpaint/${kind}/${n}`] = stats(a); h.remove(); await settle(2); } }
  window.__z = z; return out; };
