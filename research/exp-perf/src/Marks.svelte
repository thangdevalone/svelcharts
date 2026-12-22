<script>
  import Dot from './Dot.svelte'; import { d3path } from './model.js';
  let { pts, kind, width = 800, height = 400 } = $props();
  const r = v => Math.round(v * 10) / 10;
  const batched = p => { let s = ''; for (const q of p) s += `M${r(q.x - 3)},${r(q.y)}a3,3 0 1,0 6,0a3,3 0 1,0 -6,0`; return s; };
  const draw = c => { const g = c.getContext('2d'); g.strokeStyle = '#8884d8'; g.fillStyle = '#fff'; for (const p of pts) { g.beginPath(); g.arc(p.x, p.y, 3, 0, 6.2832); g.fill(); g.stroke(); } };
</script>
{#if kind === 'canvas'}<canvas {width} {height} {@attach draw}></canvas>{:else}
<svg {width} {height}>
  {#if kind === 'line'}<path d={d3path(pts)} fill="none" stroke="#8884d8" />
  {:else if kind === 'dots'}{#each pts as p (p.i)}<circle cx={p.x} cy={p.y} r="3" fill="#fff" stroke="#8884d8" />{/each}
  {:else if kind === 'dots-component'}{#each pts as p (p.i)}<Dot x={p.x} y={p.y} />{/each}
  {:else if kind === 'bars'}{#each pts as p (p.i)}<rect x={p.x} y={p.y} width="1" height={400 - p.y} fill="#8884d8" />{/each}
  {:else if kind === 'dots-batched'}<path d={batched(pts)} fill="#fff" stroke="#8884d8" />{/if}
</svg>{/if}
