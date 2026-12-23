<script lang="ts">
  import { Bar, BarChart, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'svelcharts';

  const profit = [12, 8, -5, 14, -9, 3, 17].map((value, i) => ({
    month: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul'][i],
    value,
    fill: value < 0 ? '#22262f' : '#ff3e00', // a colour in the data wins over the one of the series
  }));
</script>

<ResponsiveContainer width="100%" height={260}>
  <BarChart data={profit} title="Profit and loss">
    <XAxis dataKey="month" />
    <YAxis unit="k" domain={[-15, 20]} tickCount={8} />
    <Tooltip />
    <ReferenceLine y={0} stroke="#66718a" />
    <Bar dataKey="value" name="Profit" label={{ position: 'top' }} />
  </BarChart>
</ResponsiveContainer>
