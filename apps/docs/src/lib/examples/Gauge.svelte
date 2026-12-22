<script lang="ts">
  import { Label, Pie, PieChart, ResponsiveContainer } from 'svelcharts';

  let used = $state(68);
  const data = $derived([
    { name: 'Used', value: used, fill: used > 80 ? '#c2410c' : '#1f63d0' },
    { name: 'Free', value: 100 - used, fill: '#e3e7ef' },
  ]);
</script>

<label>Storage used <input type="range" min="1" max="99" bind:value={used} /></label>

<ResponsiveContainer width="100%" height={220}>
  <PieChart title="Storage">
    <Pie
      {data}
      dataKey="value"
      cy="80%"
      startAngle={180}
      endAngle={0}
      innerRadius={95}
      outerRadius={125}
      cornerRadius={8}
      stroke="none"
      animationDuration={300}
    >
      <Label value="{used}%" position="center" dy={-18} fontSize={30} fontWeight={700} fill="#14213d" />
    </Pie>
  </PieChart>
</ResponsiveContainer>
