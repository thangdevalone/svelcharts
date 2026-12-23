<script lang="ts">
  import { BarChart, BoxPlot, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'svelcharts';

  // Raw numbers: quartiles, whiskers and outliers are calculated.
  const data = [
    { city: 'Berlin', hours: [18, 20, 21, 22, 22, 23, 24, 24, 25, 26, 27, 28, 30, 44] },
    { city: 'Lyon', hours: [22, 24, 26, 27, 28, 29, 30, 31, 32, 33, 35, 36, 38, 41] },
    { city: 'Porto', hours: [16, 21, 25, 29, 32, 35, 37, 39, 42, 45, 48, 52, 57, 63] },
    { city: 'Turin', hours: [12, 25, 26, 27, 27, 28, 29, 29, 30, 31, 32, 33, 34, 52] },
  ];
</script>

<ResponsiveContainer width="100%" height={230} initialDimension={{ width: 340, height: 230 }}>
  <BarChart {data} margin={{ top: 5, right: 5, bottom: 0, left: 0 }} title="Delivery time by city">
    <CartesianGrid vertical={false} stroke="#c5c9d3" strokeDasharray="1 5" strokeLinecap="round" />
    <XAxis dataKey="city" tickLine={false} axisLine={false} tickMargin={10} />
    <YAxis tickLine={false} axisLine={false} width={34} unit="h" />
    <Tooltip variant="card" />
    <BoxPlot dataKey="hours" name="Hours" fill="var(--chart-1)" maxBarSize={36} />
  </BarChart>
</ResponsiveContainer>
