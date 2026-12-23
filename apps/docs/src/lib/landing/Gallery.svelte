<!-- Charts as they stand in reports: one strong colour, the rest dark and grey. -->
<script lang="ts">
  import type { Snippet } from 'svelte';
  import {
    Area,
    Bar,
    BarChart,
    BarStack,
    CartesianGrid,
    Cell,
    ComposedChart,
    Funnel,
    FunnelChart,
    LabelList,
    Legend,
    Line,
    LineChart,
    Pie,
    PieChart,
    PolarAngleAxis,
    PolarGrid,
    PolarRadiusAxis,
    Radar,
    RadarChart,
    ReferenceLine,
    ResponsiveContainer,
    Sankey,
    Scatter,
    ScatterChart,
    Tooltip,
    Treemap,
    XAxis,
    YAxis,
  } from 'svelcharts';
  import InView from './InView.svelte';

  const [orange, ink, grey, pale, line] = ['#ff3e00', '#2a2e3a', '#a7adba', '#e3e6ec', '#ebedf1'];

  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const now = [212, 226, 241, 238, 264, 281, 276, 302, 318, 334, 351, 372];
  const before = [198, 204, 210, 221, 226, 232, 241, 247, 252, 266, 271, 289];
  const revenue = months.map((month, i) => ({ month, 'this year': now[i]!, 'last year': before[i]! }));
  const sum = (values: number[]) => values.reduce((a, b) => a + b, 0);
  const total = `€${(sum(now) / 1000).toFixed(2)}M`;
  const growth = `${Math.round((sum(now) / sum(before) - 1) * 100)}% more than last year`;

  const channels = [
    { name: 'Online', value: 54, fill: orange },
    { name: 'Shops', value: 28, fill: ink },
    { name: 'Partners', value: 18, fill: grey },
  ];
  const orders = [
    { quarter: 'Q1', new: 34, returning: 48 },
    { quarter: 'Q2', new: 41, returning: 52 },
    { quarter: 'Q3', new: 46, returning: 61 },
    { quarter: 'Q4', new: 58, returning: 66 },
  ];
  const countries = [
    { country: 'Germany', sales: 86 },
    { country: 'France', sales: 71 },
    { country: 'Vietnam', sales: 64 },
    { country: 'Spain', sales: 43 },
    { country: 'Poland', sales: 29 },
  ];
  const answers = [
    { day: 'Mon', minutes: 34 },
    { day: 'Tue', minutes: 29 },
    { day: 'Wed', minutes: 31 },
    { day: 'Thu', minutes: 22 },
    { day: 'Fri', minutes: 18 },
    { day: 'Sat', minutes: 21 },
    { day: 'Sun', minutes: 14 },
  ];
  const money = {
    nodes: ['Products', 'Services', 'Income', 'Salaries', 'Marketing', 'Rent', 'Profit'].map((name) => ({ name })),
    links: [
      { source: 0, target: 2, value: 620 },
      { source: 1, target: 2, value: 280 },
      { source: 2, target: 3, value: 390 },
      { source: 2, target: 4, value: 160 },
      { source: 2, target: 5, value: 110 },
      { source: 2, target: 6, value: 240 },
    ],
  };
  const teams = [
    { skill: 'Speed', now: 86, before: 62 },
    { skill: 'Quality', now: 78, before: 70 },
    { skill: 'Price', now: 64, before: 72 },
    { skill: 'Support', now: 91, before: 58 },
    { skill: 'Range', now: 70, before: 55 },
  ];
  const costs = [
    { name: 'Salaries', size: 390, fill: orange },
    { name: 'Marketing', size: 160, fill: ink },
    { name: 'Rent', size: 110, fill: grey },
    { name: 'Tools', size: 70, fill: pale },
    { name: 'Travel', size: 50, fill: pale },
  ];
  const steps = [
    { step: 'Visits', people: 5200, fill: orange },
    { step: 'Trials', people: 2900, fill: ink },
    { step: 'Customers', people: 1300, fill: grey },
  ];
  const deals = [
    [12, 18],
    [18, 24],
    [22, 21],
    [27, 38],
    [33, 35],
    [38, 49],
    [44, 46],
    [51, 63],
    [57, 58],
    [63, 74],
    [70, 71],
    [78, 88],
  ].map(([days, size]) => ({ days, size }));

  const charts = [
    { title: 'Revenue', note: `${total}, ${growth}`, href: '/examples/#Composed', chart: revenues, isWide: true },
    { title: 'Sales by channel', note: 'Share of all orders', href: '/examples/#Donut', chart: donut },
    { title: 'Orders', note: 'New and returning customers', href: '/examples/#RoundedStack', chart: stacks },
    { title: 'Sales by country', note: 'In thousands of euros', href: '/examples/#BarLabels', chart: bars },
    { title: 'Time to answer', note: 'The goal is 25 minutes', href: '/examples/#Annotation', chart: goal },
    {
      title: 'Where the money goes',
      note: 'In thousands of euros',
      href: '/examples/#SankeyBudget',
      chart: flow,
      isWide: true,
    },
    { title: 'Customer survey', note: 'This year and last year', href: '/examples/#RadarCompare', chart: radar },
    { title: 'Costs', note: 'As large as their share', href: '/examples/#TreemapDisk', chart: tiles },
    { title: 'From visit to customer', note: 'Last 30 days', href: '/examples/#FunnelSteps', chart: funnel },
    { title: 'Deals', note: 'Size by days until signed', href: '/examples/#Bubbles', chart: points },
  ] satisfies Array<{ title: string; note: string; href: string; chart: Snippet; isWide?: boolean }>;
</script>

<div class="gallery">
  {#each charts as { title, note, href, chart, isWide } (title)}
    <article class={{ wide: isWide }}>
      <header>
        <h3>{title}</h3>
        <a {href} aria-label="Code of a chart like {title}">Code</a>
        <p>{note}</p>
      </header>
      <InView>
        <ResponsiveContainer width="100%" height={220} initialDimension={{ width: isWide ? 700 : 320, height: 220 }}>
          {@render chart()}
        </ResponsiveContainer>
      </InView>
    </article>
  {/each}
</div>

{#snippet revenues()}
  <ComposedChart data={revenue} margin={{ top: 8, right: 14, bottom: 0, left: 0 }} title="Revenue per month">
    <CartesianGrid vertical={false} stroke={line} />
    <XAxis dataKey="month" axisLine={false} tickLine={false} />
    <YAxis width={48} axisLine={false} tickLine={false} tickCount={4} tickFormatter={(value) => `€${value}k`} />
    <Tooltip formatter={(value) => `€${value}k`} />
    <Area
      type="monotone"
      dataKey="this year"
      stroke={orange}
      strokeWidth={2.5}
      fill={orange}
      fillOpacity={0.1}
      activeDot={{ r: 5 }}
    />
    <Line type="monotone" dataKey="last year" stroke={grey} strokeWidth={2} strokeDasharray="5 5" dot={false} />
  </ComposedChart>
{/snippet}

{#snippet donut()}
  <PieChart title="Sales by channel">
    <Tooltip formatter={(value) => `${value}%`} />
    <Legend iconType="circle" iconSize={9} />
    <Pie
      data={channels}
      dataKey="value"
      innerRadius="62%"
      outerRadius="98%"
      startAngle={90}
      endAngle={-270}
      stroke="#fff"
      strokeWidth={3}
    />
  </PieChart>
{/snippet}

{#snippet stacks()}
  <BarChart data={orders} margin={{ top: 8, right: 0, bottom: 0, left: 0 }} title="Orders per quarter">
    <CartesianGrid vertical={false} stroke={line} />
    <XAxis dataKey="quarter" axisLine={false} tickLine={false} />
    <YAxis width={34} axisLine={false} tickLine={false} tickCount={4} />
    <Tooltip cursor={{ fill: '#f5f6f8' }} />
    <Legend iconType="circle" iconSize={9} />
    <BarStack radius={[4, 4, 0, 0]}>
      <Bar dataKey="returning" fill={ink} barSize={34} />
      <Bar dataKey="new" fill={orange} barSize={34} />
    </BarStack>
  </BarChart>
{/snippet}

{#snippet bars()}
  <BarChart
    data={countries}
    layout="vertical"
    margin={{ top: 0, right: 34, bottom: 0, left: 0 }}
    title="Sales by country"
  >
    <XAxis type="number" hide />
    <YAxis type="category" dataKey="country" width={70} axisLine={false} tickLine={false} />
    <Tooltip cursor={{ fill: '#f5f6f8' }} />
    <Bar dataKey="sales" fill={pale} barSize={20} radius={[0, 4, 4, 0]} label={{ position: 'right', fill: ink }}>
      {#each countries as { country }, i (country)}<Cell fill={i === 0 ? orange : '#c9ced8'} />{/each}
    </Bar>
  </BarChart>
{/snippet}

{#snippet goal()}
  <LineChart data={answers} margin={{ top: 8, right: 14, bottom: 0, left: 0 }} title="Minutes until the first answer">
    <CartesianGrid vertical={false} stroke={line} />
    <XAxis dataKey="day" axisLine={false} tickLine={false} />
    <YAxis width={34} axisLine={false} tickLine={false} tickCount={4} />
    <Tooltip formatter={(value) => `${value} min`} />
    <ReferenceLine y={25} stroke={ink} strokeDasharray="4 4" />
    <Line dataKey="minutes" stroke={orange} strokeWidth={2.5} dot={{ r: 3.5, fill: '#fff', strokeWidth: 2 }} />
  </LineChart>
{/snippet}

{#snippet flow()}
  <Sankey
    data={money}
    nodeWidth={8}
    nodePadding={20}
    margin={{ top: 8, right: 76, bottom: 8, left: 0 }}
    node={{ fill: ink, fillOpacity: 1 }}
    link={{ stroke: orange, strokeOpacity: 0.14 }}
    label={{ position: 'right', fill: '#434857' }}
    title="Income and costs"
  >
    <Tooltip formatter={(value) => `€${value}k`} />
  </Sankey>
{/snippet}

{#snippet radar()}
  <RadarChart data={teams} outerRadius="76%" cy="54%" title="Results of a survey">
    <PolarGrid stroke={pale} />
    <PolarAngleAxis dataKey="skill" />
    <PolarRadiusAxis domain={[0, 100]} tick={false} axisLine={false} />
    <Tooltip />
    <Radar dataKey="before" stroke={grey} strokeWidth={1.5} fill={grey} fillOpacity={0.15} />
    <Radar dataKey="now" stroke={orange} strokeWidth={2} fill={orange} fillOpacity={0.12} />
  </RadarChart>
{/snippet}

{#snippet tiles()}
  <Treemap data={costs} dataKey="size" title="Costs">
    {#snippet content({ x, y, width, height, name, depth, fill })}
      {#if depth > 0}
        <rect x={x + 1.5} y={y + 1.5} width={width - 3} height={height - 3} rx="3" fill={String(fill)} />
        <text x={x + 12} y={y + 24} fill={fill === orange || fill === ink ? '#fff' : '#14161f'} font-size="13">
          {name}
        </text>
      {/if}
    {/snippet}
    <Tooltip formatter={(value) => `€${value}k`} />
  </Treemap>
{/snippet}

{#snippet funnel()}
  <FunnelChart margin={{ top: 4, right: 84, bottom: 4, left: 0 }} title="From visit to customer">
    <Tooltip />
    <Funnel data={steps} dataKey="people" nameKey="step" lastShapeType="rectangle" stroke="#fff" strokeWidth={3}>
      <LabelList dataKey="step" position="right" fill="#434857" />
      <LabelList dataKey="people" position="center" fill="#fff" fontWeight={600} />
    </Funnel>
  </FunnelChart>
{/snippet}

{#snippet points()}
  <ScatterChart margin={{ top: 8, right: 14, bottom: 0, left: 0 }} title="Size of deals by days">
    <CartesianGrid stroke={line} />
    <XAxis type="number" dataKey="days" name="Days" axisLine={false} tickLine={false} />
    <YAxis
      type="number"
      dataKey="size"
      name="Size"
      unit="k"
      width={40}
      axisLine={false}
      tickLine={false}
      tickCount={4}
    />
    <Tooltip cursor={false} />
    <Scatter data={deals} fill={orange} line={{ stroke: grey, strokeDasharray: '4 4' }} lineType="fitting" />
  </ScatterChart>
{/snippet}

<style>
  .gallery {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 1.25rem;
  }
  article {
    min-width: 0;
    padding: 1.25rem 1.25rem 1rem;
    border: 1px solid var(--line);
    border-radius: 10px;
    background: #fff;
    transition: border-color 0.15s;
  }
  article:hover {
    border-color: #c5cad5;
  }
  .wide {
    grid-column: span 2;
  }
  header {
    display: grid;
    grid-template-columns: 1fr auto;
    margin-bottom: 1rem;
  }
  h3 {
    margin: 0;
    font-size: 1rem;
    letter-spacing: -0.01em;
  }
  p {
    grid-column: 1 / -1;
    margin: 0;
    color: var(--muted);
    font-size: 0.9rem;
  }
  a {
    color: var(--muted);
    font-size: 0.875rem;
    font-weight: 500;
    text-underline-offset: 0.2em;
  }
  a:hover {
    color: var(--accent);
  }
  @media (max-width: 980px) {
    .gallery {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }
  }
  @media (max-width: 640px) {
    .gallery {
      grid-template-columns: minmax(0, 1fr);
    }
    .wide {
      grid-column: auto;
    }
  }
</style>
