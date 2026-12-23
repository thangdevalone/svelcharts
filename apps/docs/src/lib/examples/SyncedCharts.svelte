<script lang="ts">
  import { Area, AreaChart, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'svelcharts';

  const data = [
    { hour: '06', load: 21, memory: 3.1 },
    { hour: '09', load: 54, memory: 4.8 },
    { hour: '12', load: 71, memory: 6.2 },
    { hour: '15', load: 66, memory: 6.4 },
    { hour: '18', load: 48, memory: 5.9 },
    { hour: '21', load: 30, memory: 4.2 },
  ];
</script>

<ResponsiveContainer width="100%" height={160}>
  <LineChart {data} syncId="server" title="Load">
    <XAxis dataKey="hour" />
    <YAxis unit="%" tickCount={3} />
    <Tooltip />
    <Line type="monotone" dataKey="load" unit="%" stroke="#3454d1" strokeWidth={2} />
  </LineChart>
</ResponsiveContainer>
<ResponsiveContainer width="100%" height={160}>
  <AreaChart {data} syncId="server" title="Memory">
    <XAxis dataKey="hour" />
    <YAxis unit=" GB" tickCount={3} />
    <Tooltip />
    <Area type="monotone" dataKey="memory" unit=" GB" stroke="#0f766e" fill="#0f766e" />
  </AreaChart>
</ResponsiveContainer>
