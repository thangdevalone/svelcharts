<script lang="ts">
  import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'svelcharts';

  const data = [
    { day: 'Mon', orders: 31 },
    { day: 'Tue', orders: 44 },
    { day: 'Wed', orders: 58 },
    { day: 'Thu', orders: 39 },
    { day: 'Fri', orders: 47 },
    { day: 'Sat', orders: 66 },
  ];
</script>

<ResponsiveContainer width="100%" height={240} initialDimension={{ width: 500, height: 240 }}>
  <BarChart {data} margin={{ top: 18, right: 5, bottom: 5, left: 5 }} title="Orders per day">
    <CartesianGrid vertical={false} stroke="#17171c33" />
    <XAxis dataKey="day" tickLine={false} />
    <YAxis width={36} axisLine={false} tickLine={false} />
    <Tooltip cursor={{ fill: '#17171c14' }} />
    <Bar dataKey="orders" fill="#17171c">
      {#snippet shape({ x, y, width, height, fill })}
        <g transform="translate({x + width / 2}, {y})">
          <path d="M0,0v{height}" stroke={fill} stroke-width="5" />
          <circle r="13" {fill} />
        </g>
      {/snippet}
    </Bar>
  </BarChart>
</ResponsiveContainer>
