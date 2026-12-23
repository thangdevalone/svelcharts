<script lang="ts">
  import { BarChart, BoxPlot, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'svelcharts';

  // Numbers that are known already, for example from a database.
  const data = [
    { team: 'Product', salary: { min: 48, q1: 58, median: 66, q3: 74, max: 92 } },
    { team: 'Sales', salary: { min: 36, q1: 46, median: 58, q3: 79, max: 118 } },
    { team: 'Support', salary: { min: 34, q1: 40, median: 44, q3: 49, max: 58, outliers: [70] } },
    { team: 'Design', salary: { min: 42, q1: 52, median: 60, q3: 67, max: 80 } },
  ];
</script>

<ResponsiveContainer width="100%" height={230} initialDimension={{ width: 340, height: 230 }}>
  <BarChart layout="vertical" {data} margin={{ top: 0, right: 14, bottom: 0, left: 0 }} title="Salary by team">
    <XAxis type="number" domain={[20, 120]} tickLine={false} axisLine={false} tickMargin={6} unit="k" />
    <YAxis type="category" dataKey="team" tickLine={false} axisLine={false} width={58} />
    <Tooltip variant="card" formatter={(value) => `€${value}k`} />
    <BoxPlot
      dataKey="salary"
      name="Salary"
      fill="var(--chart-2)"
      fillOpacity={0.45}
      stroke="var(--chart-3)"
      radius={5}
      capWidth={0}
      maxBarSize={22}
    />
  </BarChart>
</ResponsiveContainer>
