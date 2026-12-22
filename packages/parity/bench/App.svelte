<script lang="ts">
  import { CartesianGrid, Line, LineChart, Tooltip, XAxis, YAxis } from 'svelcharts';
  import type { BenchProps } from './page.js';

  let { data, dot, animate }: BenchProps = $props();
</script>

<LineChart width={800} height={400} {data}>
  <CartesianGrid />
  <XAxis dataKey="name" />
  <YAxis />
  <Tooltip isAnimationActive={false} />
  <Line dataKey="uv" {dot} isAnimationActive={animate} animationDuration={1000} />
</LineChart>
