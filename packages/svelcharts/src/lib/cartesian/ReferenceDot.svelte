<!-- Ported from Recharts 3.11.3 (MIT), commit c4491f1: src/cartesian/ReferenceDot.tsx -->
<svelte:options namespace="svg" />

<script lang="ts" module>
  import { enableReferences } from '../state/references.js';
  import type { Fill } from '../fill/fills.js';
  import type { Snippet } from 'svelte';
  import type { LabelProp } from '../component/Label.svelte';
  import type { DotProps } from '../shape/Dot.svelte';
  import type { ReferenceProps } from './reference.js';

  export interface ReferenceDotProps extends ReferenceProps, Omit<DotProps, 'fill' | 'cx' | 'cy' | 'x' | 'y' | 'r'> {
    /** Place of the dot, in values of the axes. */
    x?: number | string;
    y?: number | string;
    /** Radius in pixels. */
    r?: number;
    fill?: Fill;
    label?: LabelProp;
    shape?: Snippet<[DotProps]>;
    children?: Snippet;
  }

  enableReferences();
</script>

<script lang="ts">
  import Label, { toLabelProps } from '../component/Label.svelte';
  import { setLabelBox } from '../component/labelContext.js';
  import { isNumOrStr } from '../core/util/DataUtils.js';
  import { isWellBehavedNumber } from '../core/util/isWellBehavedNumber.js';
  import { DefaultZIndexes } from '../core/zIndex/DefaultZIndexes.js';
  import { getLook } from '../theme/looks.js';
  import Paint from '../fill/Paint.svelte';
  import Dot from '../shape/Dot.svelte';
  import { getChart } from '../state/ChartState.svelte.js';
  import { MARKER } from '../state/documentOrder.js';
  import { useExtra, useView } from '../state/register.svelte.js';
  import type { ReferenceSettings } from './reference.js';

  let {
    x,
    y,
    r = 10,
    ifOverflow = 'discard',
    xAxisId = 0,
    yAxisId = 0,
    fill: ownFill,
    fillOpacity: ownFillOpacity,
    stroke: ownStroke,
    strokeWidth: ownStrokeWidth,
    label,
    shape,
    zIndex = DefaultZIndexes.scatter,
    class: className,
    children,
    ...others
  }: ReferenceDotProps = $props();

  const chart = getChart('ReferenceDot');
  const extra = useExtra<ReferenceSettings>('reference', () => ({
    element: 'dot',
    x,
    y,
    r,
    xAxisId,
    yAxisId,
    ifOverflow,
  }));
  useView(extra.id, () => zIndex, dot);

  const center = $derived.by(() => {
    const [xScale, yScale] = [chart.axis('xAxis', xAxisId).scale, chart.axis('yAxis', yAxisId).scale];
    if (!xScale || !yScale || !isNumOrStr(x) || !isNumOrStr(y)) return undefined;
    const cx = xScale.map(x, { position: 'middle' });
    const cy = yScale.map(y, { position: 'middle' });
    if (!isWellBehavedNumber(cx) || !isWellBehavedNumber(cy)) return undefined;
    return ifOverflow === 'discard' && !(xScale.isInRange(cx) && yScale.isInRange(cy)) ? undefined : { cx, cy };
  });
  setLabelBox(() => center && { x: center.cx - r, y: center.cy - r, width: 2 * r, height: 2 * r });

  const look = $derived(
    getLook(
      chart.theme,
      'reference',
      { ...others, fill: ownFill, fillOpacity: ownFillOpacity, stroke: ownStroke, strokeWidth: ownStrokeWidth },
      { fill: '#fff', fillOpacity: 1, stroke: '#ccc', strokeWidth: 1 },
    ),
  );
  const clipId = $derived(ifOverflow === 'hidden' ? `${extra.id}-clip` : undefined);
  const attributes = $derived<DotProps>({
    clipPath: clipId && `url(#${clipId})`,
    ...others,
    r,
    ...look,
    ...center,
  });
  const labelProps = $derived(toLabelProps(label));
</script>

<g {...{ [MARKER]: extra.id }}>
  {#if labelProps}<Label {...labelProps} />{/if}
  {@render children?.()}
</g>

{#snippet dot()}
  {#if center}
    <g class={['recharts-layer recharts-reference-dot', className]}>
      {#if clipId}<defs><clipPath id={clipId}><rect {...chart.plotArea} /></clipPath></defs>{/if}
      <Paint fill={ownFill ?? chart.theme?.reference?.fill} color={look.fill} bounds={{ width: 2 * r, height: 2 * r }}>
        {#snippet children(fill)}
          {#if shape}{@render shape({ ...attributes, fill })}{:else}
            <Dot {...attributes} {fill} class="recharts-reference-dot-dot" />
          {/if}
        {/snippet}
      </Paint>
    </g>
  {/if}
{/snippet}
