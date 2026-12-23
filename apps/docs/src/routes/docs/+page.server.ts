import { installCommands } from '#lib/install.server.js';
import { exampleSource, highlight } from '#lib/server.js';

export const load = async () => ({
  install: await installCommands(),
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
  <Line dataKey="apples" stroke="#ff3e00" />
  <Line dataKey="pears" stroke="#ffab2e" type="monotone" dot={false} />
</LineChart>`),
});
