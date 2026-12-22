<!-- Ported from Recharts 3.11.3 (MIT), commit c4491f1: src/cartesian/ZAxis.tsx -->
<svelte:options namespace="svg" />

<script lang="ts" module>
  import type { AxisId } from '../core/state/cartesianAxisSlice.js';
  import type { CustomScaleDefinition } from '../core/util/scale/CustomScaleDefinition.js';
  import type { AxisDomain, DataKey, ScaleType } from '../core/util/types.js';

  export interface ZAxisProps {
    zAxisId?: AxisId;
    /** Which value of a data entry decides about the size of its point. */
    dataKey?: DataKey<any>; // eslint-disable-line @typescript-eslint/no-explicit-any
    /** Area of the smallest and of the largest point, in square pixels. */
    range?: readonly [number, number];
    type?: 'number' | 'category';
    /** First and last value, for example `[0, 'dataMax']`. */
    domain?: AxisDomain;
    scale?: ScaleType | CustomScaleDefinition<any>; // eslint-disable-line @typescript-eslint/no-explicit-any
    /** Name of the values in the tooltip. */
    name?: string;
    unit?: string;
  }
</script>

<script lang="ts">
  import type { ZAxisSettings } from '../core/state/cartesianAxisSlice.js';
  import { implicitZAxis } from '../core/state/selectors/axisSelectors.js';
  import { MARKER } from '../state/documentOrder.js';
  import { useAxis } from '../state/register.svelte.js';

  let {
    zAxisId = 0,
    dataKey,
    range = implicitZAxis.range as [number, number],
    type = 'number',
    domain,
    scale = 'auto',
    name,
    unit,
  }: ZAxisProps = $props();

  const axis = useAxis<ZAxisSettings>('zAxis', () => ({
    ...implicitZAxis,
    id: zAxisId,
    dataKey,
    range: range as ZAxisSettings['range'],
    type,
    domain,
    scale: scale as ZAxisSettings['scale'],
    name,
    unit,
  }));
</script>

<g {...{ [MARKER]: axis.id }}></g>
