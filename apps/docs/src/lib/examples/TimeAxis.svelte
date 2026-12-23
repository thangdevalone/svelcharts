<script lang="ts">
  import { scaleUtc } from 'd3-scale';
  import { Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'svelcharts';

  // The gaps between the dates differ, and the axis shows that.
  const data = [
    { date: Date.UTC(2026, 0, 3), weight: 71.2 },
    { date: Date.UTC(2026, 0, 20), weight: 70.6 },
    { date: Date.UTC(2026, 2, 1), weight: 69.9 },
    { date: Date.UTC(2026, 2, 9), weight: 70.1 },
    { date: Date.UTC(2026, 4, 28), weight: 68.4 },
  ];
  const format = new Intl.DateTimeFormat('en', { month: 'short', day: 'numeric', timeZone: 'UTC' });
</script>

<ResponsiveContainer width="100%" height={260}>
  <LineChart {data} title="Weight by date">
    <XAxis
      dataKey="date"
      type="number"
      scale={scaleUtc()}
      domain={['dataMin', 'dataMax']}
      tickFormatter={(value) => format.format(value)}
    />
    <YAxis domain={[66, 72]} unit=" kg" width={70} />
    <Tooltip labelFormatter={(value) => format.format(Number(value))} />
    <Line dataKey="weight" stroke="#3454d1" strokeWidth={2} />
  </LineChart>
</ResponsiveContainer>
