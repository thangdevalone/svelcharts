<script lang="ts">
  import { Candlestick, CartesianGrid, ComposedChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'svelcharts';

  // Open, high, low and close of 18 days.
  const prices = [
    [1.082, 1.086, 1.08, 1.085],
    [1.085, 1.089, 1.084, 1.088],
    [1.088, 1.089, 1.083, 1.084],
    [1.084, 1.087, 1.081, 1.082],
    [1.082, 1.085, 1.078, 1.079],
    [1.079, 1.083, 1.077, 1.082],
    [1.082, 1.088, 1.081, 1.087],
    [1.087, 1.091, 1.086, 1.09],
    [1.09, 1.094, 1.088, 1.093],
    [1.093, 1.094, 1.089, 1.09],
    [1.09, 1.092, 1.086, 1.087],
    [1.087, 1.092, 1.086, 1.091],
    [1.091, 1.096, 1.09, 1.095],
    [1.095, 1.097, 1.092, 1.093],
    [1.093, 1.095, 1.09, 1.094],
    [1.094, 1.099, 1.093, 1.098],
    [1.098, 1.099, 1.094, 1.095],
    [1.095, 1.1, 1.094, 1.099],
  ] as const;
  const data = prices.map(([open, high, low, close], i) => ({ day: `Day ${i + 1}`, open, high, low, close }));
</script>

<ResponsiveContainer width="100%" height={230} initialDimension={{ width: 340, height: 230 }}>
  <ComposedChart {data} margin={{ top: 5, right: 12, bottom: 0, left: 0 }} title="Price of a currency">
    <CartesianGrid vertical={false} stroke="#c5c9d3" strokeDasharray="1 5" strokeLinecap="round" />
    <XAxis dataKey="day" tickLine={false} axisLine={false} tickMargin={10} minTickGap={24} />
    <YAxis
      domain={['auto', 'auto']}
      tickLine={false}
      axisLine={false}
      width={36}
      tickCount={4}
      tickFormatter={(value) => value.toFixed(2)}
    />
    <Tooltip variant="card" formatter={(value) => Number(value).toFixed(3)} />
    <Candlestick hollow wickWidth={1.5} radius={2} upColor="var(--chart-1)" downColor="var(--chart-3)" maxBarSize={9} />
  </ComposedChart>
</ResponsiveContainer>
