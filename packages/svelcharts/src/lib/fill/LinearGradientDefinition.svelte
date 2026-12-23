<!-- Ported from Recharts 3.11.3 (MIT), commit c4491f1: src/fill/fillDefinitions.tsx. Not public: `linearGradient()` returns it. -->
<svelte:options namespace="svg" />

<script lang="ts">
  import type { RechartsLinearGradient } from '../core/fill/RechartsFill.js';
  import type { FillDefinitionProps } from './fills.js';

  let { id, color, value }: FillDefinitionProps & { value: RechartsLinearGradient } = $props();
</script>

<linearGradient {id} x1={value.x1 ?? 0} y1={value.y1 ?? 0} x2={value.x2 ?? 0} y2={value.y2 ?? 1}>
  {#each value.stops as stop, i (i)}
    <stop offset={stop.offset} stop-color={stop.color ?? color} stop-opacity={stop.opacity} />
  {/each}
</linearGradient>
