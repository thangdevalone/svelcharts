<script lang="ts">
  import { Line, LineChart, ResponsiveContainer } from 'svelcharts-src/index.js';

  let { initial = false }: { initial?: boolean } = $props();
  const data = [{ uv: 1 }, { uv: 3 }, { uv: 2 }];
</script>

<ResponsiveContainer width="100%" height="100%" initialDimension={initial ? { width: 300, height: 100 } : undefined}>
  <LineChart {data}><Line dataKey="uv" isAnimationActive={false} /></LineChart>
</ResponsiveContainer>
