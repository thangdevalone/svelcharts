<script lang="ts">
  import { Pie, PieChart, ResponsiveContainer, Tooltip } from 'svelcharts';

  const colours = ['var(--chart-3)', 'var(--chart-1)', 'var(--chart-4)', 'var(--chart-2)'];
  const countries = ['Germany', 'France', 'Spain', 'Italy'];
  const toData = (guests: number[]) => guests.map((value, i) => ({ name: countries[i], value, fill: colours[i] }));

  const lastYear = toData([310, 280, 160, 150]);
  const thisYear = toData([420, 290, 240, 170]);
</script>

<ResponsiveContainer width="100%" height={230} initialDimension={{ width: 340, height: 230 }}>
  <PieChart title="Hotel guests by country, last year and this year">
    <Tooltip variant="card" />
    <Pie data={lastYear} dataKey="value" outerRadius="50%" stroke="#fff" strokeWidth={2} />
    <Pie data={thisYear} dataKey="value" innerRadius="62%" outerRadius="92%" stroke="#fff" strokeWidth={2} />
  </PieChart>
</ResponsiveContainer>
