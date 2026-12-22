<!-- Ported from Recharts 3.11.3 (MIT), commit c4491f1: src/component/Cursor.tsx (the polar parts). Not public. -->
<svelte:options namespace="svg" />

<script lang="ts">
  import { isPolarCoordinate } from '../core/util/types.js';
  import Curve from '../shape/Curve.svelte';
  import Sector from '../shape/Sector.svelte';
  import type { CursorShapeProps } from './Tooltip.svelte';

  let { layout, coordinate, points, attributes }: CursorShapeProps = $props();
</script>

{#if layout === 'radial' && isPolarCoordinate(coordinate)}
  <Sector
    {...attributes}
    cx={coordinate.cx}
    cy={coordinate.cy}
    startAngle={coordinate.startAngle}
    endAngle={coordinate.endAngle}
    innerRadius={coordinate.radius}
    outerRadius={coordinate.radius}
  />
{:else}
  <Curve {...attributes} {points} />
{/if}
