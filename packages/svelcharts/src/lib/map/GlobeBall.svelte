<!-- Not in Recharts. Not public: GlobeChart draws it below everything else. -->
<svelte:options namespace="svg" />

<script lang="ts">
  import { faint } from '../color/colorScale.js';
  import { DefaultZIndexes } from '../core/zIndex/DefaultZIndexes.js';
  import { MARKER } from '../state/documentOrder.js';
  import { useExtra, useView } from '../state/register.svelte.js';
  import { MapState } from './mapContext.svelte.js';

  let { fill = faint(4) }: { fill?: string } = $props();

  const map = new MapState('GlobeChart');
  const item = useExtra('globeBall', () => ({}));
  useView(item.id, () => DefaultZIndexes.grid, ball);
  const { x, y, radius } = $derived(map.ball);
</script>

<g {...{ [MARKER]: item.id }}></g>

{#snippet ball()}
  <defs>
    <!-- Light from the top left, and the edge turns away. -->
    <radialGradient id="{item.id}-light" cx="35%" cy="30%" r="75%">
      <stop offset="0%" stop-color="#fff" stop-opacity="0.2" />
      <stop offset="55%" stop-color="#fff" stop-opacity="0" />
      <stop offset="100%" stop-color="#000" stop-opacity="0.1" />
    </radialGradient>
  </defs>
  {#if fill !== 'none'}
    <circle class="svelcharts-globe" cx={x} cy={y} r={radius} {fill} />
    <circle cx={x} cy={y} r={radius} fill="url(#{item.id}-light)" stroke={faint(12)} pointer-events="none" />
  {/if}
{/snippet}
