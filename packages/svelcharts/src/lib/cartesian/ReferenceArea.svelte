<!-- Ported from Recharts 3.11.3 (MIT), commit c4491f1: src/cartesian/ReferenceArea.tsx -->
<svelte:options namespace="svg" />

<script lang="ts" module>
  import { enableReferences } from '../state/references.js';
  import type { Fill } from '../fill/fills.js';
  import type { Snippet } from 'svelte';
  import type { LabelProp } from '../component/Label.svelte';
  import type { RectangleProps } from '../shape/Rectangle.svelte';
  import type { ReferenceProps } from './reference.js';

  export interface ReferenceAreaProps
    extends ReferenceProps, Omit<RectangleProps, 'fill' | 'x' | 'y' | 'width' | 'height'> {
    /** Values on the axes. Leave one out, and the area reaches to the end of the axis. */
    x1?: number | string;
    x2?: number | string;
    y1?: number | string;
    y2?: number | string;
    fill?: Fill;
    label?: LabelProp;
    shape?: Snippet<[RectangleProps]>;
    children?: Snippet;
  }

  enableReferences();
</script>

<script lang="ts">
  import Label, { toLabelProps } from '../component/Label.svelte';
  import { setLabelBox } from '../component/labelContext.js';
  import { rectWithPoints } from '../core/util/CartesianUtils.js';
  import { isNumOrStr } from '../core/util/DataUtils.js';
  import { isWellBehavedNumber } from '../core/util/isWellBehavedNumber.js';
  import type { RechartsScale } from '../core/util/scale/RechartsScale.js';
  import { DefaultZIndexes } from '../core/zIndex/DefaultZIndexes.js';
  import { getLook } from '../theme/looks.js';
  import Paint from '../fill/Paint.svelte';
  import Rectangle from '../shape/Rectangle.svelte';
  import { getChart } from '../state/ChartState.svelte.js';
  import { MARKER } from '../state/documentOrder.js';
  import { useExtra, useView } from '../state/register.svelte.js';
  import type { ReferenceSettings } from './reference.js';

  let {
    x1,
    x2,
    y1,
    y2,
    ifOverflow = 'discard',
    xAxisId = 0,
    yAxisId = 0,
    fill: ownFill,
    fillOpacity: ownFillOpacity,
    stroke: ownStroke,
    strokeWidth: ownStrokeWidth,
    label,
    shape,
    zIndex = DefaultZIndexes.area,
    class: className,
    children,
    ...others
  }: ReferenceAreaProps = $props();

  const chart = getChart('ReferenceArea');
  const extra = useExtra<ReferenceSettings>('reference', () => ({
    element: 'area',
    x1,
    x2,
    y1,
    y2,
    xAxisId,
    yAxisId,
    ifOverflow,
  }));
  useView(extra.id, () => zIndex, area);

  /** From one value to the other, or to the ends of the axis. */
  function getRange(scale: RechartsScale, from: unknown, to: unknown): [number, number] | undefined {
    const start = isNumOrStr(from) ? scale.map(from, { position: 'start' }) : scale.rangeMin();
    const end = isNumOrStr(to) ? scale.map(to, { position: 'end' }) : scale.rangeMax();
    if (!isWellBehavedNumber(start) || !isWellBehavedNumber(end)) return undefined;
    return ifOverflow === 'discard' && !(scale.isInRange(start) && scale.isInRange(end)) ? undefined : [start, end];
  }
  const box = $derived.by(() => {
    const [xScale, yScale] = [chart.axis('xAxis', xAxisId).scale, chart.axis('yAxis', yAxisId).scale];
    if (!xScale || !yScale || ![x1, x2, y1, y2].some(isNumOrStr)) return undefined;
    if ([x1, x2, y1, y2].some(Number.isNaN)) return undefined;
    const [xs, ys] = [getRange(xScale, x1, x2), getRange(yScale, y1, y2)];
    return xs && ys && rectWithPoints({ x: xs[0], y: ys[0] }, { x: xs[1], y: ys[1] });
  });
  setLabelBox(() => box);

  const look = $derived(
    getLook(
      chart.theme,
      'reference',
      { ...others, fill: ownFill, fillOpacity: ownFillOpacity, stroke: ownStroke, strokeWidth: ownStrokeWidth },
      { fill: '#ccc', fillOpacity: 0.5, stroke: 'none', strokeWidth: 1 },
    ),
  );
  const clipId = $derived(ifOverflow === 'hidden' ? `${extra.id}-clip` : undefined);
  const attributes = $derived<RectangleProps>({
    clipPath: clipId && `url(#${clipId})`,
    ...others,
    ...look,
    ...box,
  });
  const labelProps = $derived(toLabelProps(label));
</script>

<g {...{ [MARKER]: extra.id }}>
  {#if labelProps}<Label {...labelProps} />{/if}
  {@render children?.()}
</g>

{#snippet area()}
  {#if box}
    <g class={['recharts-layer recharts-reference-area', className]}>
      {#if clipId}<defs><clipPath id={clipId}><rect {...chart.plotArea} /></clipPath></defs>{/if}
      <Paint fill={ownFill ?? chart.theme?.reference?.fill} color={look.fill} bounds={box}>
        {#snippet children(fill)}
          {#if shape}{@render shape({ ...attributes, fill })}{:else}
            <Rectangle {...attributes} {fill} class="recharts-reference-area-rect" />
          {/if}
        {/snippet}
      </Paint>
    </g>
  {/if}
{/snippet}
