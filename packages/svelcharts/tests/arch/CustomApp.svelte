<!-- Cells, and lines and areas that are drawn by a snippet. -->
<script lang="ts">
  import {
    Area,
    AreaChart,
    AreaRevealShape,
    Bar,
    BarChart,
    Cell,
    Curve,
    Line,
    LineChart,
    LineDrawShape,
    type AreaShapeProps,
    type LineShapeProps,
  } from 'svelcharts-src/index.js';
  import type { CustomModel } from './customModel.svelte.js';

  let { model }: { model: CustomModel } = $props();

  const data = ['A', 'B', 'C'].map((name, i) => ({ name, uv: 100 * (i + 1) }));
  const size = { width: 300, height: 200 };
  const motion = $derived({ isAnimationActive: model.animate });
</script>

{#snippet line({ isAnimating, revealed, ...props }: LineShapeProps)}
  <Curve {...props} stroke="red" class="own-line" data-moving={isAnimating} strokeOpacity={revealed} />
{/snippet}
{#snippet area({ isAnimating: _, revealed: __, ...props }: AreaShapeProps)}
  <Curve {...props} fill="red" class="own-area" />
{/snippet}

{#snippet drawnLine(props: LineShapeProps)}<LineDrawShape {...props} class="own-line" />{/snippet}
{#snippet revealedArea(props: AreaShapeProps)}<AreaRevealShape {...props} class="own-area" />{/snippet}

<LineChart {...size} {data}>
  <Line dataKey="uv" strokeDasharray={model.dashes} shape={model.keepsEntrance ? drawnLine : line} {...motion} />
</LineChart>
<AreaChart {...size} {data}>
  <Area dataKey="uv" shape={model.keepsEntrance ? revealedArea : area} {...motion} />
</AreaChart>
<BarChart {...size} {data}>
  <Bar dataKey="uv" fill="grey" {...motion}>
    {#each model.colors as fill, i (i)}<Cell {fill} />{/each}
  </Bar>
</BarChart>
