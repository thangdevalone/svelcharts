<script lang="ts">
  import {
    Bar,
    CartesianGrid,
    ComposedChart,
    Legend,
    Line,
    ReferenceLine,
    ResponsiveContainer,
    Tooltip,
    XAxis,
    YAxis,
  } from 'svelcharts';

  const data = [
    { month: 'Jan', orders: 120, returns: 9 },
    { month: 'Feb', orders: 135, returns: 7 },
    { month: 'Mar', orders: 160, returns: 12 },
    { month: 'Apr', orders: 148, returns: 6 },
    { month: 'May', orders: 190, returns: 8 },
  ];
</script>

<ResponsiveContainer width="100%" height={300}>
  <ComposedChart {data} title="Orders and returns">
    <CartesianGrid yAxisId="orders" vertical={false} />
    <XAxis dataKey="month" />
    <YAxis yAxisId="orders" />
    <YAxis yAxisId="returns" orientation="right" unit="%" domain={[0, 20]} />
    <Tooltip />
    <Legend />
    <Bar yAxisId="orders" dataKey="orders" fill="#8fb4ee" barSize={36} />
    <Line yAxisId="returns" dataKey="returns" unit="%" stroke="#c2570c" strokeWidth={2} />
    <ReferenceLine
      yAxisId="returns"
      y={10}
      stroke="#c2410c"
      strokeDasharray="4 4"
      label={{ value: 'Limit', position: 'insideTopRight' }}
    />
  </ComposedChart>
</ResponsiveContainer>
