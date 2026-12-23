<script lang="ts">
  import { Bar, BarChart, LabelList, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'svelcharts';

  const data = [
    { city: 'Lisbon', guests: 486 },
    { city: 'Barcelona', guests: 452 },
    { city: 'Vienna', guests: 391 },
    { city: 'Prague', guests: 347 },
    { city: 'Krakow', guests: 268 },
  ];
</script>

<ResponsiveContainer width="100%" height={230} initialDimension={{ width: 340, height: 230 }}>
  <BarChart {data} layout="vertical" margin={{ top: 0, right: 36, bottom: 0, left: 0 }} title="Hotel guests per city">
    <XAxis type="number" domain={[0, 'dataMax']} hide />
    <YAxis type="category" dataKey="city" hide />
    <Tooltip variant="card" indicator="line" />
    <Bar dataKey="guests" name="Guests" fill="var(--chart-2)" radius={6}>
      <LabelList dataKey="city" position="insideLeft" offset={12} fill="#14161f" />
      <LabelList dataKey="guests" position="right" offset={8} fill="#14161f" fontWeight={600} />
    </Bar>
  </BarChart>
</ResponsiveContainer>
