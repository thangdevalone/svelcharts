<script lang="ts">
  import {
    CartesianGrid,
    Line,
    LineChart,
    ReferenceArea,
    ReferenceDot,
    ResponsiveContainer,
    Tooltip,
    XAxis,
    YAxis,
  } from 'svelcharts';

  const data = [180, 176, 190, 640, 710, 420, 230, 188, 181, 174].map((ms, i) => ({ time: `${10 + i}:00`, ms }));
</script>

<ResponsiveContainer width="100%" height={280}>
  <LineChart {data} margin={{ top: 10, right: 20, bottom: 5, left: 0 }} title="Response time, with an outage">
    <CartesianGrid vertical={false} stroke="#e3e7ef" />
    <ReferenceArea
      x1="12:00"
      x2="16:00"
      fill="#c2410c"
      fillOpacity={0.1}
      label={{ value: 'Outage', position: 'insideTopLeft', fill: '#c2410c' }}
    />
    <XAxis dataKey="time" tickLine={false} minTickGap={16} />
    <YAxis unit=" ms" domain={[0, 1000]} axisLine={false} tickLine={false} />
    <Tooltip />
    <Line dataKey="ms" name="Response" unit=" ms" stroke="#1f63d0" strokeWidth={2} dot={false} />
    <ReferenceDot
      x="14:00"
      y={710}
      r={5}
      fill="#c2410c"
      stroke="#fff"
      strokeWidth={2}
      label={{ value: 'Database full', position: 'right', offset: 8, fill: '#14213d', fontWeight: 600 }}
    />
  </LineChart>
</ResponsiveContainer>
