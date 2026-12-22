<script lang="ts">
  import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'svelcharts';

  const data = [
    { day: 'Mon', steps: 6200 },
    { day: 'Tue', steps: 8100 },
    { day: 'Wed', steps: 4700 },
    { day: 'Thu', steps: 9400 },
    { day: 'Fri', steps: 7300 },
    { day: 'Sat', steps: 11800 },
    { day: 'Sun', steps: 5600 },
  ];
</script>

<ResponsiveContainer width="100%" height={260}>
  <BarChart {data} title="Steps per day">
    <CartesianGrid vertical={false} stroke="#e3e7ef" />
    <XAxis dataKey="day" axisLine={false} tickLine={false} />
    <YAxis axisLine={false} tickLine={false} tickFormatter={(value) => `${value / 1000}k`} width={40} />
    <Tooltip cursor={false} />
    <!-- Clockwise from the top left. The bottom stays square, where the bar stands on the axis. -->
    <Bar
      dataKey="steps"
      name="Steps"
      fill="#8fb4ee"
      barSize={28}
      radius={[8, 8, 0, 0]}
      activeBar={{ fill: '#1f63d0' }}
    />
  </BarChart>
</ResponsiveContainer>
