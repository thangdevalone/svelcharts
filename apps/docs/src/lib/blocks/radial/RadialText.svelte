<script lang="ts">
  import { Label, PolarAngleAxis, RadialBar, RadialBarChart, ResponsiveContainer } from 'svelcharts';

  const data = [{ name: 'Storage', share: 68 }];
</script>

<ResponsiveContainer width="100%" height={230} initialDimension={{ width: 340, height: 230 }}>
  <RadialBarChart {data} innerRadius={80} outerRadius={96} startAngle={90} endAngle={-270} title="Storage used">
    <PolarAngleAxis type="number" domain={[0, 100]} tick={false} axisLine={false} />
    <RadialBar dataKey="share" fill="var(--chart-1)" background={{ fill: '#f4f4f5' }} cornerRadius={8} />
    <Label value="{data[0]!.share}%" position="center" dy={-8} fill="#14161f" fontSize={32} fontWeight={700} />
    <Label value="of 500 GB used" position="center" dy={18} fill="#71717a" fontSize={12} />
  </RadialBarChart>
</ResponsiveContainer>
