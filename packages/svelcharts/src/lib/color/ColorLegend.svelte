<!-- Not in Recharts. -->
<script lang="ts" module>
  import type { HTMLAttributes } from 'svelte/elements';
  import type { ColorScaleOptions } from './colorScale.js';

  export interface ColorLegendProps extends ColorScaleOptions, Omit<HTMLAttributes<HTMLDivElement>, 'children'> {
    /** Text in front of the colours. Defaults to the lowest value. */
    from?: string;
    /** Text after the colours. Defaults to the highest value. */
    to?: string;
    formatter?: (value: number) => string;
    /** Length of the colours in pixels. */
    width?: number;
  }
</script>

<script lang="ts">
  import { createColorScale } from './colorScale.js';

  let {
    colors,
    domain = [0, 1],
    steps,
    formatter = (value) => value.toLocaleString('en'),
    from,
    to,
    width = 120,
    style,
    class: className,
    ...others
  }: ColorLegendProps = $props();

  // Without steps, so many that they look like none.
  const count = $derived(steps && steps > 1 ? steps : 24);
  const scale = $derived(createColorScale({ colors, steps: count }));
  const fields = $derived(Array.from({ length: count }, (_, i) => scale((i + 0.5) / count)));
</script>

<div
  {...others}
  class={['svelcharts-color-legend', className]}
  style="display:inline-flex;align-items:center;gap:8px;font-size:12px;{style ?? ''}"
>
  <span>{from ?? formatter(domain[0] ?? 0)}</span>
  <span
    aria-hidden="true"
    style="display:flex;gap:{steps ? 2 : 0}px;width:{width}px;height:10px;border-radius:3px;overflow:hidden"
  >
    {#each fields as background, i (i)}<i style="flex:1;background:{background}"></i>{/each}
  </span>
  <span>{to ?? formatter(domain.at(-1) ?? 1)}</span>
</div>
