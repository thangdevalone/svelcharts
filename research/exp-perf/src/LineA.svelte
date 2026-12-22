<script>
  import { d3path } from './model.js'; let { a, b, mode } = $props(); let t = $state(0), el;
  const at = t => d3path(a.map((p, i) => ({ x: p.x + (b[i].x - p.x) * t, y: p.y + (b[i].y - p.y) * t })));
  const d = $derived(at(mode === 'reactive' ? t : 0));
  export const set = v => { if (mode === 'reactive') t = v; else el.setAttribute('d', at(v)); };
</script>
<svg width="800" height="400"><path bind:this={el} {d} fill="none" stroke="#8884d8" /></svg>
