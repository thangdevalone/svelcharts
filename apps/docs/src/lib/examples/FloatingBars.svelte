<script lang="ts">
  import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'svelcharts';

  const data = [
    { month: 'Jan', range: [-4, 3] },
    { month: 'Mar', range: [1, 11] },
    { month: 'May', range: [8, 20] },
    { month: 'Jul', range: [14, 26] },
    { month: 'Sep', range: [10, 21] },
    { month: 'Nov', range: [2, 8] },
  ];
</script>

<ResponsiveContainer width="100%" height={260}>
  <BarChart {data} title="Coldest and warmest hour of a usual day">
    <CartesianGrid vertical={false} stroke="#e6e7eb" />
    <XAxis dataKey="month" axisLine={false} tickLine={false} />
    <YAxis domain={[-10, 30]} unit="°" axisLine={false} tickLine={false} width={40} />
    <Tooltip cursor={false} formatter={(value) => `${(value as number[]).join('° to ')}°`} />
    <!-- One number rounds all corners. Half of the width makes the ends round. -->
    <Bar dataKey="range" name="Temperature" fill="#3454d1" barSize={14} radius={7} />
  </BarChart>
</ResponsiveContainer>
