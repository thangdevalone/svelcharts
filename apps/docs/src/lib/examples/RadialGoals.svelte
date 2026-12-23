<script lang="ts">
  import { Legend, PolarAngleAxis, RadialBar, RadialBarChart, ResponsiveContainer, Tooltip } from 'svelcharts';

  const data = [
    { name: 'Sleep', share: 62, fill: '#66718a' },
    { name: 'Steps', share: 78, fill: '#ffab2e' },
    { name: 'Water', share: 91, fill: '#ff3e00' },
  ];
</script>

<ResponsiveContainer width="100%" height={280}>
  <RadialBarChart {data} innerRadius="36%" outerRadius="92%" startAngle={90} endAngle={-270} title="Goals of today">
    <PolarAngleAxis type="number" domain={[0, 100]} tick={false} axisLine={false} />
    <Tooltip formatter={(value) => `${value}%`} />
    <Legend />
    <RadialBar dataKey="share" background={{ fill: '#eef1f6' }} cornerRadius={12} />
  </RadialBarChart>
</ResponsiveContainer>
