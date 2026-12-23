<script lang="ts">
  import {
    Bar,
    BarChart,
    Candlestick,
    CartesianGrid,
    ComposedChart,
    Line,
    ResponsiveContainer,
    Tooltip,
    XAxis,
    YAxis,
  } from 'svelcharts';

  // 70 trading days, made up from a slow rise and some noise.
  const noise = (i: number, seed: number) => Math.abs(Math.sin((i + 1) * seed) * 43758.5453) % 1;
  let price = 84;
  const days = Array.from({ length: 70 }, (_, i) => {
    const open = price;
    const close = open + (noise(i, 12.9898) - 0.44) * 4.4 + Math.sin(i / 8) * 0.5;
    price = close;
    return {
      date: new Date(Date.UTC(2026, 3, 1) + (i + 2 * Math.floor((i + 2) / 5)) * 86_400_000).toISOString().slice(0, 10),
      open,
      close,
      high: Math.max(open, close) + noise(i, 78.233) * 1.8,
      low: Math.min(open, close) - noise(i, 39.425) * 1.8,
      volume: Math.round(120 + 260 * noise(i, 4.1414) + 30 * Math.abs(close - open)),
    };
  });
  const data = days.map((day, i) => ({
    ...day,
    average: i < 9 ? undefined : days.slice(i - 9, i + 1).reduce((sum, { close }) => sum + close, 0) / 10,
  }));
  const day = new Intl.DateTimeFormat('en', { month: 'short', day: 'numeric', timeZone: 'UTC' });
  const formatDay = (date: unknown) => day.format(new Date(String(date)));
</script>

<ResponsiveContainer width="100%" height={270} initialDimension={{ width: 1100, height: 270 }}>
  <ComposedChart {data} syncId="share" margin={{ top: 5, right: 0, bottom: 0, left: 6 }} title="Price of a share">
    <CartesianGrid vertical={false} stroke="#c5c9d3" strokeDasharray="1 5" strokeLinecap="round" />
    <XAxis dataKey="date" hide />
    <YAxis orientation="right" domain={['auto', 'auto']} tickLine={false} axisLine={false} width={44} />
    <Tooltip variant="card" labelFormatter={formatDay} formatter={(value) => Number(value).toFixed(2)} />
    <Candlestick maxBarSize={12} />
    <Line
      type="monotone"
      dataKey="average"
      name="10 days"
      stroke="var(--chart-1)"
      strokeWidth={1.5}
      dot={false}
      activeDot={false}
    />
  </ComposedChart>
</ResponsiveContainer>
<ResponsiveContainer width="100%" height={90} initialDimension={{ width: 1100, height: 90 }}>
  <BarChart {data} syncId="share" margin={{ top: 10, right: 0, bottom: 0, left: 6 }} title="Volume of a share">
    <XAxis
      dataKey="date"
      tickLine={false}
      axisLine={false}
      tickMargin={8}
      minTickGap={40}
      interval="equidistantPreserveStart"
      tickFormatter={formatDay}
    />
    <YAxis orientation="right" width={44} tick={false} axisLine={false} tickLine={false} />
    <Tooltip variant="card" labelFormatter={formatDay} formatter={(value) => `${value}k`} />
    <Bar dataKey="volume" name="Volume" fill="var(--chart-2)" fillOpacity={0.6} radius={[2, 2, 0, 0]} maxBarSize={12} />
  </BarChart>
</ResponsiveContainer>
