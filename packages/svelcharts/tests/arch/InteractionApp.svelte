<!-- Brush, synchronised charts, touch and hooks. -->
<script lang="ts">
  import { Bar, BarChart, Brush, Line, LineChart, Tooltip, XAxis, YAxis } from 'svelcharts-src/index.js';
  import PlaceProbe from './PlaceProbe.svelte';
  import HookProbe from './HookProbe.svelte';
  import type { InteractionProps } from './interactionModel.svelte.js';

  let {
    data,
    startIndex,
    endIndex,
    gap,
    syncId,
    syncMethod,
    second,
    onChange,
    onDragEnd,
    ontouchmove,
    shared = true,
  }: InteractionProps = $props();
</script>

<LineChart class="first" {data} width={500} height={300} {syncId} {syncMethod} {ontouchmove}>
  <XAxis dataKey="name" />
  <YAxis />
  <Tooltip isAnimationActive={false} />
  <Line dataKey="uv" isAnimationActive={false} />
  <Brush dataKey="name" {startIndex} {endIndex} {gap} {onChange} {onDragEnd}>
    <LineChart><Line dataKey="uv" dot={false} isAnimationActive={false} /></LineChart>
  </Brush>
  <HookProbe />
</LineChart>
{#if second}
  <BarChart class="second" data={second} width={300} height={200} {syncId} {syncMethod}>
    <XAxis dataKey="name" />
    <Tooltip isAnimationActive={false} {shared} />
    <Bar dataKey="uv" isAnimationActive={false} />
    <PlaceProbe x="B" y={200} />
  </BarChart>
{/if}
