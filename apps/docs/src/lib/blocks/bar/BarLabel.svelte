<script lang="ts">
  import { Bar, BarChart, CartesianGrid, LabelList, ResponsiveContainer, Tooltip, XAxis } from 'svelcharts';

  const data = [
    { day: 'Mon', parcels: 312 },
    { day: 'Tue', parcels: 274 },
    { day: 'Wed', parcels: 298 },
    { day: 'Thu', parcels: 341 },
    { day: 'Fri', parcels: 386 },
    { day: 'Sat', parcels: 165 },
  ];
</script>

<ResponsiveContainer width="100%" height={230} initialDimension={{ width: 340, height: 230 }}>
  <BarChart {data} margin={{ top: 24, right: 5, bottom: 0, left: 5 }} title="Parcels per day">
    <CartesianGrid vertical={false} stroke="#c5c9d3" strokeDasharray="1 5" strokeLinecap="round" />
    <XAxis dataKey="day" tickLine={false} axisLine={false} tickMargin={10} />
    <Tooltip variant="card" />
    <Bar dataKey="parcels" name="Parcels" fill="var(--chart-1)" radius={8}>
      <LabelList position="top" offset={10} fill="#14161f" />
    </Bar>
  </BarChart>
</ResponsiveContainer>
