<!-- Ported from Recharts 3.11.3 (MIT), commit c4491f1: src/shape/Cross.tsx -->
<svelte:options namespace="svg" />

<script lang="ts" module>
  import type { SvgProps } from '../types.js';

  export interface CrossProps extends Omit<SvgProps<SVGPathElement>, 'children'> {
    /** The x-coordinate of the vertical line. */
    x?: number;
    /** The y-coordinate of the horizontal line. */
    y?: number;
    /** Where the vertical line starts. */
    top?: number;
    /** Where the horizontal line starts. */
    left?: number;
    width?: number;
    height?: number;
  }
</script>

<script lang="ts">
  import { isNumber } from '../core/util/DataUtils.js';
  import { toSvgAttributes } from '../core/util/svgAttributes.js';
  import { toStyleString } from '../core/util/style.js';

  let {
    x = 0,
    y = 0,
    top = 0,
    left = 0,
    width = 0,
    height = 0,
    class: className,
    style,
    ...others
  }: CrossProps = $props();

  const isValid = $derived([x, y, top, left, width, height].every(isNumber));
</script>

{#if isValid}
  <path
    {...toSvgAttributes({ x, y, width, height, ...others })}
    class={['recharts-cross', className]}
    style={toStyleString(style)}
    d="M{x},{top}v{height}M{left},{y}h{width}"
  />
{/if}
