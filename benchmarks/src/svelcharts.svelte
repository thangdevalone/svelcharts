<script>
  import { CartesianGrid, Line, LineChart, Tooltip, XAxis, YAxis } from 'svelcharts';

  let { model } = $props();
</script>

<LineChart data={model.data} width={800} height={400}>
  <CartesianGrid />
  <XAxis dataKey="x" type="number" domain={['dataMin', 'dataMax']} />
  <YAxis />
  <Tooltip />
  <Line dataKey="y" dot={false} isAnimationActive={false} />
</LineChart>
