<!--
  Ported from Recharts 3.11.3 (MIT), commit c4491f1: src/chart/CartesianChart.tsx, CategoricalChart.tsx,
  RechartsWrapper.tsx and src/container/RootSurface.tsx. Not public: LineChart and its siblings are.
-->
<script lang="ts" module>
  import type { Snippet } from 'svelte';
  import type { CartesianLayout, Margin, Percent, StackOffsetType } from '../core/util/types.js';
  import type { BaseValue } from '../core/cartesian/Area.js';
  import type { StyleObject } from '../core/util/style.js';
  import type { ChartEventProps } from '../state/events.js';
  import type { SvgProps } from '../types.js';

  export interface CartesianChartProps
    extends
      ChartEventProps,
      Omit<SvgProps<SVGSVGElement>, keyof ChartEventProps | 'width' | 'height' | 'style' | 'title'> {
    /** One object per data point. */
    data?: ReadonlyArray<unknown>;
    /** Pixels, or a percentage of the parent. Not needed inside a ResponsiveContainer. */
    width?: number | Percent;
    height?: number | Percent;
    /** Fills the parent and follows its size. */
    responsive?: boolean;
    /** `'vertical'` swaps the axes: categories run down the side. */
    layout?: CartesianLayout;
    margin?: Partial<Margin>;
    /** Space between the bars of neighbouring categories, in pixels or as a percentage of a category. */
    barCategoryGap?: number | string;
    /** Space between bars of the same category. */
    barGap?: number | string;
    /** Thickness of all bars that do not set their own. */
    barSize?: number | string;
    maxBarSize?: number;
    /** Where the filling of areas ends, unless they set their own. */
    baseValue?: BaseValue;
    /** How to stack: `'expand'` fills the height with shares, `'sign'` stacks negative values downwards. */
    stackOffset?: StackOffsetType;
    reverseStackOrder?: boolean;
    /** Arrow keys move the tooltip, and screen readers are told about it. On by default. */
    accessibilityLayer?: boolean;
    /** Accessible name. */
    title?: string;
    desc?: string;
    /** Style of the element around the svg. */
    style?: StyleObject;
    svgRef?: SVGSVGElement | null;
    children?: Snippet;
  }
</script>

<script lang="ts">
  import { onMount } from 'svelte';
  import { findContainerSize } from '../component/containerSize.js';
  import Surface from '../container/Surface.svelte';
  import { clearStringCache } from '../core/util/DOMUtils.js';
  import { isPositiveNumber } from '../core/util/isWellBehavedNumber.js';
  import { toStyleString } from '../core/util/style.js';
  import { clearTextMeasurers } from '../core/util/textMeasurer.js';
  import type { Size } from '../core/util/types.js';
  import Bridge from '../state/Bridge.svelte';
  import { ChartState, setChart, type ChartOptions } from '../state/ChartState.svelte.js';
  import { collect } from '../state/collect.js';
  import { watchDocumentOrder } from '../state/documentOrder.js';
  import { watchElementSize } from '../state/elementSize.js';
  import { createChartEvents } from '../state/events.js';
  import LayerOutlet from '../state/LayerOutlet.svelte';
  import { setRegistry } from '../state/register.svelte.js';

  let {
    options,
    data,
    width: widthProp,
    height: heightProp,
    responsive = false,
    layout = 'horizontal',
    margin = { top: 5, right: 5, bottom: 5, left: 5 },
    barCategoryGap = '10%',
    barGap = 4,
    barSize,
    maxBarSize,
    baseValue,
    stackOffset = 'none',
    reverseStackOrder = false,
    accessibilityLayer = true,
    title,
    desc,
    role,
    tabIndex,
    class: className,
    style,
    svgRef = $bindable(null),
    children,
    onclick,
    ondblclick,
    oncontextmenu,
    onmousedown,
    onmouseup,
    onmouseenter,
    onmouseleave,
    onmousemove,
    ...others
  }: CartesianChartProps & { options: ChartOptions } = $props();

  const uid = $props.id();
  const surfaceId = `${uid}-surface`;

  const container = findContainerSize();
  const outerWidth = $derived(container?.()?.width ?? widthProp);
  const outerHeight = $derived(container?.()?.height ?? heightProp);
  /** The browser has to tell the size when it is not given in pixels. */
  const isMeasured = $derived(responsive || typeof outerWidth === 'string' || typeof outerHeight === 'string');
  let measured = $state.raw<Size | undefined>(undefined);
  const toPixels = (value: unknown) => (typeof value === 'number' ? value : 0);
  const width = $derived((isMeasured ? measured?.width : undefined) ?? toPixels(outerWidth));
  const height = $derived((isMeasured ? measured?.height : undefined) ?? toPixels(outerHeight));

  // svelte-ignore state_referenced_locally
  const chart = new ChartState(
    uid,
    options,
    () => ({
      data,
      width,
      height,
      layout,
      margin,
      barCategoryGap,
      barGap,
      barSize,
      maxBarSize,
      baseValue,
      stackOffset,
      reverseStackOrder,
      accessibilityLayer,
    }),
    typeof document !== 'undefined' && document.getElementById(surfaceId) !== null,
  );
  setChart(chart);
  setRegistry(chart);
  // svelte-ignore state_referenced_locally
  collect(chart, children);

  let wrapper: HTMLDivElement;
  let childLayer = $state<SVGGElement | null>(null);
  const events = createChartEvents(
    chart,
    () => wrapper,
    () => ({ onclick, ondblclick, oncontextmenu, onmousedown, onmouseup, onmouseenter, onmouseleave, onmousemove }),
  );

  function readFont() {
    const { fontFamily, fontSize, fontStyle, fontWeight, letterSpacing, textTransform } = getComputedStyle(wrapper);
    chart.font = { fontFamily, fontSize, fontStyle, fontWeight, letterSpacing, textTransform };
  }

  onMount(() => {
    readFont();
    chart.live = true;

    let isGone = false;
    if (document.fonts?.status === 'loading') {
      void document.fonts.ready.then(() => {
        if (isGone) return;
        clearStringCache();
        clearTextMeasurers();
        readFont();
      });
    }
    return () => {
      isGone = true;
      events.destroy();
      chart.destroy();
    };
  });
  $effect(() => {
    if (childLayer) return watchDocumentOrder(chart, childLayer);
  });
  $effect(() => {
    if (isMeasured) return watchElementSize(wrapper, 'content-box', (size) => (measured = size));
  });

  const htmlViews = $derived(chart.views.filter((view) => view.slot !== undefined));
  const css = $derived(
    toStyleString({ position: 'relative', cursor: 'default', width: outerWidth, height: outerHeight, ...style }),
  );
</script>

<div class={['recharts-wrapper', className]} style={css} bind:this={wrapper} {...events.listeners}>
  {#if isPositiveNumber(width) && isPositiveNumber(height)}
    <Surface
      {...others}
      bind:ref={svgRef}
      id={surfaceId}
      {title}
      {desc}
      role={role ?? (accessibilityLayer ? 'application' : undefined)}
      tabIndex={tabIndex ?? (accessibilityLayer ? 0 : undefined)}
      {width}
      {height}
      style="width:100%;height:100%;display:block"
    >
      <LayerOutlet registry={chart} side="below" />
      <g bind:this={childLayer}>{@render children?.()}</g>
      <LayerOutlet registry={chart} side="above" />
    </Surface>
    {#each htmlViews as view (view.id)}<Bridge {view} />{/each}
  {/if}
</div>
