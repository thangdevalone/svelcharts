<script lang="ts">
  import { Area, AreaChart, Brush, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'svelcharts';

  const format = new Intl.DateTimeFormat('en', { day: 'numeric', month: 'short', timeZone: 'UTC' });
  const data = Array.from({ length: 120 }, (_, i) => ({
    day: format.format(Date.UTC(2026, 0, i + 1)),
    visitors: Math.round(400 + 180 * Math.sin(i / 9) + 90 * Math.sin(i * 1.7) + i * 2),
  }));
</script>

<ResponsiveContainer width="100%" height={320}>
  <AreaChart {data} title="Visitors per day">
    <CartesianGrid vertical={false} />
    <XAxis dataKey="day" minTickGap={30} />
    <YAxis />
    <Tooltip />
    <Area dataKey="visitors" stroke="#1f63d0" fill="#8fb4ee" isAnimationActive={false} />
    <Brush dataKey="day" startIndex={60} stroke="#1f63d0" ariaLabel="Days">
      <AreaChart>
        <Area dataKey="visitors" stroke="#8a94a8" fill="#e3e7ef" isAnimationActive={false} />
      </AreaChart>
    </Brush>
  </AreaChart>
</ResponsiveContainer>
