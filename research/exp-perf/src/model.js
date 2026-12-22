import { line } from 'd3-shape';
import { scaleLinear } from 'd3-scale';
export const M = { l: 60, r: 5, t: 5, b: 30 };
export function points(data, w, h) {
  let lo = 0, hi = -Infinity; const n = data.length;
  for (let i = 0; i < n; i++) { const v = data[i].uv; if (v < lo) lo = v; if (v > hi) hi = v; }
  const y = scaleLinear([lo, hi], [h - M.b, M.t]).nice(5), step = (w - M.l - M.r) / Math.max(1, n - 1), pts = new Array(n);
  for (let i = 0; i < n; i++) pts[i] = { x: M.l + i * step, y: y(data[i].uv), i };
  return { pts, step, yt: y.ticks(5).map(v => ({ v, y: y(v) })), xt: xticks(data, step) };
}
function xticks(data, step) { const out = [], k = Math.max(1, Math.ceil(data.length / 10)); for (let i = 0; i < data.length; i += k) out.push({ v: data[i].name, x: M.l + i * step }); return out; }
const L = line(p => p.x, p => p.y);
export const d3path = pts => L(pts);
// typed-array string builder, 1 decimal
export function typedPath(xs, ys, n = xs.length) {
  let s = 'M' + Math.round(xs[0] * 10) / 10 + ',' + Math.round(ys[0] * 10) / 10;
  for (let i = 1; i < n; i++) s += 'L' + Math.round(xs[i] * 10) / 10 + ',' + Math.round(ys[i] * 10) / 10;
  return s;
}
export function lttb(xs, ys, m) {
  const n = xs.length; if (m >= n || m < 3) return [xs, ys];
  const ox = new Float64Array(m), oy = new Float64Array(m), b = (n - 2) / (m - 2); let a = 0; ox[0] = xs[0]; oy[0] = ys[0];
  for (let i = 0; i < m - 2; i++) {
    const s = Math.floor(i * b) + 1, e = Math.floor((i + 1) * b) + 1, e2 = Math.min(Math.floor((i + 2) * b) + 1, n);
    let ax = 0, ay = 0; for (let j = e; j < e2; j++) { ax += xs[j]; ay += ys[j]; } const c = e2 - e || 1; ax /= c; ay /= c;
    let best = -1, bi = s; for (let j = s; j < e; j++) { const ar = Math.abs((xs[a] - ax) * (ys[j] - ys[a]) - (xs[a] - xs[j]) * (ay - ys[a])); if (ar > best) { best = ar; bi = j; } }
    ox[i + 1] = xs[bi]; oy[i + 1] = ys[bi]; a = bi;
  }
  ox[m - 1] = xs[n - 1]; oy[m - 1] = ys[n - 1]; return [ox, oy];
}
export function linearNearest(t, x) { const n = t.length; for (let i = 0; i < n; i++) { const c = t[i], nx = t[i + 1], pv = t[i - 1]; if (i === 0 && x <= (c.x + nx.x) / 2) return i; if (i === n - 1 && x > (c.x + pv.x) / 2) return i; if (i > 0 && i < n - 1 && x > (c.x + pv.x) / 2 && x <= (c.x + nx.x) / 2) return i; } return -1; }
export function bisectNearest(t, x) { let lo = 0, hi = t.length - 1; while (lo < hi) { const m = (lo + hi) >> 1; if (t[m].x < x) lo = m + 1; else hi = m; } return lo > 0 && x - t[lo - 1].x <= t[lo].x - x ? lo - 1 : lo; }
