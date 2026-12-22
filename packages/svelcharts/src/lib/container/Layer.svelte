<!-- Ported from Recharts 3.11.3 (MIT), commit c4491f1: src/container/Layer.tsx -->
<svelte:options namespace="svg" />

<script lang="ts" module>
  import type { SvgProps } from '../types.js';

  export interface LayerProps extends SvgProps<SVGGElement> {
    ref?: SVGGElement | null;
  }
</script>

<script lang="ts">
  import { toSvgAttributes } from '../core/util/svgAttributes.js';
  import { toStyleString } from '../core/util/style.js';

  let { children, class: className, style, ref = $bindable(null), ...others }: LayerProps = $props();
</script>

<g bind:this={ref} {...toSvgAttributes(others)} class={['recharts-layer', className]} style={toStyleString(style)}>
  {@render children?.()}
</g>
