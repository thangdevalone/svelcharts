<!-- Round charts and a funnel in which every part takes the place of another one of the same kind. -->
<script lang="ts">
  import {
    Funnel,
    FunnelChart,
    LabelList,
    Pie,
    PieChart,
    PolarAngleAxis,
    PolarGrid,
    PolarRadiusAxis,
    Radar,
    RadarChart,
    RadialBar,
    RadialBarChart,
  } from 'svelcharts-src/index.js';
  import type { SwapModel } from './swapModel.svelte.js';

  let { model }: { model: SwapModel } = $props();

  const still = { isAnimationActive: false };
  const size = { width: 300, height: 200 };
  const first = [
    { name: 'a', value: 3 },
    { name: 'b', value: 5 },
    { name: 'c', value: 4 },
  ];
  const second = first.map(({ name, value }) => ({ name: name.toUpperCase(), value: value * 10 }));
</script>

{#key model.key}
  <PieChart {...size}>
    {#if model.isFirst}
      <Pie data={first} {...still}><LabelList dataKey="name" /></Pie>
    {:else}
      <Pie data={second.slice(0, 2)} {...still}><LabelList dataKey="name" /></Pie>
    {/if}
  </PieChart>
  <RadarChart {...size} data={model.isFirst ? first : second}>
    {#if model.isFirst}
      <PolarGrid />
      <PolarAngleAxis dataKey="name" />
      <PolarRadiusAxis domain={[0, 10]} ticks={[0, 10]} />
      <Radar dataKey="value" {...still} />
    {:else}
      <PolarGrid gridType="circle" />
      <PolarAngleAxis dataKey="name" />
      <PolarRadiusAxis domain={[0, 100]} ticks={[0, 100]} />
      <Radar dataKey="value" {...still} />
      <Radar dataKey="value" {...still} />
    {/if}
  </RadarChart>
  <RadialBarChart {...size} data={first}>
    {#if model.isFirst}
      <RadialBar dataKey="value" {...still} />
    {:else}
      <RadialBar dataKey="value" {...still} />
      <RadialBar dataKey="value" {...still} />
    {/if}
  </RadialBarChart>
  <FunnelChart {...size}>
    {#if model.isFirst}
      <Funnel data={first} dataKey="value" {...still} />
    {:else}
      <Funnel data={second.slice(1)} dataKey="value" {...still} />
    {/if}
  </FunnelChart>
{/key}
