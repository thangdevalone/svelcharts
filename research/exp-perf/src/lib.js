// shared helpers: data, stats, frame timing
export const W = 800, H = 400;
export function makeData(n, seed = 1) {
  let s = seed, v = 50; const out = new Array(n);
  const rnd = () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
  for (let i = 0; i < n; i++) { v += rnd() * 10 - 5; out[i] = { name: 'p' + i, uv: Math.round(v * 100) / 100, pv: Math.round(rnd() * 1e4) / 100 }; }
  return out;
}
export function stats(a) {
  const s = Float64Array.from(a).sort(), n = s.length, q = p => s[Math.min(n - 1, Math.floor(p * n))];
  const r = x => Math.round(x * 1000) / 1000;
  return { n, median: r(q(.5)), p95: r(q(.95)), q1: r(q(.25)), q3: r(q(.75)), min: r(s[0]), max: r(s[n - 1]) };
}
export const nextFrame = () => new Promise(r => requestAnimationFrame(() => setTimeout(r, 0)));
export const settle = async (k = 3) => { for (let i = 0; i < k; i++) await nextFrame(); };
// run fn inside a rAF; total = script + style + layout + paint record + commit on the main thread
export const frame = fn => new Promise(res => {
  const ch = new MessageChannel();
  requestAnimationFrame(ts => {
    const t0 = performance.now(); let t1;
    ch.port1.onmessage = () => { const e = performance.now(); ch.port1.close(); res({ sync: t1 - t0, total: e - t0, ts }); };
    fn(); t1 = performance.now(); ch.port2.postMessage(0);
  });
});
// dispatch an input event; library may work in the handler and/or in its own rAF
export const input = fn => new Promise(res => {
  const ch = new MessageChannel(); let a, d;
  ch.port1.onmessage = () => { const e = performance.now(); ch.port1.close(); res({ handler: d, total: d + e - a }); };
  requestAnimationFrame(() => { a = performance.now(); ch.port2.postMessage(0); }); // registered first => runs first
  const t0 = performance.now(); fn(); d = performance.now() - t0;
});
export const host = () => { const el = document.createElement('div'); el.style.cssText = `position:relative;width:${W}px;height:${H}px`; document.body.append(el); return el; };
export const gc = () => window.gc && window.gc();
export const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
export function sweep(target, type, n) { // yields a function that fires event k of n
  const r = target.getBoundingClientRect(); const x0 = r.left + 70, x1 = r.right - 20, y = r.top + 150;
  const C = type.startsWith('pointer') ? PointerEvent : MouseEvent;
  return k => target.dispatchEvent(new C(type, { bubbles: true, cancelable: true, clientX: x0 + (x1 - x0) * ((k * 37 % n) / n), clientY: y, view: window }));
}
