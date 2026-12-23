<!-- Every kind of chart, with parts that come and go. -->
<script lang="ts">
  import {
    Area,
    Bar,
    Brush,
    CartesianGrid,
    ComposedChart,
    Legend,
    Line,
    Pie,
    PieChart,
    PolarAngleAxis,
    PolarGrid,
    Radar,
    RadarChart,
    RadialBar,
    RadialBarChart,
    ReferenceLine,
    ResponsiveContainer,
    Sankey,
    Scatter,
    SunburstChart,
    Tooltip,
    Treemap,
    XAxis,
    YAxis,
  } from 'svelcharts-src/index.js';
  import type { MemoryModel } from './memoryModel.svelte.js';

  let { model }: { model: MemoryModel } = $props();

  const size = { width: 300, height: 200 };
  const tree = $derived({ name: 'root', value: 1, children: model.rows.map((row) => ({ ...row, value: row.a, row })) });
  const flow = $derived({
    nodes: [{ name: 'from' }, ...model.rows],
    links: model.rows.map((row, i) => ({ source: 0, target: i + 1, value: row.a, row })),
  });
</script>

<div style="width: 400px; height: 250px">
  <ResponsiveContainer>
    <ComposedChart data={model.rows} syncId="memory">
      <CartesianGrid />
      <XAxis dataKey="name" />
      <YAxis width="auto" />
      <Tooltip />
      <Legend />
      {#if model.isFirst}
        <Bar dataKey="a" label />
        <Line dataKey="b" />
        <Brush dataKey="name" />
      {:else}
        <Area dataKey="a" />
        <Scatter dataKey="b" />
        <ReferenceLine y={3} label="limit" />
      {/if}
    </ComposedChart>
  </ResponsiveContainer>
</div>
<ComposedChart {...size} data={model.rows} syncId="memory">
  <XAxis dataKey="name" />
  <Tooltip />
  <Line dataKey="a" />
</ComposedChart>
<PieChart {...size}>
  <Tooltip />
  <Pie data={model.rows} dataKey="a" label />
</PieChart>
<RadarChart {...size} data={model.rows}>
  <PolarGrid />
  <PolarAngleAxis dataKey="name" />
  <Radar dataKey="a" />
</RadarChart>
<RadialBarChart {...size} data={model.rows}>
  <RadialBar dataKey="a" />
</RadialBarChart>
<Treemap {...size} data={tree.children}><Tooltip /></Treemap>
<SunburstChart {...size} data={tree}><Tooltip /></SunburstChart>
<Sankey {...size} data={flow}><Tooltip /></Sankey>
