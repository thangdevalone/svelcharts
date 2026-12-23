<script lang="ts">
  import { CartesianGrid, LabelList, Line, LineChart, ResponsiveContainer, Tooltip, XAxis } from 'svelcharts';

  const data = [
    { meal: 'Breakfast', guests: 55 },
    { meal: 'Brunch', guests: 49 },
    { meal: 'Lunch', guests: 70 },
    { meal: 'Tea', guests: 40 },
    { meal: 'Dinner', guests: 76 },
  ];
</script>

<ResponsiveContainer width="100%" height={230} initialDimension={{ width: 340, height: 230 }}>
  <LineChart {data} margin={{ top: 32, right: 28, bottom: 10, left: 28 }} title="Guests per meal">
    <CartesianGrid vertical={false} stroke="#c5c9d3" strokeDasharray="1 5" strokeLinecap="round" />
    <XAxis dataKey="meal" hide />
    <Tooltip variant="card" />
    <Line
      type="monotone"
      dataKey="guests"
      name="Guests"
      stroke="var(--chart-1)"
      strokeWidth={2}
      dot={{ r: 4, fill: 'var(--chart-1)' }}
      activeDot={{ r: 6 }}
    >
      <LabelList dataKey="meal" position="top" offset={14} fill="#14161f" />
    </Line>
  </LineChart>
</ResponsiveContainer>
