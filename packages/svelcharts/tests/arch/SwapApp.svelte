<!-- Every kind of part, exchanged for another one of its kind in a single update. -->
<script lang="ts">
  import {
    Bar,
    CartesianGrid,
    ComposedChart,
    Legend,
    Line,
    ReferenceLine,
    Tooltip,
    XAxis,
    YAxis,
  } from 'svelcharts-src/index.js';

  let { model }: { model: { isFirst: boolean; key: number } } = $props();

  const data = [
    { a: 3, b: 30 },
    { a: 5, b: 50 },
  ];
  const still = { isAnimationActive: false };
</script>

<ComposedChart {data} width={400} height={200}>
  {#if model.isFirst}
    <XAxis dataKey="a" />
    <YAxis domain={[0, 10]} ticks={[0, 10]} />
    <Bar dataKey="a" {...still} />
    <ReferenceLine y={2} label="first" />
  {:else}
    <XAxis dataKey="b" />
    <YAxis domain={[0, 100]} ticks={[0, 100]} />
    <Line dataKey="b" {...still} />
    <ReferenceLine y={20} label="second" />
  {/if}
  {#key model.key}
    <CartesianGrid />
    <Legend />
    <Tooltip {...still} />
    <Line dataKey="a" {...still} />
  {/key}
</ComposedChart>
