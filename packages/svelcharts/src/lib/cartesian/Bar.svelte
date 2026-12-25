<!-- Ported from Recharts 3.11.3 (MIT), commit c4491f1: src/cartesian/Bar.tsx -->
<svelte:options namespace="svg" />

<script lang="ts" module>
  import { enableStacks } from '../state/stacks.js';
  import type { Fill } from '../fill/fills.js';
  import type { Snippet } from 'svelte';
  import type { LabelListProp } from '../component/LabelList.svelte';
  import type { AnimationProps } from '../animation/ItemsAnimation.svelte.js';
  import type { AnimationInterpolateFn } from '../core/animation/AnimatedItems.js';
  import type { AnimationMatchByProp } from '../core/animation/matchBy.js';
  import type { BarRectangleItem } from '../core/cartesian/Bar.js';
  import type { Formatter, TooltipType } from '../core/component/DefaultTooltipContent.js';
  import type { AxisId } from '../core/state/cartesianAxisSlice.js';
  import type { MinPointSize } from '../core/util/BarUtils.js';
  import type { StackId } from '../core/util/ChartUtils.js';
  import type { CartesianLayout, DataKey, LegendType } from '../core/util/types.js';
  import type { RectangleProps, RectRadius } from '../shape/Rectangle.svelte';
  import type { ItemEventProps } from '../state/itemEvents.js';
  import type { SvgProps } from '../types.js';

  export type { BarRectangleItem };
  /** What a `shape` snippet receives: the attributes of the bar, its place, and the data entry as `payload`. */
  export type BarShapeProps = Omit<BarRectangleItem, 'className' | 'ref' | 'children' | `on${string}`> & {
    index: number;
    isActive: boolean;
    dataKey: DataKey<any> | undefined; // eslint-disable-line @typescript-eslint/no-explicit-any
    /** True while the bars move. */
    isAnimating: boolean;
  };
  /** An object sets attributes, a snippet draws the bar. */
  export type BarShape = RectangleProps | Snippet<[BarShapeProps]>;

  export interface BarProps
    extends
      AnimationProps,
      ItemEventProps<BarRectangleItem>,
      Omit<SvgProps<SVGPathElement>, 'fill' | 'name' | 'values' | 'radius' | keyof ItemEventProps<unknown>> {
    /** Which value of a data entry to draw. A value of `[from, to]` makes a floating bar. */
    dataKey?: DataKey<any>; // eslint-disable-line @typescript-eslint/no-explicit-any
    /** Data of these bars alone. Defaults to the data of the chart. */
    data?: ReadonlyArray<unknown>;
    name?: string | number;
    unit?: string | number;
    fill?: Fill;
    stroke?: string;
    /** Bars with the same id are stacked. */
    stackId?: StackId;
    /** Thickness in pixels, or a percentage of the plot area. Calculated by default. */
    barSize?: number | string;
    maxBarSize?: number;
    /** Smallest length in pixels, so that small values stay visible. */
    minPointSize?: MinPointSize;
    /** One radius for all corners, or one for each, clockwise from the top left. */
    radius?: RectRadius;
    shape?: BarShape;
    /** How the bar at the pointer looks. */
    activeBar?: boolean | BarShape;
    /** Something behind each bar, over the full length of the axis. */
    background?: boolean | (RectangleProps & { zIndex?: number }) | Snippet<[BarShapeProps]>;
    /** Hides the bars. They stay in the legend, greyed out. */
    hide?: boolean;
    legendType?: LegendType;
    /** `'none'` keeps the bars out of the tooltip. */
    tooltipType?: TooltipType;
    /** Formats the value in the tooltip. */
    formatter?: Formatter;
    xAxisId?: AxisId;
    yAxisId?: AxisId;
    /** Which old bar becomes which new one when the data changes. */
    animationMatchBy?: AnimationMatchByProp<BarRectangleItem>;
    animationInterpolateFn?: AnimationInterpolateFn<BarRectangleItem, CartesianLayout>;
    /** `true` writes the value next to each bar. More options: `<LabelList>`. */
    label?: LabelListProp;
    zIndex?: number;
    children?: Snippet;
  }

  enableStacks();
</script>

<script lang="ts">
  import { setSeries } from '../component/labelContext.js';
  import LabelList, { toLabelListProps } from '../component/LabelList.svelte';
  import { ItemsAnimation } from '../animation/ItemsAnimation.svelte.js';
  import { matchAppend } from '../core/animation/matchBy.js';
  import { defaultBarAnimateItems } from '../core/cartesian/Bar.js';
  import type { LegendPayload } from '../core/component/DefaultLegendContent.js';
  import { getRectanglePath } from '../core/shape/Rectangle.js';
  import type { BarSettings } from '../core/state/types/BarSettings.js';
  import type { ChartData } from '../core/state/chartDataSlice.js';
  import type { TooltipPayloadConfiguration } from '../core/state/tooltipSlice.js';
  import { getNormalizedStackId, getTooltipNameProp } from '../core/util/ChartUtils.js';
  import { toStyleString } from '../core/util/style.js';
  import { toSvgAttributes } from '../core/util/svgAttributes.js';
  import { DefaultZIndexes } from '../core/zIndex/DefaultZIndexes.js';
  import { getLook, getSeriesLook } from '../theme/looks.js';
  import Rectangle from '../shape/Rectangle.svelte';
  import PaintDefs from '../fill/PaintDefs.svelte';
  import { getPaints } from '../fill/paints.js';
  import { getBarRectangles, getRoundEnds } from '../state/bars.js';
  import { getChart } from '../state/ChartState.svelte.js';
  import { getItemClip } from '../state/clip.js';
  import { MARKER } from '../state/documentOrder.js';
  import { bindItemEvents, splitEvents, type ItemTooltip } from '../state/itemEvents.js';
  import { useItem, useView } from '../state/register.svelte.js';
  import { getBarStack } from './barStackContext.js';
  import { getSpan } from './spanContext.js';
  import { getEntryAttributes, getEntryColor } from './entryAttributes.js';

  let {
    id: userId,
    dataKey: ownDataKey,
    data,
    name,
    unit,
    fill: ownFill,
    stroke: ownStroke,
    strokeWidth: ownStrokeWidth,
    stackId: ownStackId,
    barSize,
    maxBarSize,
    minPointSize = 0,
    radius: ownRadius,
    shape,
    activeBar = false,
    background = false,
    hide = false,
    legendType = 'rect',
    tooltipType,
    formatter,
    xAxisId = 0,
    yAxisId = 0,
    isAnimationActive = 'auto',
    animationBegin = 0,
    animationDuration = 400,
    animationEasing = 'ease',
    animationMatchBy = matchAppend,
    animationInterpolateFn = defaultBarAnimateItems,
    onAnimationStart,
    onAnimationEnd,
    label = false,
    zIndex = DefaultZIndexes.bar,
    class: className,
    style,
    children,
    ...others
  }: BarProps = $props();

  const chart = getChart('Bar');
  const stack = getBarStack();
  const span = getSpan();
  const x = $derived(chart.axis('xAxis', xAxisId));
  const y = $derived(chart.axis('yAxis', yAxisId));
  // Bars without their own dataKey show what the value axis shows.
  const dataKey = $derived(ownDataKey ?? (chart.layout === 'horizontal' ? y : x).settings.dataKey);
  const theme = $derived(
    getSeriesLook(chart, dataKey, { ...others, fill: ownFill, stroke: ownStroke, strokeWidth: ownStrokeWidth }, {}),
  );
  const { fill, stroke, strokeWidth } = $derived(theme.look);
  const stackId = $derived(getNormalizedStackId(stack ? stack.stackId : ownStackId));

  const item = useItem<BarSettings>('bar', {
    settings: (id) => ({
      type: 'bar',
      id: String(userId ?? id),
      data,
      dataKey,
      hide,
      xAxisId,
      yAxisId,
      zAxisId: 0,
      stackId,
      barSize,
      maxBarSize,
      minPointSize,
      isPanorama: false,
      hasCustomShape: shape !== undefined,
      strokeWidth: ownStrokeWidth as number | string | undefined,
    }),
    geometry: (settings) => getBarRectangles(chart, settings, entries),
    legend: (): LegendPayload[] => [
      {
        inactive: hide,
        dataKey,
        type: legendType,
        color: fill,
        value: getTooltipNameProp(name, dataKey),
        payload: { fill, stroke, strokeWidth, dataKey, name, legendType } as never,
        fill: theme.paint(),
      },
    ],
    tooltip: (id): TooltipPayloadConfiguration => ({
      dataDefinedOnItem: undefined,
      getPosition: () => undefined,
      getEntryColor: colorOf,
      getRows: span?.rows,
      settings: {
        stroke,
        strokeWidth: strokeWidth as number,
        fill,
        dataKey,
        nameKey: undefined,
        name: getTooltipNameProp(name, dataKey),
        hide,
        type: tooltipType,
        color: fill,
        unit,
        formatter,
        graphicalItemId: String(userId ?? id),
      },
    }),
  });
  useView(
    item.id,
    () => (typeof background === 'object' ? background.zIndex : undefined) ?? (DefaultZIndexes.barBackground as number),
    backgrounds,
  );
  useView(item.id, () => zIndex, bars);
  useView(item.id, () => DefaultZIndexes.activeBar, activeBars);

  const id: string = $derived(String(userId ?? item.id));
  const entries: ChartData = $derived(
    data?.length ? chart.withCells(id, data) : chart.withCells(id, chart.displayedData, chart.range.startIndex),
  );
  function colorOf(entry: unknown) {
    const own = theme.forEntry(entry) ?? theme.look;
    return getEntryColor(entry, own.fill, own.stroke);
  }
  const rectangles = $derived(item.geometry as readonly BarRectangleItem[] | undefined);

  const animation = new ItemsAnimation<BarRectangleItem, CartesianLayout>({
    items: () => (hide ? undefined : rectangles),
    layout: () => chart.layout,
    isSameShape: (a, b) => a.x === b.x && a.y === b.y && a.width === b.width && a.height === b.height,
    isSameData: (a, b) => a.payload === b.payload && String(a.value) === String(b.value),
    plotArea: () => chart.offset,
    props: () => ({
      isAnimationActive,
      animationBegin,
      animationDuration,
      animationEasing,
      onAnimationStart,
      onAnimationEnd,
    }),
    matchBy: () => animationMatchBy,
    interpolate: () => animationInterpolateFn,
    isTooMuch: () => (rectangles?.length ?? 0) > 1000,
    skipEntrance: chart.isHydrating,
  });

  const events = $derived(splitEvents(others as RectangleProps));
  /** Attributes that all bars have in common. */
  const shared = $derived<RectangleProps>({
    ...events.attributes,
    ...theme.look,
    ...(typeof shape === 'object' ? shape : undefined),
  });
  const attributes = $derived(toSvgAttributes(shared));
  const css = $derived(toStyleString((typeof shape === 'object' ? shape.style : undefined) ?? style));
  /** One radius for all bars, or with a theme that rounds them one for each. */
  const radius = $derived((typeof shape === 'object' ? shape.radius : undefined) ?? ownRadius);
  const ends = $derived.by(() => {
    const size = chart.theme?.shape?.barRadius;
    return size && radius === undefined && !stack
      ? getRoundEnds(chart, item.settings, rectangles ?? [], size)
      : undefined;
  });
  const cornersOf = (entry: BarRectangleItem) => radius ?? ends?.get(entry.originalDataIndex) ?? 0;

  const itemTooltip: ItemTooltip = {
    id: () => String(userId ?? item.id),
    enter: ({ tooltipPosition }: BarRectangleItem, index) =>
      chart.tooltip.enterItem({ id: String(userId ?? item.id), index, dataKey, coordinate: tooltipPosition }),
    leave: () => chart.tooltip.leaveItem(),
    click: ({ tooltipPosition }: BarRectangleItem, index) =>
      chart.tooltip.clickItem({ id: String(userId ?? item.id), index, dataKey, coordinate: tooltipPosition }),
  };
  const listeners = (entry: BarRectangleItem) =>
    bindItemEvents(
      events.handlers,
      chart.tooltip.eventType === 'item' ? itemTooltip : undefined,
      entry,
      entry.originalDataIndex,
    );

  const toSnippetProps = (entry: BarRectangleItem, index: number, isActive: boolean): BarShapeProps => ({
    ...(shared as object),
    radius: cornersOf(entry),
    ...entry,
    ...paints?.of(entry.payload, index),
    index,
    isActive,
    dataKey,
    isAnimating: animation.isAnimating,
  });

  const clipId = $derived(`${item.id}-clip`);
  const clip = $derived(getItemClip(chart, x, y));

  /** Data index of the bar to highlight. */
  const activeIndex = $derived.by(() => {
    const { index, isActive, activeDataKey } = chart.tooltip;
    if (!activeBar || !isActive || index == null || (activeDataKey != null && activeDataKey !== dataKey)) return -1;
    return Number(index);
  });
  const colorsOf = (entry: unknown) => {
    const own = theme.forEntry(entry) ?? theme.look;
    return { fill: getEntryColor(entry, own.fill, undefined), stroke: own.stroke };
  };
  const paints = $derived(
    getPaints(
      item.id,
      (rectangles ?? []).map(({ payload }) => payload),
      theme.paint,
      (entry) => colorsOf(entry).fill,
    ),
  );
  setSeries({
    name: 'Bar',
    isFilled: true,
    get theme() {
      return theme.label;
    },
    get id() {
      return String(userId ?? item.id);
    },
    get xAxisId() {
      return xAxisId;
    },
    get yAxisId() {
      return yAxisId;
    },
    labels: () =>
      hide || animation.isAnimating
        ? undefined
        : rectangles?.map(({ x, y, width, height, value, payload, parentViewBox, fill, originalDataIndex }) => ({
            value,
            payload,
            viewBox: { x, y, width, height },
            parentViewBox,
            fill,
            shape: chart.isThemed ? colorsOf(payload) : undefined,
            index: originalDataIndex,
          })),
    clip: () => clip && { area: clip, path: `url(#${clipId})` },
    errorPoints: () =>
      rectangles?.map(({ x, y, value, payload }) => ({
        x,
        y,
        value: Array.isArray(value) ? value[1] : value,
        payload,
      })),
    errorOffset: () => {
      const first = rectangles?.[0];
      return ((chart.layout === 'vertical' ? first?.height : first?.width) ?? 0) / 2;
    },
  });
  const labelProps = $derived(toLabelListProps(label));
  const behind = $derived(getLook(chart.theme, 'barBackground', {}, { fill: '#eee' }));
</script>

<g {...{ [MARKER]: item.id }}>
  {#if labelProps}<LabelList {...labelProps} />{/if}
  {@render children?.()}
</g>

{#snippet bar(entry: BarRectangleItem, index: number, option: BarShape | undefined, isActive: boolean)}
  {const own = $derived(getEntryAttributes(entry.payload))}
  {#if typeof option === 'function'}
    {@render option(toSnippetProps(entry, index, isActive))}
  {:else if isActive}
    <Rectangle
      {...shared}
      {...theme.forEntry(entry.payload)}
      {...own}
      {...paints?.of(entry.payload, index)}
      {...theme.active(option === undefined || option === shape ? true : option, entry.payload)}
      {style}
      radius={cornersOf(entry)}
      {...option}
      x={entry.x}
      y={entry.y}
      width={entry.width}
      height={entry.height}
    />
  {:else if entry.width !== 0 && entry.height !== 0}
    <path
      {...attributes}
      {...own && toSvgAttributes({ ...theme.forEntry(entry.payload), ...own })}
      {...paints?.of(entry.payload, index)}
      class="recharts-rectangle"
      style={css}
      d={getRectanglePath(entry.x, entry.y, entry.width, entry.height, cornersOf(entry))}
    />
  {/if}
{/snippet}

{#snippet bars()}
  {#if !hide && rectangles}
    <g class={['recharts-layer recharts-bar', className]} id={userId as string | undefined}>
      {#if clip}<defs>
          <clipPath id={clipId}><rect x={clip.x} y={clip.y} width={clip.width} height={clip.height} /></clipPath>
        </defs>{/if}
      <PaintDefs {paints} />
      <g class="recharts-layer recharts-bar-rectangles" clip-path={clip && `url(#${clipId})`}>
        {#each animation.shown as entry, i (i)}
          {#if entry.originalDataIndex !== activeIndex}
            <g
              class="recharts-layer recharts-bar-rectangle"
              clip-path={stack?.clipPath(entry.originalDataIndex)}
              {...listeners(entry)}
            >
              {@render bar(entry, i, shape, false)}
            </g>
          {/if}
        {/each}
      </g>
    </g>
  {/if}
{/snippet}

{#snippet activeBars()}
  {#if activeIndex >= 0 && !hide}
    {#each animation.shown as entry, i (i)}
      {#if entry.originalDataIndex === activeIndex}
        <g
          class="recharts-layer recharts-bar-rectangle recharts-active-bar"
          clip-path={stack?.clipPath(entry.originalDataIndex)}
          {...listeners(entry)}
        >
          {@render bar(entry, i, typeof activeBar === 'boolean' ? shape : activeBar, true)}
        </g>
      {/if}
    {/each}
  {/if}
{/snippet}

{#snippet backgrounds()}
  {#if background && !hide && rectangles}
    {#each rectangles as entry, i (i)}
      {#if entry.background}
        <g class="recharts-layer recharts-bar-background" {...listeners(entry)}>
          {#if typeof background === 'function'}
            {@render background({
              ...toSnippetProps(entry, i, false),
              ...(entry.background as { x: number; y: number; width: number; height: number }),
              fill: behind.fill,
            })}
          {:else}
            <Rectangle
              {...behind}
              x={entry.background.x ?? 0}
              y={entry.background.y ?? 0}
              width={entry.background.width}
              height={entry.background.height}
              {...typeof background === 'object' ? background : undefined}
              class={['recharts-bar-background-rectangle', typeof background === 'object' && background.class]}
            />
          {/if}
        </g>
      {/if}
    {/each}
  {/if}
{/snippet}
