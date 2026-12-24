<!--
  Ported from Recharts 3.11.3 (MIT), commit c4491f1: src/chart/CartesianChart.tsx, CategoricalChart.tsx,
  RechartsWrapper.tsx and src/container/RootSurface.tsx. Not public: LineChart, PieChart and their siblings are.
-->
<script lang="ts">
  import { onMount, untrack, type Snippet } from 'svelte';
  import { getPanorama, setPanorama } from '../cartesian/panorama.js';
  import { findContainerSize } from '../component/containerSize.js';
  import Surface from '../container/Surface.svelte';
  import { clearStringCache } from '../core/util/DOMUtils.js';
  import { isPositiveNumber } from '../core/util/isWellBehavedNumber.js';
  import { toStyleString } from '../core/util/style.js';
  import { clearTextMeasurers } from '../core/util/textMeasurer.js';
  import type { LayoutType, Percent, Size } from '../core/util/types.js';
  import type { CartesianChartProps, ChartProps } from './chartProps.js';
  import Bridge from '../state/Bridge.svelte';
  import {
    ChartState,
    setChart,
    type ChartOptions,
    type ChartStateOptions,
    type ResolvedChartProps,
  } from '../state/ChartState.svelte.js';
  import { collect } from '../state/collect.js';
  import { watchDocumentOrder } from '../state/documentOrder.js';
  import { watchElementSize } from '../state/elementSize.js';
  import { createChartEvents } from '../state/events.js';
  import LayerOutlet from '../state/LayerOutlet.svelte';
  import { markCollecting, setRegistry } from '../state/register.svelte.js';
  import { isInSidewaysScroller, SIDEWAYS_IS_OURS } from '../state/touchAction.js';
  import { joinGroup, sendTooltip } from '../state/sync.js';
  import { findTheme } from '../theme/context.js';

  interface Props extends ChartProps, Pick<CartesianChartProps, 'baseValue'> {
    options: ChartOptions;
    layout?: LayoutType;
    /** Charts with other axes than x and y have a state of their own. */
    createState?: (
      uid: string,
      options: ChartOptions,
      props: () => ResolvedChartProps,
      more: ChartStateOptions,
    ) => ChartState;
    /** Drawn below the svg, inside of the height of the chart. */
    footer?: Snippet;
    footerHeight?: number;
  }

  let {
    options,
    createState = (...args) => new ChartState(...args),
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
    theme: ownTheme,
    footer,
    footerHeight = 0,
    stackOffset = 'none',
    reverseStackOrder = false,
    syncId,
    syncMethod,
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
    ontouchstart,
    ontouchmove,
    ontouchend,
    ...others
  }: Props = $props();

  const nothing = {
    active: false,
    index: null,
    label: undefined,
    coordinate: undefined,
    dataKey: undefined,
    graphicalItemId: undefined,
  };

  const uid = $props.id();
  const surfaceId = `${uid}-surface`;

  // Inside of a brush, the chart is a part of the drawing around it, and the brush decides about size and data.
  const panorama = getPanorama();
  setPanorama(undefined);

  const themeAround = findTheme();
  const theme = $derived(ownTheme === undefined ? themeAround?.() : ownTheme);

  const container = panorama ? undefined : findContainerSize();
  const outerWidth = $derived(container?.()?.width ?? widthProp ?? (theme?.chart?.width as Percent | undefined));
  const outerHeight = $derived(container?.()?.height ?? heightProp ?? (theme?.chart?.height as Percent | undefined));
  /** The browser has to tell the size when it is not given in pixels. */
  const isMeasured = $derived(
    !panorama && (responsive || typeof outerWidth === 'string' || typeof outerHeight === 'string'),
  );
  let measured = $state.raw<Size | undefined>(undefined);
  const toPixels = (value: unknown) => (typeof value === 'number' ? value : 0);
  const width = $derived(
    panorama ? panorama.width : ((isMeasured ? measured?.width : undefined) ?? toPixels(outerWidth)),
  );
  const height = $derived(
    panorama ? panorama.height : ((isMeasured ? measured?.height : undefined) ?? toPixels(outerHeight)),
  );

  // svelte-ignore state_referenced_locally
  const chart = createState(
    uid,
    options,
    () => ({
      data: panorama ? panorama.data : data,
      width,
      height,
      layout,
      margin: panorama ? panorama.margin : margin,
      barCategoryGap,
      barGap,
      barSize,
      maxBarSize,
      baseValue,
      stackOffset,
      reverseStackOrder,
      accessibilityLayer,
      syncId: panorama ? undefined : syncId,
      syncMethod,
    }),
    {
      isHydrating: typeof document !== 'undefined' && document.getElementById(surfaceId) !== null,
      mainChart: panorama?.chart,
      theme: () => theme,
    },
  );
  setChart(chart);
  setRegistry(chart);
  markCollecting();
  // svelte-ignore state_referenced_locally
  collect(chart, children);

  let wrapper = $state<HTMLDivElement | null>(null);
  let childLayer = $state<SVGGElement | null>(null);
  const events = createChartEvents(
    chart,
    () => wrapper!,
    () => ({
      onclick,
      ondblclick,
      oncontextmenu,
      onmousedown,
      onmouseup,
      onmouseenter,
      onmouseleave,
      onmousemove,
      ontouchstart,
      ontouchmove,
      ontouchend,
    }),
  );

  function readFont() {
    if (!wrapper && !svgRef) return;
    const { fontFamily, fontSize, fontStyle, fontWeight, letterSpacing, textTransform } = getComputedStyle(
      (wrapper ?? svgRef)!,
    );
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
    if (isMeasured) return watchElementSize(wrapper!, 'content-box', (size) => (measured = size));
  });

  $effect(() => {
    const { syncId } = chart.props;
    if (syncId !== undefined) return joinGroup(syncId, chart);
  });
  let hasSent = false;
  $effect(() => {
    const { syncId } = chart.props;
    const { tooltip, plotArea } = chart;
    if (syncId === undefined || tooltip.sync.active) {
      hasSent = false;
      return;
    }
    const { isActive, index, label, coordinate, activeDataKey, graphicalItemId } = tooltip;
    if (!isActive && !hasSent) return;
    hasSent = isActive;
    const message = { active: isActive, index: index ?? null, label, coordinate, dataKey: activeDataKey };
    untrack(() => sendTooltip(syncId, chart, { ...message, graphicalItemId, source: plotArea }));
  });
  $effect(() => () => {
    // Without this, the others would go on showing the point of a chart that is gone.
    if (hasSent && syncId !== undefined) sendTooltip(syncId, chart, { ...nothing, source: chart.plotArea });
  });

  const hasTooltip = $derived(chart.extras.some((extra) => extra.kind === 'tooltip'));
  let touchAction = $state<string | undefined>(undefined);
  $effect(() => {
    void width; // a wider chart may need a scrollbar
    if (!wrapper || !hasTooltip) return;
    // After the browser has laid out the page, so that asking for sizes costs nothing.
    const timer = setTimeout(() => (touchAction = isInSidewaysScroller(wrapper!) ? undefined : SIDEWAYS_IS_OURS), 50);
    return () => {
      clearTimeout(timer);
      touchAction = undefined;
    };
  });

  /** Browsers draw a frame around an svg that was clicked, not only around one that the keyboard has reached. */
  let isFocusedByPointer = $state(false);
  const onfocusin = (event: FocusEvent) => {
    isFocusedByPointer = event.target === svgRef && !svgRef?.matches(':focus-visible');
    events.listeners.onfocusin(event);
  };

  const onkeydowncapture = (event: KeyboardEvent) => {
    // Ctrl and the wheel zoom a map, and Ctrl with C copies. Neither means that the keyboard has taken over.
    const isModifier = ['Control', 'Shift', 'Alt', 'Meta'].includes(event.key);
    if (!isModifier && !event.ctrlKey && !event.metaKey && !event.altKey) isFocusedByPointer = false;
  };

  const htmlViews = $derived(chart.views.filter((view) => view.slot !== undefined));
  const css = $derived(
    toStyleString({
      position: 'relative',
      cursor: 'default',
      touchAction,
      ...theme?.chart,
      width: outerWidth,
      height: outerHeight,
      ...style,
    }),
  );
</script>

{#snippet drawing()}
  <LayerOutlet registry={chart} side="below" />
  <g bind:this={childLayer}>{@render children?.()}</g>
  <LayerOutlet registry={chart} side="above" />
{/snippet}

{#if panorama}
  <Surface
    bind:ref={svgRef}
    id={surfaceId}
    x={panorama.x}
    y={panorama.y}
    {width}
    {height}
    aria-hidden="true"
    style="pointer-events:none"
  >
    {@render drawing()}
  </Surface>
{:else}
  <div
    class={['recharts-wrapper', className]}
    style={css}
    bind:this={wrapper}
    {...events.listeners}
    {onfocusin}
    {onkeydowncapture}
  >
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
        height={height - footerHeight}
        style="width:100%;height:{footerHeight > 0
          ? `calc(100% - ${footerHeight}px)`
          : '100%'};display:block{isFocusedByPointer ? ';outline:none' : ''}"
      >
        {@render drawing()}
      </Surface>
      {@render footer?.()}
      {#each htmlViews as view (view.id)}<Bridge {view} />{/each}
    {/if}
  </div>
{/if}
