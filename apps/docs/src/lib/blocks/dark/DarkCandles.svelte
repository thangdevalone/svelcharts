<script lang="ts">
  import {
    Candlestick,
    CartesianGrid,
    ComposedChart,
    modernDark,
    ResponsiveContainer,
    Tooltip,
    XAxis,
    YAxis,
  } from 'svelcharts';

  // 32 days, made up from a wave and some noise.
  const data = Array.from({ length: 32 }, (_, i) => {
    const open = 60 + i * 0.4 + 6 * Math.sin(i / 5);
    const close = open + 3 * Math.sin(i * 2.3);
    return { day: `Day ${i + 1}`, open, close, high: Math.max(open, close) + 1.6, low: Math.min(open, close) - 1.6 };
  });
</script>

<div class="page">
  <ResponsiveContainer width="100%" height={230} initialDimension={{ width: 310, height: 230 }}>
    <ComposedChart {data} theme={modernDark} title="Price of a share">
      <CartesianGrid vertical={false} />
      <XAxis dataKey="day" minTickGap={24} />
      <YAxis width={30} domain={['auto', 'auto']} />
      <Tooltip variant="card" formatter={(value) => Number(value).toFixed(2)} />
      <Candlestick upColor="#2ba583" downColor="#e5575b" />
    </ComposedChart>
  </ResponsiveContainer>
</div>

<style>
  .page {
    padding: 1rem;
    border-radius: 12px;
    color: #b4b9c6;
    background: #14161f;
  }
</style>
