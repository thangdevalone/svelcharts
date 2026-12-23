<!-- Ported from Recharts 3.11.3 (MIT), commit c4491f1: src/component/Legend.tsx -->
<script lang="ts" module>
  import type { Snippet } from 'svelte';
  import type { CartesianPosition } from '../core/cartesian/getCartesianPosition.js';
  import type { LegendItemSorter } from '../core/component/Legend.js';
  import type { UniqueOption } from '../core/util/payload/getUniqPayload.js';
  import type { StyleObject } from '../core/util/style.js';
  import type { CartesianLayout } from '../core/util/types.js';
  import type { DefaultLegendContentProps, LegendPayload } from './DefaultLegendContent.svelte';

  export interface LegendProps extends Omit<DefaultLegendContentProps, 'payload' | 'layout'> {
    /** Replaces the list. */
    content?: Snippet<[DefaultLegendContentProps & { payload: ReadonlyArray<LegendPayload> }]>;
    /** Direction of the entries. By default it follows from `position`. */
    layout?: CartesianLayout | 'auto';
    align?: 'left' | 'center' | 'right';
    verticalAlign?: 'top' | 'middle' | 'bottom';
    /** Places the legend by name, for example `'top'` or `'insideTopRight'`. Wins over the alignment. */
    position?: CartesianPosition;
    offset?: number;
    width?: number | string;
    height?: number | string;
    itemSorter?: LegendItemSorter | null;
    payloadUniqBy?: UniqueOption<LegendPayload>;
    wrapperStyle?: StyleObject;
    /** Moves the legend into another element. It then takes no space in the chart. Browser only. */
    portal?: HTMLElement | null;
  }
</script>

<script lang="ts">
  import { cartesianPositionToCSSTranslate } from '../core/cartesian/cartesianPositionToCSSTranslate.js';
  import { getCartesianPosition } from '../core/cartesian/getCartesianPosition.js';
  import {
    getDefaultPosition,
    getLayoutForPosition,
    getOutsidePositionOffset,
    getWidthOrHeight,
  } from '../core/component/Legend.js';
  import type { LegendSettings } from '../core/state/legendSlice.js';
  import { getUniqPayload } from '../core/util/payload/getUniqPayload.js';
  import { toStyleString } from '../core/util/style.js';
  import { createTextEstimator } from '../core/util/textMeasurer.js';
  import type { Size } from '../core/util/types.js';
  import { hasSignificantChange } from '../core/util/useElementSize.js';
  import { getChart, type LegendLayout } from '../state/ChartState.svelte.js';
  import { watchElementSize } from '../state/elementSize.js';
  import { useExtra, useView } from '../state/register.svelte.js';
  import DefaultLegendContent from './DefaultLegendContent.svelte';
  import { portalTo } from './portal.js';

  let {
    content,
    layout: layoutProp = 'auto',
    align = 'center',
    verticalAlign = 'bottom',
    position: ownPosition,
    offset: ownOffset,
    width,
    height,
    itemSorter = 'value',
    payloadUniqBy,
    wrapperStyle: ownWrapperStyle,
    portal,
    iconSize = 14,
    ...contentProps
  }: LegendProps = $props();

  const chart = getChart('Legend');
  const position = $derived(ownPosition ?? chart.theme?.legend?.position);
  const offset = $derived(ownOffset ?? chart.theme?.legend?.offset ?? 0);
  const wrapperStyle = $derived({ ...(chart.theme?.legend?.wrapperStyle as StyleObject), ...ownWrapperStyle });
  const layout = $derived(layoutProp === 'auto' ? getLayoutForPosition(position) : layoutProp);
  const isOutside = $derived(
    position === undefined || (typeof position === 'string' && ['top', 'left', 'right', 'bottom'].includes(position)),
  );

  useExtra<LegendSettings & LegendLayout>('legend', () => ({
    layout,
    align,
    verticalAlign,
    itemSorter,
    position,
    offset,
    takesSpace: !portal && isOutside,
    estimate,
  }));
  useView('legend', () => 0, legend, 'legend');

  const payload = $derived(getUniqPayload([...chart.legendPayload], payloadUniqBy, (entry) => entry.value));
  const margin = $derived(chart.props.margin);
  const maxWidth = $derived(chart.width - (margin.left ?? 0) - (margin.right ?? 0));
  const dimensions = $derived(getWidthOrHeight(layout, height, width, maxWidth));

  /** Size of the legend before it can be measured, so that the plot area does not jump much when it is. */
  function estimate(): Size {
    const entries = payload.filter((entry) => entry.type !== 'none');
    if (entries.length === 0) return { width: 0, height: 0 };
    const text = createTextEstimator();
    const lineHeight = Math.max(text.lineHeight(), iconSize) + 5;
    const widths = entries.map((entry) => iconSize + 4 + text.size(String(entry.value ?? '')).width + 10);
    if (layout === 'vertical') {
      return {
        width: typeof width === 'number' ? width : widths.reduce((a, b) => Math.max(a, b)),
        height: typeof height === 'number' ? height : entries.length * lineHeight,
      };
    }
    const available = typeof width === 'number' ? width : maxWidth;
    let lines = 1;
    let used = 0;
    for (const entryWidth of widths) {
      if (used > 0 && used + entryWidth > available) {
        lines += 1;
        used = 0;
      }
      used += entryWidth;
    }
    return { width: available, height: typeof height === 'number' ? height : lines * lineHeight };
  }

  let size = $state.raw<Size | null>(null);
  const watchSize = (element: HTMLElement) => {
    const stop = watchElementSize(element, 'border-box', (next) => {
      if (size && !hasSignificantChange(size, next, 1)) return;
      size = next;
      chart.legendMeasured = next;
    });
    return () => {
      stop();
      chart.legendMeasured = null;
    };
  };

  const css = $derived.by(() => {
    if (portal) return toStyleString(wrapperStyle);
    const box = size ?? estimate();
    let place: StyleObject;
    if (position === undefined) {
      const { width: chartWidth, height: chartHeight } = chart;
      const settings = { layout, align, verticalAlign };
      place = getDefaultPosition(wrapperStyle, settings, margin as never, chartWidth, chartHeight, box);
    } else {
      const viewBox = isOutside
        ? {
            x: margin.left ?? 0,
            y: margin.top ?? 0,
            width: maxWidth,
            height: chart.height - (margin.top ?? 0) - (margin.bottom ?? 0),
          }
        : chart.plotArea;
      const at = getCartesianPosition({ viewBox, position, offset });
      const shift = getOutsidePositionOffset(position, offset, box);
      place = {
        width: 'max-content',
        height: 'max-content',
        maxWidth: layout === 'vertical' ? viewBox.width / 2 : viewBox.width,
        maxHeight: layout === 'horizontal' ? viewBox.height / 2 : viewBox.height,
        overflowY: 'auto',
        top: at.y + (shift.top ?? 0),
        left: at.x + (shift.left ?? 0),
        transform: cartesianPositionToCSSTranslate(at.horizontalAnchor, at.verticalAnchor),
      };
    }
    return toStyleString({
      position: 'absolute',
      width: dimensions?.width || width || 'auto',
      height: dimensions?.height || height || 'auto',
      ...place,
      ...wrapperStyle,
    });
  });
</script>

{#snippet legend()}
  <div class="recharts-legend-wrapper" style={css} {@attach watchSize} {@attach portal ? portalTo(portal) : undefined}>
    {#if content}
      {@render content({ ...contentProps, iconSize, layout, align, verticalAlign, payload })}
    {:else}
      <DefaultLegendContent {...contentProps} {iconSize} {layout} {align} {payload} />
    {/if}
  </div>
{/snippet}
