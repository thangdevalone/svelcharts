<script lang="ts">
  import { PolarAngleAxis, PolarGrid, RadialBar, RadialBarChart, ResponsiveContainer, Tooltip } from 'svelcharts';

  const data = [
    { browser: 'Other', visitors: 90, fill: 'var(--chart-5)' },
    { browser: 'Firefox', visitors: 173, fill: 'var(--chart-2)' },
    { browser: 'Edge', visitors: 187, fill: 'var(--chart-4)' },
    { browser: 'Safari', visitors: 200, fill: 'var(--chart-1)' },
    { browser: 'Chrome', visitors: 275, fill: 'var(--chart-3)' },
  ];
</script>

<ResponsiveContainer width="100%" height={230} initialDimension={{ width: 340, height: 230 }}>
  <RadialBarChart {data} innerRadius={30} outerRadius={88} startAngle={90} endAngle={-270} title="Visitors by browser">
    <PolarGrid gridType="circle" stroke="#ededf0" />
    <PolarAngleAxis
      type="number"
      domain={[0, 320]}
      ticks={[0, 80, 160, 240]}
      axisLine={false}
      tickLine={false}
      tick={{ fill: '#71717a', fontSize: 12 }}
    />
    <Tooltip
      variant="card"
      cursor={false}
      hideLabel
      formatter={(value, _name, { payload }) => [value, payload.browser]}
    />
    <RadialBar dataKey="visitors" cornerRadius={4} />
  </RadialBarChart>
</ResponsiveContainer>
