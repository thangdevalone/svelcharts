<!-- Charts as posters: every one fills a field of colour. -->
<script lang="ts">
  import type { Snippet } from 'svelte';
  import {
    Area,
    AreaChart,
    Line,
    LineChart,
    Pie,
    PieChart,
    PolarAngleAxis,
    PolarGrid,
    PolarRadiusAxis,
    Radar,
    RadarChart,
    RadialBar,
    RadialBarChart,
    ResponsiveContainer,
    Sankey,
    Scatter,
    ScatterChart,
    Tooltip,
    Treemap,
    XAxis,
    YAxis,
    ZAxis,
  } from 'svelcharts';

  const [orange, teal, yellow, sky, ink] = ['#ff4a1c', '#00bfa5', '#ffc01f', '#c4ceff', '#17171c'];

  const months = [
    { month: 'Jan', web: 24, app: 18, shop: 30 },
    { month: 'Feb', web: 30, app: 22, shop: 26 },
    { month: 'Mar', web: 22, app: 34, shop: 38 },
    { month: 'Apr', web: 36, app: 30, shop: 30 },
    { month: 'May', web: 44, app: 26, shop: 48 },
    { month: 'Jun', web: 34, app: 44, shop: 40 },
    { month: 'Jul', web: 50, app: 48, shop: 52 },
  ];
  const costs = [
    { name: 'Rent', value: 46, fill: orange },
    { name: 'Food', value: 24, fill: ink },
    { name: 'Travel', value: 18, fill: teal },
    { name: 'Other', value: 12, fill: '#fff' },
  ];
  const players = [
    { skill: 'Speed', lena: 70, omar: 95 },
    { skill: 'Stamina', lena: 95, omar: 62 },
    { skill: 'Passing', lena: 84, omar: 50 },
    { skill: 'Shooting', lena: 48, omar: 90 },
    { skill: 'Defence', lena: 88, omar: 44 },
    { skill: 'Heading', lena: 60, omar: 82 },
  ];
  const disk = [
    { name: 'Videos', size: 310, fill: orange },
    { name: 'Photos', size: 240, fill: yellow },
    { name: 'Projects', size: 180, fill: sky },
    { name: 'Apps', size: 130, fill: ink },
    { name: 'Music', size: 95, fill: teal },
  ];
  const homes = [
    [38, 210, 25],
    [54, 265, 60],
    [66, 250, 33],
    [79, 390, 12],
    [92, 330, 80],
    [110, 455, 40],
    [134, 420, 95],
    [156, 560, 30],
  ].map(([area, price, age]) => ({ area, price, age }));
  const budget = {
    nodes: ['Salary', 'Extra', 'Budget', 'Housing', 'Food', 'Leisure', 'Savings'].map((name) => ({ name })),
    links: [
      { source: 0, target: 2, value: 2800 },
      { source: 1, target: 2, value: 600 },
      { source: 2, target: 3, value: 1350 },
      { source: 2, target: 4, value: 720 },
      { source: 2, target: 5, value: 580 },
      { source: 2, target: 6, value: 750 },
    ],
  };
  const goals = [
    { name: 'Sleep', share: 58, fill: sky },
    { name: 'Steps', share: 76, fill: teal },
    { name: 'Water', share: 92, fill: yellow },
  ];
  const server = [21, 34, 30, 54, 48, 71, 66, 84].map((load, i) => ({ hour: `${8 + i}:00`, load }));
</script>

{#snippet frame(chart: Snippet, width: number)}
  <ResponsiveContainer width="100%" height="100%" initialDimension={{ width, height: 400 }}>
    {@render chart()}
  </ResponsiveContainer>
{/snippet}

<div class="mosaic">
  <article class="wide" style:background="linear-gradient({orange} 90%, {ink} 90%)">
    <h3><a href="/examples/#area-charts">Areas</a></h3>
    {@render frame(areas, 900)}
  </article>
  <article style:background={yellow}>
    <h3><a href="/examples/#Donut">Donuts</a></h3>
    {@render frame(donut, 450)}
  </article>
  <article style:background={ink} style:color="#fff">
    <h3><a href="/examples/#RadarCompare">Radars</a></h3>
    {@render frame(radar, 450)}
  </article>
  <article style:background={teal}>
    <h3><a href="/examples/#Bubbles">Bubbles</a></h3>
    {@render frame(bubbles, 450)}
  </article>
  <article class="plain">
    <h3 class="over"><a href="/examples/#TreemapDisk">Treemaps</a></h3>
    {@render frame(treemap, 450)}
  </article>
  <article style:background={ink} style:color="#fff">
    <h3><a href="/examples/#RadialGoals">Rings</a></h3>
    {@render frame(rings, 450)}
  </article>
  <article class="wide" style:background={sky}>
    <h3><a href="/examples/#SankeyBudget">Sankeys</a></h3>
    {@render frame(sankey, 900)}
  </article>
  <article class="full" style:background={yellow}>
    <h3><a href="/examples/#line-charts">Lines, bars and all the rest</a></h3>
    {@render frame(line, 1360)}
  </article>
</div>

{#snippet areas()}
  <AreaChart data={months} margin={{ top: 90, right: 0, bottom: 0, left: 0 }} title="Orders per month">
    <XAxis hide dataKey="month" />
    <Tooltip />
    <Area type="monotone" stackId="all" dataKey="web" stroke="none" fill={ink} fillOpacity={1} />
    <Area type="monotone" stackId="all" dataKey="app" stroke="none" fill={sky} fillOpacity={1} />
    <Area type="monotone" stackId="all" dataKey="shop" stroke="none" fill={yellow} fillOpacity={1} />
  </AreaChart>
{/snippet}

{#snippet donut()}
  <PieChart title="Costs of a month">
    <Tooltip />
    <Pie
      data={costs}
      dataKey="value"
      cy="57%"
      innerRadius="34%"
      outerRadius="76%"
      stroke="none"
      startAngle={90}
      endAngle={-270}
    />
  </PieChart>
{/snippet}

{#snippet radar()}
  <RadarChart data={players} cy="56%" outerRadius="74%" title="Two players">
    <PolarGrid stroke="#55555f" />
    <PolarAngleAxis dataKey="skill" tick={{ fill: '#fff' }} />
    <PolarRadiusAxis domain={[0, 100]} tick={false} axisLine={false} />
    <Tooltip />
    <Radar dataKey="lena" name="Lena" fill={teal} fillOpacity={0.9} />
    <Radar dataKey="omar" name="Omar" fill={orange} fillOpacity={0.85} />
  </RadarChart>
{/snippet}

{#snippet bubbles()}
  <ScatterChart margin={{ top: 90, right: 60, bottom: 50, left: 50 }} title="Price by area">
    <XAxis hide type="number" dataKey="area" name="Area" unit=" m²" domain={['dataMin', 'dataMax']} />
    <YAxis hide type="number" dataKey="price" name="Price" unit="k" domain={['dataMin', 'dataMax']} />
    <ZAxis dataKey="age" name="Age" unit=" years" range={[500, 5200]} />
    <Tooltip cursor={false} />
    <Scatter data={homes} fill={ink} fillOpacity={0.88} />
  </ScatterChart>
{/snippet}

{#snippet treemap()}
  <Treemap data={disk} dataKey="size" title="Disk space in gigabytes">
    {#snippet content({ x, y, width, height, name, value, depth, fill })}
      {#if depth > 0}
        <rect {x} {y} {width} {height} fill={String(fill)} />
        <text x={x + 16} y={y + height - 16} fill={fill === ink ? '#fff' : ink} font-size="16" font-weight="700">
          {name}
          {#if width > 110}<tspan font-weight="500">{value}</tspan>{/if}
        </text>
      {/if}
    {/snippet}
    <Tooltip formatter={(value) => `${value} GB`} />
  </Treemap>
{/snippet}

{#snippet rings()}
  <RadialBarChart
    data={goals}
    cy="57%"
    innerRadius="22%"
    outerRadius="80%"
    startAngle={90}
    endAngle={-270}
    title="Goals of today"
  >
    <PolarAngleAxis type="number" domain={[0, 100]} tick={false} axisLine={false} />
    <Tooltip formatter={(value) => `${value}%`} />
    <RadialBar dataKey="share" background={{ fill: '#33333c' }} cornerRadius={40} />
  </RadialBarChart>
{/snippet}

{#snippet sankey()}
  <Sankey
    data={budget}
    nodeWidth={18}
    nodePadding={22}
    margin={{ top: 90, right: 110, bottom: 36, left: 32 }}
    node={{ fill: ink, fillOpacity: 1 }}
    link={{ stroke: orange, strokeOpacity: 1 }}
    label={{ position: 'right', fill: ink, fontSize: 15, fontWeight: 600 }}
    title="A monthly budget"
  >
    <Tooltip formatter={(value) => `€${value}`} />
  </Sankey>
{/snippet}

{#snippet line()}
  <LineChart data={server} margin={{ top: 90, right: 40, bottom: 30, left: 40 }} title="Load of a server">
    <XAxis hide dataKey="hour" />
    <YAxis hide domain={[0, 100]} />
    <Tooltip formatter={(value) => `${value}%`} />
    <Line
      type="monotone"
      dataKey="load"
      stroke={ink}
      strokeWidth={14}
      strokeLinecap="round"
      dot={{ r: 15, fill: orange, stroke: yellow, strokeWidth: 6 }}
      activeDot={{ r: 20, fill: '#fff', stroke: ink, strokeWidth: 6 }}
    />
  </LineChart>
{/snippet}

<style>
  .mosaic {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
  article {
    position: relative;
    height: clamp(21rem, 31vw, 30rem);
    min-width: 0;
    color: var(--ink);
  }
  .wide {
    grid-column: span 2;
  }
  .full {
    grid-column: 1 / -1;
    height: clamp(17rem, 25vw, 24rem);
  }
  h3 {
    position: absolute;
    z-index: 1;
    top: 1.5rem;
    left: 1.75rem;
    margin: 0;
    color: inherit;
    font-size: clamp(1.5rem, 2.4vw, 2.1rem);
  }
  .over {
    pointer-events: none;
  }
  a {
    pointer-events: auto;
    color: inherit;
    text-decoration: none;
  }
  a:hover {
    text-decoration: underline;
    text-underline-offset: 0.15em;
  }
  @media (max-width: 900px) {
    .mosaic {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }
  }
  @media (max-width: 640px) {
    .mosaic {
      grid-template-columns: minmax(0, 1fr);
    }
    .wide {
      grid-column: auto;
    }
  }
</style>
