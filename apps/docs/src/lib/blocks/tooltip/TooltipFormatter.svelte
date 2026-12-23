<script lang="ts">
  import { Bar, BarChart, ResponsiveContainer, Tooltip, XAxis } from 'svelcharts';

  const data = [
    { day: 'Mon', focus: 215, meetings: 95 },
    { day: 'Tue', focus: 190, meetings: 135 },
    { day: 'Wed', focus: 310, meetings: 60 },
    { day: 'Thu', focus: 165, meetings: 145 },
    { day: 'Fri', focus: 240, meetings: 45 },
  ];
  const formatTime = (minutes: number) => `${Math.floor(minutes / 60)} h ${minutes % 60} min`;
</script>

<ResponsiveContainer width="100%" height={230} initialDimension={{ width: 340, height: 230 }}>
  <BarChart {data} margin={{ top: 5, right: 5, bottom: 0, left: 5 }} title="Working time per day, in minutes">
    <XAxis dataKey="day" tickLine={false} axisLine={false} tickMargin={10} />
    <Tooltip variant="card" formatter={(minutes) => formatTime(Number(minutes))} defaultIndex={1} />
    <Bar dataKey="meetings" name="Meetings" stackId="all" fill="var(--chart-1)" radius={[0, 0, 4, 4]} />
    <Bar dataKey="focus" name="Focus" stackId="all" fill="var(--chart-2)" radius={[4, 4, 0, 0]} />
  </BarChart>
</ResponsiveContainer>
