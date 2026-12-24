<script lang="ts">
  import { Label, PolarAngleAxis, RadialBar, RadialBarChart, ResponsiveContainer } from 'svelcharts';

  const data = [{ name: 'Goal', share: 82 }];
</script>

<ResponsiveContainer width="100%" height={230} initialDimension={{ width: 340, height: 230 }}>
  <RadialBarChart {data} innerRadius={72} outerRadius={110} startAngle={90} endAngle={-270} title="Sales goal reached">
    <PolarAngleAxis type="number" domain={[0, 100]} tick={false} axisLine={false} />
    <RadialBar
      dataKey="share"
      fill="var(--chart-1)"
      background={{ fill: 'color-mix(in srgb, var(--chart-5) 40%, #ffffff)' }}
      cornerRadius={19}
    />
    <Label value="{data[0]!.share}%" position="center" dy={-8} fill="#14161f" fontSize={32} fontWeight={700} />
    <Label value="of the goal" position="center" dy={18} fill="#71717a" fontSize={12} />
  </RadialBarChart>
</ResponsiveContainer>
