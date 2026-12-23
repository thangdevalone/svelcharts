<!-- Ported from Recharts 3.11.3 (MIT), commit c4491f1: src/cartesian/LineDrawShape.tsx -->
<svelte:options namespace="svg" />

<script lang="ts" module>
  import type { CurveProps } from '../shape/Curve.svelte';

  /** Takes what a `shape` snippet of a Line receives. */
  export interface LineDrawShapeProps extends CurveProps {
    /** True while the points move. */
    isAnimating?: boolean;
    /** From 0 to 1: how much of the line is drawn. */
    revealed?: number;
  }
</script>

<script lang="ts">
  import { computeAnimatedStrokeDasharray } from '../core/cartesian/LineDrawShape.js';
  import Curve from '../shape/Curve.svelte';

  let { revealed = 1, strokeDasharray, ref = $bindable(null), ...others }: LineDrawShapeProps = $props();

  /** The line is drawn in as if with a pen. */
  const dashes = $derived.by(() => {
    if (revealed === 1) return { strokeDasharray };
    // pathLength makes the browser scale the dashes, so the length of the path does not have to be measured.
    if (!strokeDasharray) return { pathLength: 1, strokeDasharray: `${revealed} 1` };
    const length = ref?.getTotalLength() ?? 0;
    return { strokeDasharray: computeAnimatedStrokeDasharray(String(strokeDasharray), length, revealed * length) };
  });
</script>

<Curve {...others} {...dashes} bind:ref />
