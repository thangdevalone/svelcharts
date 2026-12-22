<script>
  import { typedPath, d3path, lttb } from './model.js';
  let { a, b, kind, width = 800, height = 400 } = $props();
  let t = $state(0); export const set = v => { t = v; };
  const n = a.length, F = f => (s => { const o = new Float64Array(n); for (let i = 0; i < n; i++) o[i] = s[i][f]; return o; });
  let ax = F('x')(a), ay = F('y')(a), bx = F('x')(b), by = F('y')(b);
  if (kind === 'typed-lttb') { [ax, ay] = lttb(ax, ay, 1000); [bx, by] = lttb(bx, by, 1000); }
  const m = ax.length, ox = new Float64Array(m), oy = new Float64Array(m);
  const objs = t => d3path(a.map((p, i) => ({ ...p, x: p.x + (b[i].x - p.x) * t, y: p.y + (b[i].y - p.y) * t })));
  const typed = t => { for (let i = 0; i < m; i++) { ox[i] = ax[i] + (bx[i] - ax[i]) * t; oy[i] = ay[i] + (by[i] - ay[i]) * t; } return typedPath(ox, oy); };
  const fixed = kind.startsWith('reveal') ? typedPath(ax, ay) : '';
  const d = $derived(kind === 'objects' ? objs(t) : kind.startsWith('typed') ? typed(t) : fixed);
</script>
<svg {width} {height}>
  {#if kind === 'reveal-clip'}<clipPath id="cp"><rect width={width * t} {height} /></clipPath>{/if}
  {#if kind === 'reveal-dash'}<path {d} fill="none" stroke="#8884d8" pathLength="1" stroke-dasharray="{t} 1" />
  {:else}<path {d} fill="none" stroke="#8884d8" clip-path={kind === 'reveal-clip' ? 'url(#cp)' : null} />{/if}
</svg>
