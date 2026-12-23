<script lang="ts">
  import {
    Area,
    AreaChart,
    CartesianGrid,
    Line,
    LineChart,
    ResponsiveContainer,
    Tooltip,
    XAxis,
    YAxis,
  } from 'svelcharts';

  const data = [
    { hour: '06:00', load: 21, memory: 3.1 },
    { hour: '09:00', load: 54, memory: 4.8 },
    { hour: '12:00', load: 71, memory: 6.2 },
    { hour: '15:00', load: 66, memory: 6.4 },
    { hour: '18:00', load: 48, memory: 5.9 },
    { hour: '21:00', load: 30, memory: 4.2 },
  ];
</script>

<div class="pair">
  <ResponsiveContainer width="100%" height={200} initialDimension={{ width: 335, height: 200 }}>
    <LineChart {data} syncId="landing" title="Load of the server">
      <CartesianGrid vertical={false} stroke="#e6e7eb" />
      <XAxis dataKey="hour" tickLine={false} />
      <YAxis width={44} unit="%" axisLine={false} tickLine={false} />
      <Tooltip />
      <Line type="monotone" dataKey="load" name="Load" unit="%" stroke="#3454d1" strokeWidth={2} />
    </LineChart>
  </ResponsiveContainer>
  <ResponsiveContainer width="100%" height={200} initialDimension={{ width: 335, height: 200 }}>
    <AreaChart {data} syncId="landing" title="Memory of the server">
      <CartesianGrid vertical={false} stroke="#e6e7eb" />
      <XAxis dataKey="hour" tickLine={false} />
      <YAxis width={44} unit=" GB" axisLine={false} tickLine={false} />
      <Tooltip />
      <Area
        type="monotone"
        dataKey="memory"
        name="Memory"
        unit=" GB"
        stroke="#1a9e8f"
        strokeWidth={2}
        fill="#1a9e8f"
        fillOpacity={0.12}
      />
    </AreaChart>
  </ResponsiveContainer>
</div>

<style>
  .pair {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(min(100%, 260px), 1fr));
    gap: 1rem;
  }
  .pair > :global(*) {
    min-width: 0;
  }
</style>
