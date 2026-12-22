<script lang="ts">
  import { Line, LineChart, Tooltip, XAxis, YAxis } from 'svelcharts';

  const data = [
    { day: 'Mon', orders: 12 },
    { day: 'Tue', orders: 19 },
    { day: 'Wed', orders: 9 },
    { day: 'Thu', orders: 24 },
    { day: 'Fri', orders: 31 },
  ];
</script>

<LineChart {data} width={480} height={260} title="Orders per day">
  <XAxis dataKey="day" />
  <YAxis />
  <Tooltip />
  <Line dataKey="orders" stroke="#1f63d0" />
</LineChart>
