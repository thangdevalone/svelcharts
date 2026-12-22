<script>
  import { points, d3path, bisectNearest, M } from './model.js';
  let { data, width = 800, height = 400, dots = 'none', promote = false } = $props();
  const m = $derived(points(data, width, height));
  const d = $derived(d3path(m.pts));
  let active = $state(-1), el, rect = null, raf = 0, cx = 0;
  const ap = $derived(active < 0 ? null : m.pts[active]);
  function move(e) { cx = e.clientX; if (!raf) raf = requestAnimationFrame(apply); }
  function apply() { raf = 0; rect ??= el.getBoundingClientRect(); active = bisectNearest(m.pts, cx - rect.left); }
</script>
<div class="proto" bind:this={el} onpointermove={move} onpointerleave={() => (active = -1)} style="position:relative">
<svg {width} {height}>
  {#each m.yt as t (t.v)}<line x1={M.l} x2={width - M.r} y1={t.y} y2={t.y} stroke="#ccc" /><text x={M.l - 8} y={t.y} text-anchor="end">{t.v}</text>{/each}
  {#each m.xt as t (t.v)}<line x1={t.x} x2={t.x} y1={M.t} y2={height - M.b} stroke="#ccc" /><text x={t.x} y={height - 10} text-anchor="middle">{t.v}</text>{/each}
  <path {d} fill="none" stroke="#8884d8" />
  {#if dots === 'overlay'}{#each m.pts as p (p.i)}<circle cx={p.x} cy={p.y} r="3" fill="#fff" stroke="#8884d8" />{/each}{/if}
  {#if dots === 'self'}{#each m.pts as p (p.i)}<circle cx={p.x} cy={p.y} r={active === p.i ? 5 : 3} fill="#fff" stroke="#8884d8" />{/each}{/if}
</svg>
<svg {width} {height} style="position:absolute;top:0;left:0;pointer-events:none;{promote ? 'will-change:transform' : ''}">
  {#if ap}<line x1={ap.x} x2={ap.x} y1={M.t} y2={height - M.b} stroke="#999" />{#if dots !== 'self'}<circle cx={ap.x} cy={ap.y} r="4" fill="#8884d8" />{/if}{/if}
</svg>
{#if ap}<div class="tip" style="position:absolute;top:0;left:0;pointer-events:none;border:1px solid #ccc;background:#fff;padding:8px;transform:translate({ap.x + 10}px,{ap.y}px)"><p>{data[active].name}</p><ul><li>uv : {data[active].uv}</li></ul></div>{/if}
</div>
