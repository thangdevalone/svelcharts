<script lang="ts">
  import { LabelList, PolarAngleAxis, RadialBar, RadialBarChart, ResponsiveContainer, Tooltip } from 'svelcharts';

  const data = [
    { browser: 'Other', visitors: 90 },
    { browser: 'Firefox', visitors: 173 },
    { browser: 'Edge', visitors: 187 },
    { browser: 'Safari', visitors: 200 },
    { browser: 'Chrome', visitors: 275 },
  ];
</script>

<ResponsiveContainer width="100%" height={230} initialDimension={{ width: 340, height: 230 }}>
  <RadialBarChart {data} innerRadius={30} outerRadius={112} startAngle={-90} endAngle={270} title="Visitors by browser">
    <PolarAngleAxis type="number" domain={[0, 320]} tick={false} axisLine={false} />
    <Tooltip
      variant="card"
      cursor={false}
      hideLabel
      formatter={(value, _name, { payload }) => [value, payload.browser]}
    />
    <RadialBar dataKey="visitors" fill="var(--chart-2)" background={{ fill: '#f4f4f5' }}>
      <LabelList dataKey="browser" position="insideStart" fill="#101218" fontSize={11} />
    </RadialBar>
  </RadialBarChart>
</ResponsiveContainer>
