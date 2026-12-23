<script lang="ts">
  import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis } from 'svelcharts';

  const data = [
    { time: '00:00', servers: 4 },
    { time: '04:00', servers: 3 },
    { time: '08:00', servers: 6 },
    { time: '12:00', servers: 9 },
    { time: '16:00', servers: 10 },
    { time: '20:00', servers: 7 },
    { time: '24:00', servers: 4 },
  ];
</script>

<ResponsiveContainer width="100%" height={230} initialDimension={{ width: 340, height: 230 }}>
  <AreaChart {data} margin={{ top: 5, right: 20, bottom: 0, left: 20 }} title="Servers in use during a day">
    <CartesianGrid vertical={false} stroke="#c5c9d3" strokeDasharray="1 5" strokeLinecap="round" />
    <XAxis dataKey="time" tickLine={false} axisLine={false} tickMargin={10} />
    <Tooltip variant="card" />
    <Area
      type="step"
      dataKey="servers"
      name="Servers"
      stroke="var(--chart-1)"
      strokeWidth={2}
      fill="var(--chart-1)"
      fillOpacity={0.25}
    />
  </AreaChart>
</ResponsiveContainer>
