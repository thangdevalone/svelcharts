<!-- Six kinds of charts in two blues, small and calm. -->
<script lang="ts">
  import type { Snippet } from 'svelte';
  import {
    Area,
    AreaChart,
    Bar,
    BarChart,
    BarStack,
    CartesianGrid,
    Line,
    LineChart,
    Pie,
    PieChart,
    PolarAngleAxis,
    PolarGrid,
    PolarRadiusAxis,
    Radar,
    RadarChart,
    ResponsiveContainer,
    Tooltip,
    Treemap,
    XAxis,
    YAxis,
  } from 'svelcharts';

  const [blue, light, pale, line] = ['#ff3e00', '#ffb59c', '#ffe3d9', '#e6e7eb'];

  const months = [
    { month: 'Jan', web: 24, app: 18 },
    { month: 'Feb', web: 30, app: 22 },
    { month: 'Mar', web: 27, app: 29 },
    { month: 'Apr', web: 36, app: 30 },
    { month: 'May', web: 44, app: 33 },
    { month: 'Jun', web: 49, app: 41 },
  ];
  const costs = [
    { name: 'Rent', value: 46, fill: blue },
    { name: 'Food', value: 30, fill: light },
    { name: 'Travel', value: 24, fill: pale },
  ];
  const players = [
    { skill: 'Speed', lena: 70, omar: 95 },
    { skill: 'Stamina', lena: 95, omar: 62 },
    { skill: 'Passing', lena: 84, omar: 50 },
    { skill: 'Shooting', lena: 48, omar: 90 },
    { skill: 'Defence', lena: 88, omar: 44 },
  ];
  const disk = [
    { name: 'Videos', size: 310, fill: blue },
    { name: 'Photos', size: 240, fill: light },
    { name: 'Projects', size: 180, fill: light },
    { name: 'Apps', size: 130, fill: pale },
    { name: 'Music', size: 95, fill: pale },
  ];

  const charts = [
    { title: 'Line', href: '/examples/#line-charts', chart: lines },
    { title: 'Bar', href: '/examples/#bar-charts', chart: bars },
    { title: 'Area', href: '/examples/#area-charts', chart: areas },
    { title: 'Pie and donut', href: '/examples/#Donut', chart: donut },
    { title: 'Radar', href: '/examples/#RadarCompare', chart: radar },
    { title: 'Treemap', href: '/examples/#TreemapDisk', chart: treemap },
  ] satisfies Array<{ title: string; href: string; chart: Snippet }>;
</script>

<div class="gallery">
  {#each charts as { title, href, chart } (title)}
    <article>
      <h3><a {href}>{title}</a></h3>
      <ResponsiveContainer width="100%" height={200} initialDimension={{ width: 310, height: 200 }}>
        {@render chart()}
      </ResponsiveContainer>
    </article>
  {/each}
</div>

{#snippet frame()}
  <CartesianGrid vertical={false} stroke={line} />
  <XAxis dataKey="month" axisLine={false} tickLine={false} />
  <YAxis width={28} axisLine={false} tickLine={false} tickCount={4} />
  <Tooltip />
{/snippet}

{#snippet lines()}
  <LineChart data={months} margin={{ top: 5, right: 12, bottom: 0, left: 0 }} title="Visits per month">
    {@render frame()}
    <Line type="monotone" dataKey="web" stroke={blue} strokeWidth={2.5} dot={false} />
    <Line type="monotone" dataKey="app" stroke={light} strokeWidth={2.5} dot={false} />
  </LineChart>
{/snippet}

{#snippet bars()}
  <BarChart data={months} margin={{ top: 5, right: 0, bottom: 0, left: 0 }} title="Orders per month">
    {@render frame()}
    <BarStack radius={[5, 5, 0, 0]}>
      <Bar dataKey="web" fill={blue} barSize={22} />
      <Bar dataKey="app" fill={light} barSize={22} />
    </BarStack>
  </BarChart>
{/snippet}

{#snippet areas()}
  <AreaChart data={months} margin={{ top: 5, right: 12, bottom: 0, left: 0 }} title="Sign-ups per month">
    {@render frame()}
    <Area type="monotone" stackId="all" dataKey="web" stroke={blue} fill={blue} fillOpacity={0.85} />
    <Area type="monotone" stackId="all" dataKey="app" stroke={light} fill={light} fillOpacity={0.6} />
  </AreaChart>
{/snippet}

{#snippet donut()}
  <PieChart title="Costs of a month">
    <Tooltip />
    <Pie
      data={costs}
      dataKey="value"
      innerRadius="58%"
      outerRadius="94%"
      startAngle={90}
      endAngle={-270}
      paddingAngle={2}
      cornerRadius={4}
    />
  </PieChart>
{/snippet}

{#snippet radar()}
  <RadarChart data={players} outerRadius="78%" cy="54%" title="Two players">
    <PolarGrid stroke={line} />
    <PolarAngleAxis dataKey="skill" />
    <PolarRadiusAxis domain={[0, 100]} tick={false} axisLine={false} />
    <Tooltip />
    <Radar dataKey="omar" name="Omar" stroke={light} fill={light} fillOpacity={0.5} />
    <Radar dataKey="lena" name="Lena" stroke={blue} fill={blue} fillOpacity={0.35} />
  </RadarChart>
{/snippet}

{#snippet treemap()}
  <Treemap data={disk} dataKey="size" title="Disk space in gigabytes">
    {#snippet content({ x, y, width, height, name, depth, fill })}
      {#if depth > 0}
        <rect x={x + 1.5} y={y + 1.5} width={width - 3} height={height - 3} rx="5" fill={String(fill)} />
        <text x={x + 12} y={y + 23} fill={fill === blue ? '#fff' : '#14161f'} font-size="13">{name}</text>
      {/if}
    {/snippet}
    <Tooltip formatter={(value) => `${value} GB`} />
  </Treemap>
{/snippet}

<style>
  .gallery {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 3rem 3.5rem;
  }
  article {
    min-width: 0;
  }
  h3 {
    margin: 0 0 1rem;
    font-size: 1.05rem;
  }
  a {
    color: inherit;
    text-decoration: none;
  }
  a:hover {
    color: var(--accent);
  }
  @media (max-width: 900px) {
    .gallery {
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 2.5rem;
    }
  }
  @media (max-width: 600px) {
    .gallery {
      grid-template-columns: minmax(0, 1fr);
    }
  }
</style>
