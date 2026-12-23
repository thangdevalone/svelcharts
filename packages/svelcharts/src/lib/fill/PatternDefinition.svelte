<!-- Ported from Recharts 3.11.3 (MIT), commit c4491f1: src/fill/fillDefinitions.tsx. Not public: `pattern()` returns it. -->
<svelte:options namespace="svg" />

<script lang="ts">
  import type { RechartsPattern } from '../core/fill/RechartsFill.js';
  import { findChart } from '../state/ChartState.svelte.js';
  import { getPageBackground } from '../theme/looks.js';
  import type { FillDefinitionProps } from './fills.js';

  let { id, color, bounds, value }: FillDefinitionProps & { value: RechartsPattern } = $props();

  const chart = findChart();
  /** On a small area such as a legend icon, tiles shrink until three of them fit. */
  const scale = $derived(
    bounds ? Math.min(1, Math.min(bounds.width, bounds.height) / 3 / Math.max(value.width, value.height)) : 1,
  );
  const transform = $derived(
    [value.rotation && `rotate(${value.rotation})`, scale !== 1 && `scale(${scale})`].filter(Boolean).join(' '),
  );
  const paint = $derived(value.color ?? getPageBackground(chart?.theme) ?? '#fff');
  const isStroked = $derived(value.strokeWidth !== undefined);
</script>

<pattern
  {id}
  width={value.width}
  height={value.height}
  patternUnits="userSpaceOnUse"
  patternTransform={transform || undefined}
>
  <rect width={value.width} height={value.height} fill={color} />
  <g opacity={value.opacity ?? 0.5}>
    {#each [value.path].flat() as d, i (i)}
      <path
        {d}
        fill={isStroked ? 'none' : paint}
        stroke={isStroked ? paint : 'none'}
        stroke-width={value.strokeWidth}
      />
    {/each}
  </g>
</pattern>
