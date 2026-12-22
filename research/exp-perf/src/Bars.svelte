<script>
  let { a, b, mode, width = 800, height = 400 } = $props();
  let t = $state(0), g;
  const n = a.length, bw = Math.max(0.5, 735 / n * 0.8);
  const at = t => a.map((p, i) => { const y = p.y + (b[i].y - p.y) * t; return { x: p.x, y, h: height - y }; });
  const frame = $derived(at(mode === 'reactive' ? t : 0));
  let nodes;
  export const set = v => { if (mode === 'reactive') { t = v; return; } nodes ??= [...g.children]; const f = at(v); for (let i = 0; i < n; i++) { const e = nodes[i], p = f[i]; e.setAttribute('y', p.y); e.setAttribute('height', p.h); } };
</script>
<svg {width} {height}><g bind:this={g}>{#each frame as p, i (i)}<rect x={p.x} y={p.y} width={bw} height={p.h} fill="#8884d8" />{/each}</g></svg>
