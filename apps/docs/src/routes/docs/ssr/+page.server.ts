import { highlight } from '#lib/server.js';

export const load = async () => ({
  size: await highlight(`<ResponsiveContainer width="100%" height={300} initialDimension={{ width: 800, height: 300 }}>
  <LineChart {data}>
    <Line dataKey="orders" />
  </LineChart>
</ResponsiveContainer>`),
});
