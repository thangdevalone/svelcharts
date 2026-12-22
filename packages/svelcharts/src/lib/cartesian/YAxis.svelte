<!-- Ported from Recharts 3.11.3 (MIT), commit c4491f1: src/cartesian/YAxis.tsx -->
<svelte:options namespace="svg" />

<script lang="ts" module>
  import type { AxisId, YAxisOrientation, YAxisPadding } from '../core/state/cartesianAxisSlice.js';
  import type { CartesianAxisProps } from './axisTypes.js';

  export interface YAxisProps extends CartesianAxisProps {
    /** Series with the same `yAxisId` use this axis. */
    yAxisId?: AxisId;
    /** `'auto'` makes room for the labels. */
    width?: number | 'auto';
    orientation?: YAxisOrientation;
    padding?: YAxisPadding;
  }
</script>

<script lang="ts">
  import type { YAxisSettings } from '../core/state/cartesianAxisSlice.js';
  import { implicitYAxis } from '../core/state/selectors/axisSelectors.js';
  import { getAxisTypeBasedOnLayout } from '../core/util/getAxisTypeBasedOnLayout.js';
  import { getCalculatedYAxisWidth } from '../core/util/YAxisUtils.js';
  import { DefaultZIndexes } from '../core/zIndex/DefaultZIndexes.js';
  import { axisKey } from '../state/AxisPipeline.svelte.js';
  import { getChart } from '../state/ChartState.svelte.js';
  import { useAxis } from '../state/register.svelte.js';
  import { AutoSize } from './autoSize.js';
  import { toAxisSettings } from './axisSettings.js';
  import CartesianAxis from './CartesianAxis.svelte';

  let {
    yAxisId = 0,
    width = implicitYAxis.width,
    orientation = 'left',
    padding = implicitYAxis.padding,
    type,
    zIndex = DefaultZIndexes.axis,
    ...others
  }: YAxisProps = $props();

  const chart = getChart('YAxis');
  const entry = useAxis<YAxisSettings>('yAxis', () => ({
    ...toAxisSettings(others, implicitYAxis),
    id: yAxisId,
    type: getAxisTypeBasedOnLayout(chart.layout, 'yAxis', type ?? implicitYAxis.type) ?? 'number',
    width,
    orientation,
    padding,
  }));
  const axis = $derived(chart.axis('yAxis', yAxisId));

  let labelElement = $state<SVGTextElement | null>(null);
  const autoSize = new AutoSize(chart);
  function measure(labels: SVGGElement) {
    if (width !== 'auto') return;
    autoSize.update(
      axisKey('yAxis', yAxisId),
      getCalculatedYAxisWidth({
        ticks: labels.getElementsByClassName('recharts-cartesian-axis-tick-value'),
        label: labelElement,
        labelGapWithTick: 5,
        tickSize: others.tickSize ?? 6,
        tickMargin: others.tickMargin ?? 2,
      }),
    );
  }
</script>

<CartesianAxis
  {...others}
  {chart}
  {axis}
  owner={entry.id}
  {zIndex}
  tickTextProps={{ width: width === 'auto' ? undefined : width }}
  bind:labelElement
  onlabels={measure}
/>
