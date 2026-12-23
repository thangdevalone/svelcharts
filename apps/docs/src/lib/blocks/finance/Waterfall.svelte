<script lang="ts">
  import { Bar, BarChart, LabelList, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'svelcharts';

  const steps = [
    { name: 'Revenue', change: 1000 },
    { name: 'Goods', change: -290 },
    { name: 'Staff', change: -330 },
    { name: 'Ads', change: -130 },
    { name: 'Rent', change: -60 },
  ];

  // Every bar floats from the sum before a step to the one after it.
  let sum = 0;
  const data = steps.map(({ name, change }) => {
    const before = sum;
    sum += change;
    return { name, change, range: [before, sum], fill: change < 0 ? 'var(--chart-2)' : 'var(--chart-3)' };
  });
  data.push({ name: 'Profit', change: sum, range: [0, sum], fill: 'var(--chart-1)' });
</script>

<ResponsiveContainer width="100%" height={230} initialDimension={{ width: 340, height: 230 }}>
  <BarChart {data} margin={{ top: 20, right: 0, bottom: 0, left: 0 }} title="From revenue to profit">
    <XAxis dataKey="name" interval={0} tickLine={false} axisLine={false} tickMargin={10} fontSize={11} />
    <YAxis hide />
    <Tooltip variant="card" formatter={(_, __, { payload }) => `€${payload.change}k`} />
    <Bar dataKey="range" name="Change" radius={5}>
      <LabelList dataKey="change" position="top" fill="#14161f" fontSize={11} fontWeight={600} />
    </Bar>
  </BarChart>
</ResponsiveContainer>
