<script lang="ts">
  import { Area, AreaChart, Brush, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'svelcharts';

  const format = new Intl.DateTimeFormat('en', { day: 'numeric', month: 'short', timeZone: 'UTC' });
  const data = Array.from({ length: 120 }, (_, i) => ({
    day: format.format(Date.UTC(2026, 0, i + 1)),
    visitors: Math.round(420 + 160 * Math.sin(i / 9) + 60 * Math.sin(i * 1.7) + i * 2),
  }));
</script>

<ResponsiveContainer width="100%" height={280} initialDimension={{ width: 680, height: 280 }}>
  <AreaChart {data} title="Visitors per day">
    <CartesianGrid vertical={false} stroke="#e3e7ef" />
    <XAxis dataKey="day" minTickGap={30} tickLine={false} />
    <YAxis width={40} axisLine={false} tickLine={false} />
    <Tooltip />
    <Area type="monotone" dataKey="visitors" stroke="#1f63d0" strokeWidth={2} fill="#1f63d0" fillOpacity={0.12} />
    <Brush dataKey="day" startIndex={50} height={36} stroke="#8a94a8" ariaLabel="Days">
      <AreaChart>
        <Area dataKey="visitors" stroke="#8a94a8" fill="#e3e7ef" isAnimationActive={false} />
      </AreaChart>
    </Brush>
  </AreaChart>
</ResponsiveContainer>
