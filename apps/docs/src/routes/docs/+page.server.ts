import { exampleSource, highlight } from '#lib/server.js';

export const load = async () => ({
  install: await highlight('npm install svelcharts', 'bash'),
  first: await exampleSource('First'),
  responsive: await highlight(`<ResponsiveContainer width="100%" height={300}>
  <LineChart {data}>
    <Line dataKey="orders" />
  </LineChart>
</ResponsiveContainer>`),
  parts: await highlight(`<LineChart {data} width={560} height={260}>
  <CartesianGrid strokeDasharray="3 3" />
  <XAxis dataKey="day" />
  <YAxis unit=" kg" />
  <Tooltip />
  <Legend />
  <Line dataKey="apples" stroke="#1f63d0" />
  <Line dataKey="pears" stroke="#0f766e" type="monotone" dot={false} />
</LineChart>`),
  raw: await highlight(
    `let data = $state.raw(await loadPoints());

// Replace the array instead of changing it in place.
data = [...data, newPoint];`,
    'ts',
  ),
});
