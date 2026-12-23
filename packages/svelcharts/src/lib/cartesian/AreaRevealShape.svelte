<!--
  Ported from Recharts 3.11.3 (MIT), commit c4491f1: src/cartesian/AreaRevealShape.tsx. Draws the filling only: the line
  above it belongs to the Area.
-->
<svelte:options namespace="svg" />

<script lang="ts" module>
  import type { CurveProps } from '../shape/Curve.svelte';

  /** Takes what a `shape` snippet of an Area receives. */
  export interface AreaRevealShapeProps extends CurveProps {
    /** True while the points move. */
    isAnimating?: boolean;
    /** From 0 to 1: how much of the area is uncovered. */
    revealed?: number;
  }
</script>

<script lang="ts">
  import { getRevealWindow } from '../core/cartesian/Area.js';
  import Curve from '../shape/Curve.svelte';
  import { getChart } from '../state/ChartState.svelte.js';

  let { revealed = 1, points = [], clipPath, ...others }: AreaRevealShapeProps = $props();

  const uid = $props.id();
  const chart = getChart('AreaRevealShape');
  const opening = $derived(getRevealWindow(points, others.layout ?? chart.layout, revealed, chart));
</script>

{#if opening}<defs><clipPath id="{uid}-reveal"><rect {...opening} /></clipPath></defs>{/if}
<Curve {...others} {points} clipPath={opening ? `url(#${uid}-reveal)` : clipPath} />
