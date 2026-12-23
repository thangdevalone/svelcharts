<script lang="ts">
  import {
    Bar,
    BarChart,
    BarStack,
    CartesianGrid,
    Legend,
    ResponsiveContainer,
    Tooltip,
    XAxis,
    YAxis,
  } from 'svelcharts';

  const data = [
    { month: 'Jan', basic: 32, team: 18, company: 6 },
    { month: 'Feb', basic: 35, team: 22, company: 9 },
    { month: 'Mar', basic: 38, team: 21, company: 0 },
    { month: 'Apr', basic: 34, team: 28, company: 14 },
    { month: 'May', basic: 41, team: 33, company: 17 },
  ];
</script>

<ResponsiveContainer width="100%" height={280}>
  <BarChart {data} barSize={36} title="New customers per plan">
    <CartesianGrid vertical={false} stroke="#e6e7eb" />
    <XAxis dataKey="month" tickLine={false} />
    <YAxis axisLine={false} tickLine={false} width={40} />
    <Tooltip />
    <Legend itemSorter={null} />
    <!-- Rounds whatever is on top, also in March, where one plan is missing. -->
    <BarStack radius={[10, 10, 0, 0]}>
      <Bar dataKey="basic" name="Basic" fill="#ff3e00" />
      <Bar dataKey="team" name="Team" fill="#ffb59c" />
      <Bar dataKey="company" name="Company" fill="#14161f" />
    </BarStack>
  </BarChart>
</ResponsiveContainer>
