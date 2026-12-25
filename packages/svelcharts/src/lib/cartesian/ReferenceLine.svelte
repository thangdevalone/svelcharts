<!-- Ported from Recharts 3.11.3 (MIT), commit c4491f1: src/cartesian/ReferenceLine.tsx -->
<svelte:options namespace="svg" />

<script lang="ts" module>
  import { enableReferences } from '../state/references.js';
  import type { Snippet } from 'svelte';
  import type { LabelProp } from '../component/Label.svelte';
  import type { ReferenceLineSegment } from '../core/cartesian/ReferenceLine.js';
  import type { SvgProps } from '../types.js';
  import type { ReferenceProps } from './reference.js';

  export type { ReferenceLineSegment };
  export interface ReferenceLineShapeProps {
    x1: number;
    y1: number;
    x2: number;
    y2: number;
    stroke: string | undefined;
  }
  export interface ReferenceLineProps
    extends ReferenceProps, Omit<SvgProps<SVGLineElement>, 'x' | 'y' | 'stroke' | 'viewBox'> {
    /** Draws a vertical line at this value. */
    x?: number | string;
    /** Draws a horizontal line at this value. */
    y?: number | string;
    /** Draws a line between two points, in values of the axes. */
    segment?: ReferenceLineSegment;
    /** Where in a category the line is. */
    position?: 'start' | 'middle' | 'end';
    stroke?: string;
    label?: LabelProp;
    shape?: Snippet<[ReferenceLineShapeProps]>;
    children?: Snippet;
  }

  enableReferences();
</script>

<script lang="ts">
  import Label, { toLabelProps } from '../component/Label.svelte';
  import { setLabelBox } from '../component/labelContext.js';
  import { getEndPoints } from '../core/cartesian/ReferenceLine.js';
  import type { XAxisSettings, YAxisSettings } from '../core/state/cartesianAxisSlice.js';
  import { rectWithCoords } from '../core/util/CartesianUtils.js';
  import { isWellBehavedNumber } from '../core/util/isWellBehavedNumber.js';
  import { toStyleString } from '../core/util/style.js';
  import { toSvgAttributes } from '../core/util/svgAttributes.js';
  import { DefaultZIndexes } from '../core/zIndex/DefaultZIndexes.js';
  import { getLook } from '../theme/looks.js';
  import { getChart } from '../state/ChartState.svelte.js';
  import { MARKER } from '../state/documentOrder.js';
  import { useExtra, useView } from '../state/register.svelte.js';
  import type { ReferenceSettings } from './reference.js';

  let {
    x,
    y,
    segment,
    position = 'middle',
    ifOverflow = 'discard',
    xAxisId = 0,
    yAxisId = 0,
    stroke: ownStroke,
    strokeWidth: ownStrokeWidth,
    fill: ownFill,
    fillOpacity: ownFillOpacity,
    label,
    shape,
    zIndex = DefaultZIndexes.line,
    class: className,
    style,
    children,
    ...others
  }: ReferenceLineProps = $props();

  const chart = getChart('ReferenceLine');
  const extra = useExtra<ReferenceSettings>('reference', () => ({
    element: 'line',
    x,
    y,
    segment,
    xAxisId,
    yAxisId,
    ifOverflow,
  }));
  useView(extra.id, () => zIndex, line);

  const ends = $derived.by(() => {
    const [xAxis, yAxis] = [chart.axis('xAxis', xAxisId), chart.axis('yAxis', yAxisId)];
    if (!xAxis.scale || !yAxis.scale) return undefined;
    const points = getEndPoints(
      xAxis.scale,
      yAxis.scale,
      chart.plotArea,
      position,
      (xAxis.settings as XAxisSettings).orientation,
      (yAxis.settings as YAxisSettings).orientation,
      { x, y, segment, ifOverflow },
    );
    if (!points?.[0] || !points[1]) return undefined;
    const result = { x1: points[0].x, y1: points[0].y, x2: points[1].x, y2: points[1].y };
    return Object.values(result).every(isWellBehavedNumber) ? result : undefined;
  });
  setLabelBox(() => ends && rectWithCoords(ends));

  const look = $derived(
    getLook(
      chart.theme,
      'reference',
      { ...others, fill: ownFill, fillOpacity: ownFillOpacity, stroke: ownStroke, strokeWidth: ownStrokeWidth },
      { fill: 'none', fillOpacity: 1, stroke: '#ccc', strokeWidth: 1 },
    ),
  );
  const clipId = $derived(ifOverflow === 'hidden' ? `${extra.id}-clip` : undefined);
  const labelProps = $derived(toLabelProps(label));
</script>

<g {...{ [MARKER]: extra.id }}>
  {#if labelProps}<Label {...labelProps} />{/if}
  {@render children?.()}
</g>

{#snippet line()}
  {#if ends}
    <g class={['recharts-layer recharts-reference-line', className]}>
      {#if clipId}<defs><clipPath id={clipId}><rect {...chart.plotArea} /></clipPath></defs>{/if}
      {#if shape}
        {@render shape({ ...ends, stroke: look.stroke })}
      {:else}
        <line
          clip-path={clipId && `url(#${clipId})`}
          {...toSvgAttributes({ ...others, ...look })}
          class="recharts-reference-line-line"
          style={toStyleString(style)}
          {...ends}
        />
      {/if}
    </g>
  {/if}
{/snippet}
