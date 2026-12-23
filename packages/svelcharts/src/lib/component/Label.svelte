<!-- Ported from Recharts 3.11.3 (MIT), commit c4491f1: src/component/Label.tsx -->
<svelte:options namespace="svg" />

<script lang="ts" module>
  import type { Snippet } from 'svelte';
  import type { CartesianLabelPosition } from '../core/cartesian/getCartesianPosition.js';
  import type { CartesianViewBoxRequired } from '../core/util/types.js';
  import type { LabelViewBox } from './labelContext.js';
  import type { TextProps } from './Text.svelte';

  export type { LabelViewBox };

  export type LabelPosition = CartesianLabelPosition;
  export type LabelValue = string | number | boolean | null | undefined;

  /** What a `content` snippet receives. */
  export interface LabelContentProps extends Omit<TextProps, 'x' | 'y' | 'value' | 'children'> {
    x: number;
    y: number;
    value: LabelValue;
    position: LabelPosition;
    offset: number;
    /** What the label belongs to. */
    viewBox: LabelViewBox;
    parentViewBox: CartesianViewBoxRequired | undefined;
    /** Index of the data entry, in a LabelList. */
    index: number | undefined;
  }

  export interface LabelProps extends Omit<TextProps, 'x' | 'y' | 'value' | 'children' | 'offset'> {
    /** What to write. */
    value?: LabelValue;
    /**
     * Where to put it, for example `'top'`, `'insideRight'` or `'center'`. In round charts also `'outside'`, and along
     * the arc `'insideStart'`, `'insideEnd'` and `'end'`.
     */
    position?: LabelPosition;
    /** Distance in pixels. */
    offset?: number;
    formatter?: (value: LabelValue) => LabelValue;
    /** Draws the label instead. */
    content?: Snippet<[LabelContentProps]>;
    /** What the label belongs to. Defaults to the component around it, or to the plot area. */
    viewBox?: LabelViewBox;
    /** Labels outside of this box move inside. */
    parentViewBox?: CartesianViewBoxRequired;
    /** Allows breaks within words. */
    textBreakAll?: boolean;
    zIndex?: number;
  }
  /** Text, attributes of a `<Label>`, or a snippet that draws it. */
  export type LabelProp = string | number | boolean | LabelProps | Snippet<[LabelContentProps]>;

  export function toLabelProps(label: LabelProp | undefined): LabelProps | undefined {
    if (typeof label === 'function') return { content: label };
    if (typeof label === 'object' && label !== null) return label;
    if (typeof label === 'string' || typeof label === 'number') return label === '' ? undefined : { value: label };
    return undefined;
  }
</script>

<script lang="ts">
  import { DefaultZIndexes } from '../core/zIndex/DefaultZIndexes.js';
  import { getChart } from '../state/ChartState.svelte.js';
  import { MARKER } from '../state/documentOrder.js';
  import { useView } from '../state/register.svelte.js';
  import { getLabelLook } from '../theme/looks.js';
  import { getLabelBox, setLabelLayer } from './labelContext.js';
  import LabelText from './LabelText.svelte';

  let { viewBox, zIndex = DefaultZIndexes.label, ref = $bindable(null), ...others }: LabelProps = $props();

  const uid = $props.id();
  const chart = getChart('Label');
  const box = getLabelBox();
  // In a round chart, a label at the center belongs to the plot area, and all others to the circle.
  const around = $derived(
    viewBox ?? (box ? box() : (others.position !== 'center' && chart.polarViewBox) || chart.plotArea),
  );
  const { labelText: Writer = LabelText } = chart.options;
  // Labels of data have a theme of their own, see LabelList.
  const look = $derived(getLabelLook(chart.theme?.label, others));
  setLabelLayer({ owner: uid, zIndex: () => zIndex });
  useView(uid, () => zIndex, label);
</script>

<g {...{ [MARKER]: uid }}></g>

{#snippet label()}
  <Writer {...others} {...look} bind:ref viewBox={around} />
{/snippet}
