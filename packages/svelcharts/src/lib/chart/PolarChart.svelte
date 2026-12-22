<!-- Ported from Recharts 3.11.3 (MIT), commit c4491f1: src/chart/PolarChart.tsx. Not public: PieChart and its siblings are. -->
<script lang="ts">
  import PolarCursor from '../component/PolarCursor.svelte';
  import PolarLabelText from '../component/PolarLabelText.svelte';
  import type { ChartOptions } from '../state/ChartState.svelte.js';
  import { PolarChartState } from '../state/PolarChartState.svelte.js';
  import type { PolarChartProps } from './chartProps.js';
  import ChartRoot from './ChartRoot.svelte';

  type Props = Omit<PolarChartProps, 'layout'> &
    Required<Pick<PolarChartProps, 'layout' | 'startAngle' | 'endAngle'>> & { options: ChartOptions };
  let {
    options,
    cx = '50%',
    cy = '50%',
    startAngle,
    endAngle,
    innerRadius = 0,
    outerRadius = '80%',
    svgRef = $bindable(null),
    ...others
  }: Props = $props();

  // svelte-ignore state_referenced_locally
  const polarOptions = { cursor: PolarCursor, labelText: PolarLabelText, ...options } as ChartOptions;
</script>

<ChartRoot
  {...others}
  options={polarOptions}
  createState={(uid, options, props, more) =>
    new PolarChartState(uid, options, props, () => ({ cx, cy, startAngle, endAngle, innerRadius, outerRadius }), more)}
  bind:svgRef
/>
