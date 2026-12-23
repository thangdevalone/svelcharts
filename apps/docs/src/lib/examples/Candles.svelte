<script lang="ts">
  import { Candlestick, CartesianGrid, ComposedChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'svelcharts';

  // Open, high, low and close of 30 days.
  const prices = [
    [50, 52, 49, 51.4],
    [51.4, 53.6, 51, 53],
    [53, 53.4, 51.2, 51.8],
    [51.8, 54.5, 51.6, 54],
    [54, 55.2, 53.1, 54.8],
    [54.8, 56.9, 54.2, 56.3],
    [56.3, 56.8, 54.4, 54.9],
    [54.9, 57.6, 54.7, 57.2],
    [57.2, 59.3, 56.8, 58.8],
    [58.8, 59.9, 57.5, 58.1],
    [58.1, 60.8, 57.9, 60.2],
    [60.2, 61.5, 59.4, 60.9],
    [60.9, 61.2, 58.6, 59.1],
    [59.1, 60.3, 57.8, 58.4],
    [58.4, 60.6, 58, 60.1],
    [60.1, 60.7, 58.3, 58.7],
    [58.7, 59.5, 57.1, 57.6],
    [57.6, 59.8, 57.3, 59.3],
    [59.3, 60.9, 58.8, 60.4],
    [60.4, 60.8, 58.9, 59.2],
    [59.2, 61.1, 58.7, 60.7],
    [60.7, 61.9, 60, 60.3],
    [60.3, 61.4, 59.1, 59.6],
    [59.6, 61.8, 59.4, 61.3],
  ] as const;
  const data = prices.map(([open, high, low, close], i) => ({ day: `Day ${i + 1}`, open, high, low, close }));
</script>

<ResponsiveContainer width="100%" height={280} initialDimension={{ width: 600, height: 280 }}>
  <ComposedChart {data} margin={{ top: 5, right: 12, bottom: 0, left: 0 }} title="Price of a share">
    <CartesianGrid vertical={false} stroke="#c5c9d3" strokeDasharray="1 5" strokeLinecap="round" />
    <XAxis dataKey="day" tickLine={false} axisLine={false} tickMargin={10} minTickGap={24} />
    <YAxis domain={['auto', 'auto']} tickLine={false} axisLine={false} width={30} tickCount={4} />
    <Tooltip variant="card" formatter={(value) => Number(value).toFixed(2)} />
    <Candlestick />
  </ComposedChart>
</ResponsiveContainer>
