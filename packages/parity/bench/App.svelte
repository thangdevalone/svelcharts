<script lang="ts">
  import {
    Area,
    AreaChart,
    Bar,
    BarChart,
    CartesianGrid,
    Heatmap,
    Line,
    LineChart,
    Pie,
    PieChart,
    Scatter,
    ScatterChart,
    Tooltip,
    XAxis,
    YAxis,
  } from 'svelcharts';
  import { GlobeChart, MapChart, MapDots, MapLines, MapRegions } from 'svelcharts/map';
  import type { BenchModel } from './model.svelte.js';

  let { model }: { model: BenchModel } = $props();

  const kind = $derived(model.kind);
  const data = $derived(model.data);
  const size = { width: 800, height: 400 };
  const motion = $derived({ isAnimationActive: model.animate });
</script>

{#snippet frame()}
  <CartesianGrid />
  <XAxis dataKey="name" />
  <YAxis />
  <Tooltip isAnimationActive={false} />
{/snippet}

{#if kind === 'line'}
  <LineChart {...size} {data}>
    {@render frame()}
    <Line dataKey="uv" dot={model.dot} {...motion} animationDuration={1000} />
  </LineChart>
{:else if kind === 'bars'}
  <BarChart {...size} {data}>
    {@render frame()}
    <Bar dataKey="uv" {...motion} />
  </BarChart>
{:else if kind === 'areas'}
  <AreaChart {...size} {data}>
    {@render frame()}
    <Area dataKey="uv" stackId="all" {...motion} />
    <Area dataKey="pv" stackId="all" {...motion} />
    <Area dataKey="amt" stackId="all" {...motion} />
  </AreaChart>
{:else if kind === 'scatter'}
  <ScatterChart {...size}>
    <CartesianGrid />
    <XAxis dataKey="uv" type="number" />
    <YAxis dataKey="pv" type="number" />
    <Tooltip isAnimationActive={false} />
    <Scatter {data} {...motion} />
  </ScatterChart>
{:else if kind === 'pie'}
  <PieChart {...size}>
    <Tooltip isAnimationActive={false} />
    <Pie {data} dataKey="amt" nameKey="name" {...motion} />
  </PieChart>
{:else if kind === 'heatmap'}
  <Heatmap
    {...size}
    data={data.map(({ uv }, i) => ({ x: i % 40, y: Math.floor(i / 40), value: uv }))}
    xKey="x"
    yKey="y"
    {...motion}
  />
{:else if kind === 'globe'}
  <GlobeChart width={400} height={400} autoRotate={model.animate ? 20 : 0}><MapDots /></GlobeChart>
{:else if kind === 'countries'}
  <MapChart {...size}>
    <MapRegions
      data={[
        { id: 'VNM', value: 9 },
        { id: 'BRA', value: 3 },
      ]}
    />
  </MapChart>
{:else}
  <MapChart {...size}>
    <MapDots />
    {#if kind === 'flow'}
      <MapLines data={data.map((_, i) => ({ from: [105.8, 21], to: [i * 28 - 170, ((i * 37) % 100) - 45] }))} flow />
    {/if}
  </MapChart>
{/if}
