<!--
  Ported from Recharts 3.11.3 (MIT), commit c4491f1: src/shape/Trapezoid.tsx. Without its own animation: funnels are
  animated as a whole.
-->
<svelte:options namespace="svg" />

<script lang="ts" module>
  import type { SvgProps } from '../types.js';

  export interface TrapezoidProps extends Omit<SvgProps<SVGPathElement>, 'x' | 'y' | 'width' | 'height' | 'children'> {
    /** The upper left corner. */
    x?: number;
    y?: number;
    upperWidth?: number;
    lowerWidth?: number;
    height?: number;
  }
</script>

<script lang="ts">
  import { getTrapezoidPath } from '../core/shape/Trapezoid.js';
  import { isWellBehavedNumber } from '../core/util/isWellBehavedNumber.js';
  import { toStyleString } from '../core/util/style.js';
  import { toSvgAttributes } from '../core/util/svgAttributes.js';

  let {
    x = 0,
    y = 0,
    upperWidth = 0,
    lowerWidth = 0,
    height = 0,
    class: className,
    style,
    ...others
  }: TrapezoidProps = $props();

  const isVisible = $derived(
    [x, y, upperWidth, lowerWidth, height].every(isWellBehavedNumber) &&
      (upperWidth !== 0 || lowerWidth !== 0) &&
      height !== 0,
  );
</script>

{#if isVisible}
  <path
    {...toSvgAttributes(others)}
    class={['recharts-trapezoid', className]}
    style={toStyleString(style)}
    d={getTrapezoidPath(x, y, upperWidth, lowerWidth, height)}
  />
{/if}
