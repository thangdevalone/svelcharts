<script>
  // anti-pattern: a single derived model that also depends on the active index
  import { points, d3path, bisectNearest, M } from './model.js';
  let { data, width = 800, height = 400, dots = 'none' } = $props();
  let active = $state(-1), el, rect = null, raf = 0, cx = 0;
  const v = $derived.by(() => { const a = active, m = points(data, width, height); return { ...m, d: d3path(m.pts), a, ap: a < 0 ? null : m.pts[a] }; });
  function move(e) { cx = e.clientX; if (!raf) raf = requestAnimationFrame(apply); }
  function apply() { raf = 0; rect ??= el.getBoundingClientRect(); active = bisectNearest(v.pts, cx - rect.left); }
</script>
<div class="proto" bind:this={el} onpointermove={move} onpointerleave={() => (active = -1)} style="position:relative">
<svg {width} {height}>
  {#each v.yt as t (t.v)}<line x1={M.l} x2={width - M.r} y1={t.y} y2={t.y} stroke="#ccc" /><text x={M.l - 8} y={t.y} text-anchor="end">{t.v}</text>{/each}
  {#each v.xt as t (t.v)}<line x1={t.x} x2={t.x} y1={M.t} y2={height - M.b} stroke="#ccc" /><text x={t.x} y={height - 10} text-anchor="middle">{t.v}</text>{/each}
  <path d={v.d} fill="none" stroke="#8884d8" />
  {#if dots === 'overlay'}{#each v.pts as p (p.i)}<circle cx={p.x} cy={p.y} r="3" fill="#fff" stroke="#8884d8" />{/each}{/if}
  {#if v.ap}<line x1={v.ap.x} x2={v.ap.x} y1={M.t} y2={height - M.b} stroke="#999" /><circle cx={v.ap.x} cy={v.ap.y} r="4" fill="#8884d8" />{/if}
</svg>
{#if v.ap}<div class="tip" style="position:absolute;top:0;left:0;pointer-events:none;border:1px solid #ccc;background:#fff;padding:8px;transform:translate({v.ap.x + 10}px,{v.ap.y}px)"><p>{data[v.a].name}</p><ul><li>uv : {data[v.a].uv}</li></ul></div>{/if}
</div>
