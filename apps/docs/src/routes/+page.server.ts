import { installCommands } from '#lib/install.server.js';
import type { Templates } from '#lib/landing/Playground.svelte';
import { highlight } from '#lib/server.js';

const sources = import.meta.glob<string>('../lib/landing/*.svelte', { query: '?raw', import: 'default', eager: true });
const source = (name: string) => sources[`../lib/landing/${name}.svelte`]!;

/** The part of a source between two texts, both included, moved to the left edge. */
function excerpt(name: string, start: string, end: string) {
  const text = source(name);
  const from = text.indexOf(start);
  const to = text.indexOf(end, from);
  if (from < 0 || to < 0) throw new Error(`${name} does not contain ${start} … ${end}`);
  const indent = ' '.repeat(from - text.lastIndexOf('\n', from) - 1);
  return text.slice(from, to + end.length).replaceAll(`\n${indent}`, '\n');
}

// What the playground draws. The odd values are replaced with the ones of its controls.
const chart = (name: string, series: string, props = '') =>
  highlight(
    `<ResponsiveContainer width="100%" height={300}>
  <${name} {data}${props}>
    <CartesianGrid vertical={false} stroke="#e6e7eb" />
    <XAxis dataKey="month" tickLine={false} />
    <YAxis width={36} axisLine={false} tickLine={false} />
    <Tooltip />
    <Legend />
${series.replace(/^/gm, '    ')}
  </${name}>
</ResponsiveContainer>`,
    'svelte',
    'github-dark',
  );

const pie = () =>
  highlight(
    `<ResponsiveContainer width="100%" height={300}>
  <PieChart>
    <Tooltip />
    <Legend />
    <Pie
      data={[
        { name: 'online', value: 372, fill: '#c00001' },
        { name: 'shops', value: 345, fill: '#c00002' },
        { name: 'partners', value: 120, fill: '#dfe4ee' },
      ]}
      dataKey="value"
      innerRadius="58%"
      paddingAngle={2}
      cornerRadius={77}
    />
  </PieChart>
</ResponsiveContainer>`,
    'svelte',
    'github-dark',
  );

async function templates(): Promise<Templates> {
  const [bar, stackedBar, line, area, stackedArea] = await Promise.all([
    chart(
      'BarChart',
      `<Bar
  dataKey="online"
  fill="#c00001"
  radius={[77, 77, 0, 0]}
/>
<Bar
  dataKey="shops"
  fill="#c00002"
  radius={[77, 77, 0, 0]}
/>`,
      ' maxBarSize={44}',
    ),
    chart(
      'BarChart',
      `<BarStack radius={[77, 77, 0, 0]}>
  <Bar dataKey="online" fill="#c00001" />
  <Bar dataKey="shops" fill="#c00002" />
</BarStack>`,
      ' maxBarSize={44}',
    ),
    chart(
      'LineChart',
      `<Line
  type="CURVE"
  dataKey="online"
  stroke="#c00001"
  strokeWidth={2}
/>
<Line
  type="CURVE"
  dataKey="shops"
  stroke="#c00002"
  strokeWidth={2}
/>`,
    ),
    chart(
      'AreaChart',
      `<Area
  type="CURVE"
  dataKey="online"
  stroke="#c00001"
  fill="#c00001"
/>
<Area
  type="CURVE"
  dataKey="shops"
  stroke="#c00002"
  fill="#c00002"
/>`,
    ),
    chart(
      'AreaChart',
      `<Area
  type="CURVE"
  stackId="all"
  dataKey="online"
  stroke="#c00001"
  fill="#c00001"
/>
<Area
  type="CURVE"
  stackId="all"
  dataKey="shops"
  stroke="#c00002"
  fill="#c00002"
/>`,
    ),
  ]);
  return { bar, stackedBar, line, area, stackedArea, pie: await pie() };
}

const dark = (code: string) => highlight(code, 'svelte', 'github-dark');

export const load = async () => ({
  install: await installCommands(),
  templates: await templates(),
  orders: await dark(source('Orders')),
  shape: await dark(excerpt('OwnShape', '<Bar dataKey', '</Bar>')),
  tooltip: await dark(excerpt('OwnTooltip', '<Tooltip', '</Tooltip>')),
  theme: await dark(`${excerpt('OwnTheme', '<Area\n', '/>')}

<style>
  ${excerpt('OwnTheme', '.chart {', '}').replaceAll('\n', '\n  ')}
  ${excerpt('OwnTheme', '.chart.dark {', '}').replaceAll('\n', '\n  ')}
</style>`),
  recharts: await highlight(
    `<LineChart width={480} height={260} data={data}>
  <XAxis dataKey="day" />
  <YAxis />
  <Tooltip content={<OrderCard />} />
  <Line
    dataKey="orders"
    stroke="#ff4a1c"
    onClick={select}
  />
</LineChart>`,
    'tsx',
  ),
  svelcharts: await dark(`<LineChart width={480} height={260} {data}>
  <XAxis dataKey="day" />
  <YAxis />
  <Tooltip>
    {#snippet content(props)}
      <OrderCard {...props} />
    {/snippet}
  </Tooltip>
  <Line
    dataKey="orders"
    stroke="#ff4a1c"
    onclick={select}
  />
</LineChart>`),
});
