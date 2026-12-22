<script lang="ts">
  import { Bar, BarChart, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'svelcharts';

  const data = [12, 8, -5, 14, -9, 17].map((profit, i) => ({
    month: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'][i],
    profit,
    fill: profit < 0 ? '#d9730d' : '#1f63d0',
  }));
</script>

<ResponsiveContainer width="100%" height={220} initialDimension={{ width: 310, height: 220 }}>
  <BarChart {data} title="Profit and loss">
    <XAxis dataKey="month" axisLine={false} tickLine={false} />
    <YAxis hide domain={[-13, 21]} />
    <Tooltip />
    <ReferenceLine y={0} stroke="#66718a" />
    <Bar dataKey="profit" name="Profit" barSize={24} radius={[4, 4, 0, 0]} label={{ position: 'top' }} />
  </BarChart>
</ResponsiveContainer>
