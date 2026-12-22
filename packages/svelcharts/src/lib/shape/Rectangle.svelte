<!--
  Ported from Recharts 3.11.3 (MIT), commit c4491f1: src/shape/Rectangle.tsx. Without its own animation: bars are
  animated by their series.
-->
<svelte:options namespace="svg" />

<script lang="ts" module>
  import type { RectRadius } from '../core/shape/Rectangle.js';
  import type { SvgProps } from '../types.js';

  export type { RectRadius };
  export interface RectangleProps extends Omit<
    SvgProps<SVGPathElement>,
    'x' | 'y' | 'width' | 'height' | 'radius' | 'children'
  > {
    x?: number;
    y?: number;
    /** May be negative: the rectangle then extends to the left. */
    width?: number;
    height?: number;
    /** One radius for all corners, or one for each, clockwise from the top left. */
    radius?: RectRadius;
  }
</script>

<script lang="ts">
  import { getRectanglePath } from '../core/shape/Rectangle.js';
  import { isWellBehavedNumber } from '../core/util/isWellBehavedNumber.js';
  import { toStyleString } from '../core/util/style.js';
  import { toSvgAttributes } from '../core/util/svgAttributes.js';

  let {
    x = 0,
    y = 0,
    width = 0,
    height = 0,
    radius = 0,
    class: className,
    style,
    ...others
  }: RectangleProps = $props();

  const isVisible = $derived([x, y, width, height].every(isWellBehavedNumber) && width !== 0 && height !== 0);
</script>

{#if isVisible}
  <path
    {...toSvgAttributes(others)}
    class={['recharts-rectangle', className]}
    style={toStyleString(style)}
    d={getRectanglePath(x, y, width, height, radius)}
  />
{/if}
