<script lang="ts">
  import { CartesianGrid, Line, LineChart, Tooltip, XAxis, YAxis } from 'svelcharts';

  const data = [
    { name: 'Jan', visits: 400 },
    { name: 'Feb', visits: 300 },
    { name: 'Mar', visits: 500 },
  ];
</script>

<LineChart width={500} height={300} {data} title="Visits">
  <CartesianGrid strokeDasharray="3 3" />
  <XAxis dataKey="name" />
  <YAxis />
  <Tooltip />
  <Line type="monotone" dataKey="visits" stroke="#8884d8" />
</LineChart>
