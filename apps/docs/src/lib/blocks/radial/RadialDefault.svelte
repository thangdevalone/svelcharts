<script lang="ts">
  import { PolarAngleAxis, RadialBar, RadialBarChart, ResponsiveContainer, Tooltip } from 'svelcharts';

  const data = [
    { browser: 'Other', visitors: 90, fill: 'var(--chart-5)' },
    { browser: 'Firefox', visitors: 173, fill: 'var(--chart-2)' },
    { browser: 'Edge', visitors: 187, fill: 'var(--chart-4)' },
    { browser: 'Safari', visitors: 200, fill: 'var(--chart-1)' },
    { browser: 'Chrome', visitors: 275, fill: 'var(--chart-3)' },
  ];
</script>

<ResponsiveContainer width="100%" height={230} initialDimension={{ width: 340, height: 230 }}>
  <RadialBarChart {data} innerRadius={30} outerRadius={112} startAngle={90} endAngle={-270} title="Visitors by browser">
    <PolarAngleAxis type="number" domain={[0, 320]} tick={false} axisLine={false} />
    <Tooltip
      variant="card"
      cursor={false}
      hideLabel
      formatter={(value, _name, { payload }) => [value, payload.browser]}
    />
    <RadialBar dataKey="visitors" background={{ fill: '#f4f4f5' }} cornerRadius={4} />
  </RadialBarChart>
</ResponsiveContainer>
