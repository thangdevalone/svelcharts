<script lang="ts">
  import { CartesianGrid, ResponsiveContainer, Scatter, ScatterChart, Tooltip, XAxis, YAxis } from 'svelcharts';

  const days = [
    { celsius: 14, ices: 38 },
    { celsius: 16, ices: 61 },
    { celsius: 19, ices: 72 },
    { celsius: 20, ices: 110 },
    { celsius: 22, ices: 98 },
    { celsius: 24, ices: 151 },
    { celsius: 25, ices: 134 },
    { celsius: 27, ices: 189 },
    { celsius: 30, ices: 214 },
    { celsius: 31, ices: 196 },
  ];
</script>

<ResponsiveContainer width="100%" height={300}>
  <ScatterChart margin={{ top: 10, right: 20, bottom: 5, left: 0 }} title="Ice creams sold by temperature">
    <CartesianGrid stroke="#e6e7eb" />
    <XAxis type="number" dataKey="celsius" name="Temperature" unit="°" domain={[10, 35]} tickCount={6} />
    <YAxis type="number" dataKey="ices" name="Sold" domain={[0, 250]} tickCount={6} width={40} />
    <Tooltip cursor={{ strokeDasharray: '3 3' }} />
    <Scatter data={days} fill="#3454d1" line={{ stroke: '#8a94a8', strokeDasharray: '5 5' }} lineType="fitting" />
  </ScatterChart>
</ResponsiveContainer>
