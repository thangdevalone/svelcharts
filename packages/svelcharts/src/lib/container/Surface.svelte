<!-- Ported from Recharts 3.11.3 (MIT), commit c4491f1: src/container/Surface.tsx -->
<script lang="ts" module>
  import type { CartesianViewBox, SvgProps } from '../types.js';

  export interface SurfaceProps extends Omit<SvgProps<SVGSVGElement>, 'width' | 'height'> {
    width: number | string;
    height: number | string;
    viewBox?: CartesianViewBox;
    /** Accessible name of the drawing. */
    title?: string;
    /** Accessible description of the drawing. */
    desc?: string;
    ref?: SVGSVGElement | null;
  }
</script>

<script lang="ts">
  import { toSvgAttributes } from '../core/util/svgAttributes.js';
  import { toStyleString } from '../core/util/style.js';

  let {
    children,
    width,
    height,
    viewBox,
    class: className,
    style,
    title,
    desc,
    ref = $bindable(null),
    ...others
  }: SurfaceProps = $props();

  const view = $derived(viewBox ?? { x: 0, y: 0, width, height });
</script>

<!-- Recharts always renders <title> and <desc>, even empty. An empty title is noise for screen readers. -->
<svg
  bind:this={ref}
  {...toSvgAttributes(others)}
  class={['recharts-surface', className]}
  {width}
  {height}
  style={toStyleString(style)}
  viewBox="{view.x} {view.y} {view.width} {view.height}"
>
  {#if title}<title>{title}</title>{/if}
  {#if desc}<desc>{desc}</desc>{/if}
  {@render children?.()}
</svg>
