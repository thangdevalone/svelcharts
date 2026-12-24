<!-- Ported from Recharts 3.11.3 (MIT), commit c4491f1: src/polar/PolarAngleAxis.tsx -->
<svelte:options namespace="svg" />

<script lang="ts" module>
  import type { AxisId } from '../core/state/cartesianAxisSlice.js';
  import type { SvgProps } from '../types.js';
  import type { PolarAxisProps } from './axisProps.js';

  export interface PolarAngleAxisProps extends PolarAxisProps {
    /** Series with the same `angleAxisId` use this axis. */
    angleAxisId?: AxisId;
    /** The line around the chart: straight from tick to tick, or round. */
    axisLineType?: 'polygon' | 'circle';
    /** On which side of the line the labels are. */
    orientation?: 'inner' | 'outer';
    tickLine?: boolean | SvgProps<SVGLineElement>;
    tickSize?: number;
  }
</script>

<script lang="ts">
  import { bindTickEvents } from '../cartesian/tickEvents.js';
  import Text, { type TextProps } from '../component/Text.svelte';
  import {
    getAngleTickLineCoord,
    getAngleTickTextAnchor,
    getAngleTickTextVerticalAnchor,
  } from '../core/polar/polarAxes.js';
  import type { AngleAxisSettings } from '../core/state/polarAxisSlice.js';
  import { getAxisTypeBasedOnLayout } from '../core/util/getAxisTypeBasedOnLayout.js';
  import { polarToCartesian } from '../core/util/PolarUtils.js';
  import { toSvgAttributes } from '../core/util/svgAttributes.js';
  import { svgPropertiesNoEvents } from '../core/util/svgPropertiesNoEvents.js';
  import { DefaultZIndexes } from '../core/zIndex/DefaultZIndexes.js';
  import { getAxisTextFill, getLook } from '../theme/looks.js';
  import Dot, { type DotProps } from '../shape/Dot.svelte';
  import Polygon, { type PolygonProps } from '../shape/Polygon.svelte';
  import { MARKER } from '../state/documentOrder.js';
  import { getPolarChart } from '../state/PolarChartState.svelte.js';
  import { useAxis, useView } from '../state/register.svelte.js';

  let {
    angleAxisId = 0,
    dataKey,
    type = 'auto',
    hide = false,
    domain,
    scale = 'auto',
    ticks: ownTicks,
    tickCount,
    niceTicks = 'auto',
    tickFormatter,
    tick = true,
    axisLine = true,
    axisLineType = 'polygon',
    orientation = 'outer',
    tickLine = true,
    tickSize = 8,
    name,
    reversed = false,
    allowDecimals = false,
    stroke: ownStroke,
    class: className,
    zIndex = DefaultZIndexes.axis,
    ...others
  }: PolarAngleAxisProps = $props();

  const chart = getPolarChart('PolarAngleAxis');
  const entry = useAxis<AngleAxisSettings>('angleAxis', () => ({
    id: angleAxisId,
    dataKey,
    type: getAxisTypeBasedOnLayout(chart.polarLayout, 'angleAxis', type) ?? 'category',
    domain,
    scale: scale as AngleAxisSettings['scale'],
    ticks: ownTicks,
    tickCount,
    niceTicks,
    tick: tick as AngleAxisSettings['tick'],
    name,
    unit: undefined,
    reversed,
    allowDecimals,
    allowDuplicatedCategory: false,
    allowDataOverflow: false,
    includeHidden: false,
  }));
  useView(entry.id, () => zIndex, axis);

  const look = $derived(getLook(chart.theme, 'axis', { ...others, stroke: ownStroke }, {}));
  const { stroke } = $derived(look);
  const own = $derived({ ...(svgPropertiesNoEvents(others) as Record<string, unknown>), ...look });
  const circle = $derived(chart.polarViewBox);
  const ticks = $derived(chart.polarAxis('angleAxis', angleAxisId).shownTicks);

  const lineProps = $derived({
    ...own,
    fill: 'none',
    ...(typeof axisLine === 'object' ? axisLine : undefined),
    class: ['recharts-polar-angle-axis-line', typeof axisLine === 'object' && axisLine.class],
  });
  const tickLineAttributes = $derived(
    toSvgAttributes({ ...own, fill: 'none', ...(typeof tickLine === 'object' ? tickLine : undefined) }),
  );
  const items = $derived(
    ticks.map((entry, index) => {
      const { cx, cy, outerRadius: radius } = circle;
      const line = getAngleTickLineCoord(entry, { cx, cy, radius, orientation, tickSize });
      return {
        entry,
        line,
        value: tickFormatter ? tickFormatter(entry.value, index) : (entry.value as string | number),
        text: {
          ...own,
          textAnchor: getAngleTickTextAnchor(entry, orientation),
          verticalAnchor: getAngleTickTextVerticalAnchor(entry),
          stroke: 'none',
          fill: getAxisTextFill(chart.theme, stroke),
          ...(typeof tick === 'object' ? tick : undefined),
          x: line.x2,
          y: line.y2,
        } as TextProps & { x: number; y: number },
      };
    }),
  );
</script>

<g {...{ [MARKER]: entry.id }}></g>

{#snippet axis()}
  {#if !hide && ticks.length > 0}
    <g class={['recharts-layer recharts-polar-angle-axis angleAxis', className]}>
      {#if axisLine && axisLineType === 'circle'}
        <Dot {...lineProps as DotProps} cx={circle.cx} cy={circle.cy} r={circle.outerRadius} />
      {:else if axisLine}
        <Polygon
          {...lineProps as PolygonProps}
          points={ticks.map(({ coordinate }) => polarToCartesian(circle.cx, circle.cy, circle.outerRadius, coordinate))}
        />
      {/if}
      <g class="recharts-layer recharts-polar-angle-axis-ticks">
        {#each items as { entry, line, text, value }, i (i)}
          <g class="recharts-layer recharts-polar-angle-axis-tick" {...bindTickEvents(others, entry, i)}>
            {#if tickLine}
              <line
                {...tickLineAttributes}
                class={['recharts-polar-angle-axis-tick-line', typeof tickLine === 'object' && tickLine.class]}
                {...line}
              />
            {/if}
            {#if typeof tick === 'function'}
              {@render tick({ ...text, value, index: i, payload: entry })}
            {:else if tick}
              <Text
                {...text}
                class={['recharts-polar-angle-axis-tick-value', typeof tick === 'object' && tick.class]}
                {value}
              />
            {/if}
          </g>
        {/each}
      </g>
    </g>
  {/if}
{/snippet}
