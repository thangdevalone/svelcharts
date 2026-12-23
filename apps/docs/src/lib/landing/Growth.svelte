<script lang="ts">
  import { Bar, BarChart, CartesianGrid, ErrorBar, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'svelcharts';

  const data = [
    { sample: 'A', growth: 42, error: 5 },
    { sample: 'B', growth: 58, error: [4, 9] },
    { sample: 'C', growth: 35, error: 3 },
    { sample: 'D', growth: 61, error: 7 },
  ];
</script>

<ResponsiveContainer width="100%" height={200} initialDimension={{ width: 310, height: 200 }}>
  <BarChart {data} title="Mean growth of each sample, with its error">
    <CartesianGrid vertical={false} stroke="#e6e7eb" />
    <XAxis dataKey="sample" tickLine={false} />
    <YAxis width={58} unit=" mm" axisLine={false} tickLine={false} />
    <Tooltip />
    <Bar dataKey="growth" name="Growth" unit=" mm" fill="#a9b8f0" barSize={24} radius={[4, 4, 0, 0]}>
      <ErrorBar dataKey="error" stroke="#14213d" />
    </Bar>
  </BarChart>
</ResponsiveContainer>
