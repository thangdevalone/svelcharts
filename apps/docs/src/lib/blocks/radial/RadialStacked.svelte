<script lang="ts">
  import { Label, PolarAngleAxis, RadialBar, RadialBarChart, ResponsiveContainer, Tooltip } from 'svelcharts';

  const data = [{ month: 'June', desktop: 1260, mobile: 800 }];
  const total = data[0]!.desktop + data[0]!.mobile;
</script>

<ResponsiveContainer width="100%" height={230} initialDimension={{ width: 340, height: 230 }}>
  <RadialBarChart
    {data}
    cy="88%"
    innerRadius={100}
    outerRadius={148}
    startAngle={180}
    endAngle={0}
    title="Visitors in June by device"
  >
    <PolarAngleAxis type="number" domain={[0, total]} tick={false} axisLine={false} />
    <Tooltip variant="card" cursor={false} hideLabel />
    <RadialBar
      dataKey="mobile"
      name="Mobile"
      stackId="all"
      fill="var(--chart-1)"
      stroke="#fff"
      strokeWidth={2}
      cornerRadius={5}
    />
    <RadialBar
      dataKey="desktop"
      name="Desktop"
      stackId="all"
      fill="var(--chart-2)"
      stroke="#fff"
      strokeWidth={2}
      cornerRadius={5}
    />
    <Label value={total.toLocaleString('en')} position="center" dy={60} fill="#14161f" fontSize={30} fontWeight={700} />
    <Label value="Visitors" position="center" dy={84} fill="#71717a" fontSize={12} />
  </RadialBarChart>
</ResponsiveContainer>
