import { installCommands } from '#lib/install.server.js';
import type { Templates } from '#lib/landing/Playground.svelte';
import orders from '#lib/landing/Orders.svelte?raw';
import { highlight } from '#lib/server.js';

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
        { name: 'partners', value: 120, fill: '#e4e5ea' },
      ]}
      dataKey="value"
      innerRadius="58%"
      paddingAngle={2}
      cornerRadius={77}
    />
  </PieChart>
</ResponsiveContainer>`,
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

const first = orders.replace(/ initialDimension=\{\{.*?\}\}/, '');

export const load = async () => ({
  install: await installCommands(),
  templates: await templates(),
  orders: await highlight(first),
  ordersOld: await highlight(first.replace("'svelcharts'", "'svelcharts/legacy'").replace(' lang="ts"', '')),
  recharts: await highlight(
    `<LineChart width={480} height={260} data={data}>
  <XAxis dataKey="day" />
  <YAxis />
  <Tooltip content={<OrderCard />} />
  <Line
    dataKey="orders"
    stroke="#ff3e00"
    onClick={select}
  />
</LineChart>`,
    'tsx',
  ),
  svelcharts: await highlight(`<LineChart width={480} height={260} {data}>
  <XAxis dataKey="day" />
  <YAxis />
  <Tooltip>
    {#snippet content(props)}
      <OrderCard {...props} />
    {/snippet}
  </Tooltip>
  <Line
    dataKey="orders"
    stroke="#ff3e00"
    onclick={select}
  />
</LineChart>`),
});
