<script lang="ts">
  import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'svelcharts';

  const data = [
    { month: 'Jan', users: 1200 },
    { month: 'Feb', users: 1900 },
    { month: 'Mar', users: 1700 },
    { month: 'Apr', users: 2600 },
    { month: 'May', users: 3100 },
    { month: 'Jun', users: 2900 },
    { month: 'Jul', users: 3900 },
  ];
  const id = $props.id(); // ids have to be unique on the page
</script>

<ResponsiveContainer width="100%" height={260}>
  <AreaChart {data} title="Active users per month">
    <defs>
      <linearGradient {id} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#ff3e00" stop-opacity="0.35" />
        <stop offset="1" stop-color="#ff3e00" stop-opacity="0" />
      </linearGradient>
    </defs>
    <CartesianGrid vertical={false} stroke="#e6e7eb" />
    <XAxis dataKey="month" axisLine={false} tickLine={false} padding={{ left: 10, right: 10 }} />
    <YAxis axisLine={false} tickLine={false} width={48} />
    <Tooltip />
    <Area
      type="monotone"
      dataKey="users"
      name="Users"
      stroke="#ff3e00"
      strokeWidth={2}
      fill="url(#{id})"
      fillOpacity={1}
    />
  </AreaChart>
</ResponsiveContainer>
