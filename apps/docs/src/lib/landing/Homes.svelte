<script lang="ts">
  import {
    CartesianGrid,
    Legend,
    ResponsiveContainer,
    Scatter,
    ScatterChart,
    Tooltip,
    XAxis,
    YAxis,
    ZAxis,
  } from 'svelcharts';

  const houses = [
    { area: 82, price: 310, age: 12 },
    { area: 110, price: 395, age: 30 },
    { area: 134, price: 520, age: 4 },
    { area: 156, price: 480, age: 41 },
    { area: 178, price: 610, age: 18 },
  ];
  const flats = [
    { area: 38, price: 190, age: 25 },
    { area: 54, price: 265, age: 8 },
    { area: 66, price: 280, age: 33 },
    { area: 79, price: 390, age: 2 },
  ];
</script>

<ResponsiveContainer width="100%" height={220} initialDimension={{ width: 310, height: 220 }}>
  <ScatterChart title="Price by area">
    <CartesianGrid stroke="#e3e7ef" />
    <XAxis type="number" dataKey="area" name="Area" unit=" m²" tickLine={false} />
    <YAxis type="number" dataKey="price" name="Price" unit="k" width={42} axisLine={false} tickLine={false} />
    <ZAxis dataKey="age" name="Age" unit=" years" range={[60, 360]} />
    <Tooltip cursor={{ strokeDasharray: '3 3' }} />
    <Legend />
    <Scatter name="Houses" data={houses} fill="#1f63d0" fillOpacity={0.75} />
    <Scatter name="Flats" data={flats} fill="#d9730d" fillOpacity={0.75} />
  </ScatterChart>
</ResponsiveContainer>
