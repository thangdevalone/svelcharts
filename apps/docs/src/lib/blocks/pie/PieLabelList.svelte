<script lang="ts">
  import { LabelList, Pie, PieChart, ResponsiveContainer, Text, Tooltip } from 'svelcharts';

  const data = [
    { team: 'Product', people: 44, fill: 'var(--chart-3)', text: '#fff' },
    { team: 'Sales', people: 32, fill: 'var(--chart-2)', text: '#14161f' },
    { team: 'Support', people: 26, fill: 'var(--chart-5)', text: '#14161f' },
    { team: 'Finance', people: 18, fill: 'var(--chart-4)', text: '#14161f' },
  ];
</script>

<ResponsiveContainer width="100%" height={230} initialDimension={{ width: 340, height: 230 }}>
  <PieChart title="People by team">
    <Tooltip variant="card" />
    <Pie {data} dataKey="people" nameKey="team" outerRadius="92%" stroke="#fff" strokeWidth={2}>
      <LabelList dataKey="team">
        {#snippet content({ x, y, value, index = 0 })}
          <Text {x} {y} {value} fill={data[index]?.text} fontWeight={500} textAnchor="middle" verticalAnchor="middle" />
        {/snippet}
      </LabelList>
    </Pie>
  </PieChart>
</ResponsiveContainer>
