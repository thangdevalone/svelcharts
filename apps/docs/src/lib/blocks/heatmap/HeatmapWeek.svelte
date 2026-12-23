<script lang="ts">
  import { Heatmap, ResponsiveContainer, Tooltip } from 'svelcharts';

  const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  const hours = ['6:00', '8:00', '10:00', '12:00', '14:00', '16:00', '18:00', '20:00'];
  const visitors = [
    [12, 48, 92, 71, 66, 58, 40, 22],
    [14, 52, 98, 76, 70, 61, 43, 25],
    [11, 50, 95, 74, 72, 64, 45, 24],
    [13, 47, 90, 69, 65, 60, 47, 30],
    [10, 42, 81, 63, 55, 44, 35, 28],
    [4, 12, 30, 41, 38, 33, 29, 26],
    [3, 9, 24, 35, 36, 34, 32, 27],
  ];
  const data = days.flatMap((day, row) => hours.map((hour, i) => ({ day, hour, visitors: visitors[row]![i] })));
</script>

<ResponsiveContainer width="100%" height={230} initialDimension={{ width: 340, height: 230 }}>
  <Heatmap
    {data}
    xKey="hour"
    yKey="day"
    dataKey="visitors"
    colors="var(--chart-1)"
    radius={5}
    title="Visitors by weekday and hour"
  >
    <Tooltip variant="card" />
  </Heatmap>
</ResponsiveContainer>
