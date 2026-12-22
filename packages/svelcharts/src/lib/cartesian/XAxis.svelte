<!-- Ported from Recharts 3.11.3 (MIT), commit c4491f1: src/cartesian/XAxis.tsx -->
<svelte:options namespace="svg" />

<script lang="ts" module>
  import type { AxisId, XAxisOrientation, XAxisPadding } from '../core/state/cartesianAxisSlice.js';
  import type { CartesianAxisProps } from './axisTypes.js';

  export interface XAxisProps extends CartesianAxisProps {
    /** Series with the same `xAxisId` use this axis. */
    xAxisId?: AxisId;
    /** `'auto'` makes room for the labels. */
    height?: number | 'auto';
    orientation?: XAxisOrientation;
    padding?: XAxisPadding;
  }
</script>

<script lang="ts">
  import type { XAxisSettings } from '../core/state/cartesianAxisSlice.js';
  import { implicitXAxis } from '../core/state/selectors/axisSelectors.js';
  import { getAxisTypeBasedOnLayout } from '../core/util/getAxisTypeBasedOnLayout.js';
  import { getCalculatedXAxisHeight } from '../core/util/XAxisUtils.js';
  import { DefaultZIndexes } from '../core/zIndex/DefaultZIndexes.js';
  import { axisKey } from '../state/AxisPipeline.svelte.js';
  import { getChart } from '../state/ChartState.svelte.js';
  import { useAxis } from '../state/register.svelte.js';
  import { AutoSize } from './autoSize.js';
  import { toAxisSettings } from './axisSettings.js';
  import CartesianAxis from './CartesianAxis.svelte';

  let {
    xAxisId = 0,
    height = implicitXAxis.height,
    orientation = 'bottom',
    padding = implicitXAxis.padding,
    type,
    zIndex = DefaultZIndexes.axis,
    ...others
  }: XAxisProps = $props();

  const chart = getChart('XAxis');
  const entry = useAxis<XAxisSettings>('xAxis', () => ({
    ...toAxisSettings(others, implicitXAxis),
    id: xAxisId,
    type: getAxisTypeBasedOnLayout(chart.layout, 'xAxis', type ?? implicitXAxis.type) ?? 'category',
    height,
    orientation,
    padding,
  }));
  const axis = $derived(chart.axis('xAxis', xAxisId));

  let labelElement = $state<SVGTextElement | null>(null);
  const autoSize = new AutoSize(chart);
  function measure(labels: SVGGElement) {
    if (height !== 'auto') return;
    autoSize.update(
      axisKey('xAxis', xAxisId),
      getCalculatedXAxisHeight({
        ticks: labels.getElementsByClassName('recharts-cartesian-axis-tick-value'),
        label: labelElement,
        labelGapWithTick: 5,
        tickSize: others.tickSize ?? 6,
        tickMargin: others.tickMargin ?? 2,
      }),
    );
  }
</script>

<CartesianAxis {...others} {chart} {axis} owner={entry.id} {zIndex} bind:labelElement onlabels={measure} />
