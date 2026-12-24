<!-- Ported from Recharts 3.11.3 (MIT), commit c4491f1: src/polar/PolarRadiusAxis.tsx -->
<svelte:options namespace="svg" />

<script lang="ts" module>
  import type { Snippet } from 'svelte';
  import type { LabelProp } from '../component/Label.svelte';
  import type { AxisId } from '../core/state/cartesianAxisSlice.js';
  import type { PolarAxisProps } from './axisProps.js';

  export interface PolarRadiusAxisProps extends PolarAxisProps {
    /** Series with the same `radiusAxisId` use this axis. */
    radiusAxisId?: AxisId;
    /** Where the axis points to, in degrees: 0 is to the right, 90 to the top. */
    angle?: number;
    /** On which side of the line the labels are. */
    orientation?: 'left' | 'right' | 'middle';
    allowDuplicatedCategory?: boolean;
    allowDataOverflow?: boolean;
    /** Lets hidden series count towards the domain. */
    includeHidden?: boolean;
    /** Title of the axis: text, attributes of a `<Label>`, or a snippet. */
    label?: LabelProp;
    children?: Snippet;
  }
</script>

<script lang="ts">
  import { bindTickEvents } from '../cartesian/tickEvents.js';
  import Label, { toLabelProps } from '../component/Label.svelte';
  import { setLabelBox } from '../component/labelContext.js';
  import Text, { type TextProps } from '../component/Text.svelte';
  import { getRadiusAxisViewBox, getRadiusExtent, getRadiusTickTextAnchor } from '../core/polar/polarAxes.js';
  import type { RadiusAxisSettings } from '../core/state/polarAxisSlice.js';
  import { getAxisTypeBasedOnLayout } from '../core/util/getAxisTypeBasedOnLayout.js';
  import { polarToCartesian } from '../core/util/PolarUtils.js';
  import { toSvgAttributes } from '../core/util/svgAttributes.js';
  import { svgPropertiesNoEvents } from '../core/util/svgPropertiesNoEvents.js';
  import { DefaultZIndexes } from '../core/zIndex/DefaultZIndexes.js';
  import { getAxisTextFill, getLook } from '../theme/looks.js';
  import { MARKER } from '../state/documentOrder.js';
  import { getPolarChart } from '../state/PolarChartState.svelte.js';
  import { useAxis, useView } from '../state/register.svelte.js';

  let {
    radiusAxisId = 0,
    dataKey,
    type = 'auto',
    hide = false,
    domain,
    scale = 'auto',
    ticks: ownTicks,
    tickCount = 5,
    niceTicks = 'auto',
    tickFormatter,
    tick = true,
    axisLine = true,
    angle = 0,
    orientation = 'right',
    name,
    reversed = false,
    allowDecimals = false,
    allowDuplicatedCategory = true,
    allowDataOverflow = false,
    includeHidden = false,
    label,
    stroke: ownStroke,
    class: className,
    zIndex = DefaultZIndexes.axis,
    children,
    ...others
  }: PolarRadiusAxisProps = $props();

  const chart = getPolarChart('PolarRadiusAxis');
  const entry = useAxis<RadiusAxisSettings>('radiusAxis', () => ({
    id: radiusAxisId,
    dataKey,
    type: getAxisTypeBasedOnLayout(chart.polarLayout, 'radiusAxis', type) ?? 'number',
    domain,
    scale: scale as RadiusAxisSettings['scale'],
    ticks: ownTicks,
    tickCount,
    niceTicks,
    tick: tick as RadiusAxisSettings['tick'],
    name,
    unit: undefined,
    reversed,
    allowDecimals,
    allowDuplicatedCategory,
    allowDataOverflow,
    includeHidden,
  }));
  useView(entry.id, () => zIndex, axis);

  const look = $derived(getLook(chart.theme, 'axis', { ...others, stroke: ownStroke }, { stroke: '#ccc' }));
  const { stroke } = $derived(look);
  const own = $derived({ ...(svgPropertiesNoEvents(others) as Record<string, unknown>), ...look });
  const circle = $derived(chart.polarViewBox);
  const ticks = $derived(chart.polarAxis('radiusAxis', radiusAxisId).shownTicks);
  const at = (radius: number) => polarToCartesian(circle.cx, circle.cy, radius, angle);

  const line = $derived.by(() => {
    const [start, end] = getRadiusExtent(ticks).map(at) as [ReturnType<typeof at>, ReturnType<typeof at>];
    return toSvgAttributes({
      ...own,
      fill: 'none',
      ...(typeof axisLine === 'object' ? axisLine : undefined),
      x1: start.x,
      y1: start.y,
      x2: end.x,
      y2: end.y,
    });
  });
  const items = $derived(
    ticks.map((entry, index) => {
      const { x, y } = at(entry.coordinate);
      return {
        entry,
        value: tickFormatter ? tickFormatter(entry.value, index) : (entry.value as string | number),
        text: {
          textAnchor: getRadiusTickTextAnchor(orientation),
          transform: `rotate(${90 - angle}, ${x}, ${y})`,
          ...own,
          stroke: 'none',
          fill: getAxisTextFill(chart.theme, stroke),
          ...(typeof tick === 'object' ? tick : undefined),
          x,
          y,
        } as TextProps & { x: number; y: number },
      };
    }),
  );

  setLabelBox(() => (!hide && ticks.length > 0 ? getRadiusAxisViewBox(angle, circle.cx, circle.cy, ticks) : undefined));
  const labelProps = $derived(toLabelProps(label));
</script>

<g {...{ [MARKER]: entry.id }}>
  {#if labelProps}<Label {...labelProps} />{/if}
  {@render children?.()}
</g>

{#snippet axis()}
  {#if !hide && ticks.length > 0}
    <g class={['recharts-layer recharts-polar-radius-axis radiusAxis', className]}>
      {#if axisLine}
        <line {...line} class={['recharts-polar-radius-axis-line', typeof axisLine === 'object' && axisLine.class]} />
      {/if}
      {#if tick}
        <g class="recharts-layer recharts-polar-radius-axis-ticks">
          {#each items as { entry, text, value }, i (i)}
            <g class="recharts-layer recharts-polar-radius-axis-tick" {...bindTickEvents(others, entry, i)}>
              {#if typeof tick === 'function'}
                {@render tick({ ...text, value, index: i, payload: entry })}
              {:else}
                <Text
                  {...text}
                  class={['recharts-polar-radius-axis-tick-value', typeof tick === 'object' && tick.class]}
                  {value}
                />
              {/if}
            </g>
          {/each}
        </g>
      {/if}
    </g>
  {/if}
{/snippet}
