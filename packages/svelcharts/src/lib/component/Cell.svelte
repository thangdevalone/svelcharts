<!-- Ported from Recharts 3.11.3 (MIT), commit c4491f1: src/component/Cell.tsx -->
<svelte:options namespace="svg" />

<script lang="ts" module>
  import type { DOMAttributes } from 'svelte/elements';
  import type { SvgProps } from '../types.js';

  /** Attributes of one shape. Handlers belong on the series. */
  export type CellProps = Omit<SvgProps, 'children' | keyof DOMAttributes<SVGElement>>;
</script>

<script lang="ts">
  import type { CellSettings } from '../state/ChartState.svelte.js';
  import { MARKER } from '../state/documentOrder.js';
  import { useExtra } from '../state/register.svelte.js';
  import { getSeries } from './labelContext.js';

  let props: CellProps = $props();

  const series = getSeries('Cell');
  const entry = useExtra<CellSettings>('cell', () => ({ itemId: series.id, props: { ...props } }));
</script>

<g {...{ [MARKER]: entry.id }}></g>
