<!-- Ported from Recharts 3.11.3 (MIT), commit c4491f1: src/polar/RadialBar.tsx -->
<svelte:options namespace="svg" />

<script lang="ts" module>
  import type { Fill } from '../fill/fills.js';
  import type { Snippet } from 'svelte';
  import type { AnimationProps } from '../animation/ItemsAnimation.svelte.js';
  import type { LabelListProp } from '../component/LabelList.svelte';
  import type { AnimationInterpolateFn } from '../core/animation/AnimatedItems.js';
  import type { AnimationMatchByProp } from '../core/animation/matchBy.js';
  import type { Formatter, TooltipType } from '../core/component/DefaultTooltipContent.js';
  import type { RadialBarDataItem } from '../core/polar/RadialBar.js';
  import type { AxisId } from '../core/state/cartesianAxisSlice.js';
  import type { StackId } from '../core/util/ChartUtils.js';
  import type { DataKey, LegendType, PolarLayout } from '../core/util/types.js';
  import type { SectorProps } from '../shape/Sector.svelte';
  import type { ItemEventProps } from '../state/itemEvents.js';
  import type { SvgProps } from '../types.js';

  export type { RadialBarDataItem };
  /** What a `shape` snippet receives: place and look of the bar, and the data entry as `payload`. */
  export type RadialBarShapeProps = Omit<RadialBarDataItem, 'className' | 'ref' | 'children' | `on${string}`> & {
    index: number;
    isActive: boolean;
    cornerRadius?: number;
    /** True while the bars move. */
    isAnimating: boolean;
  };
  /** An object sets attributes, a snippet draws the bar. */
  export type RadialBarShape = SectorProps | Snippet<[RadialBarShapeProps]>;

  export interface RadialBarProps
    extends
      AnimationProps,
      ItemEventProps<RadialBarDataItem>,
      Omit<SvgProps<SVGPathElement>, 'fill' | 'name' | 'values' | 'shape' | keyof ItemEventProps<unknown>> {
    /** Which value of a data entry gives the length of the bar. By default the one of the value axis. */
    dataKey?: DataKey<any>; // eslint-disable-line @typescript-eslint/no-explicit-any
    name?: string;
    fill?: Fill;
    stroke?: string;
    /** Bars with the same id are stacked. */
    stackId?: StackId;
    /** Thickness in pixels. Calculated by default. */
    barSize?: number;
    maxBarSize?: number;
    /** Smallest angle, or in the `centric` layout smallest length, so that small values stay visible. */
    minPointSize?: number;
    /** Smallest angle of bars that are not zero. */
    minAngle?: number;
    cornerRadius?: number | string;
    /** Turns bars that are too short for round corners into circles. */
    forceCornerRadius?: boolean;
    /** Lets the corners reach over the ends of the bar. */
    cornerIsExternal?: boolean;
    shape?: RadialBarShape;
    /** How the bar at the pointer looks. */
    activeShape?: boolean | RadialBarShape;
    /** Something behind each bar, over the full angle of the chart. */
    background?: boolean | (SectorProps & { zIndex?: number }) | Snippet<[RadialBarShapeProps]>;
    /** Hides the bars. They stay in the legend. */
    hide?: boolean;
    legendType?: LegendType;
    /** `'none'` keeps the bars out of the tooltip. */
    tooltipType?: TooltipType;
    /** Formats the value in the tooltip. */
    formatter?: Formatter;
    angleAxisId?: AxisId;
    radiusAxisId?: AxisId;
    /** Which old bar becomes which new one when the data changes. */
    animationMatchBy?: AnimationMatchByProp<RadialBarDataItem>;
    animationInterpolateFn?: AnimationInterpolateFn<RadialBarDataItem, PolarLayout>;
    /** `true` writes the value on each bar. More options: `<LabelList>`. */
    label?: LabelListProp;
    zIndex?: number;
    children?: Snippet;
  }
</script>

<script lang="ts">
  import { ItemsAnimation } from '../animation/ItemsAnimation.svelte.js';
  import { getEntryAttributes, getEntryColor } from '../cartesian/entryAttributes.js';
  import { setSeries } from '../component/labelContext.js';
  import LabelList, { toLabelListProps } from '../component/LabelList.svelte';
  import { matchAppend } from '../core/animation/matchBy.js';
  import type { LegendPayload } from '../core/component/DefaultLegendContent.js';
  import { defaultRadialBarAnimateItems, parseCornerRadius } from '../core/polar/RadialBar.js';
  import type { ChartData } from '../core/state/chartDataSlice.js';
  import type { TooltipPayloadConfiguration } from '../core/state/tooltipSlice.js';
  import type { RadialBarSettings } from '../core/state/types/RadialBarSettings.js';
  import { getNormalizedStackId, getTooltipNameProp } from '../core/util/ChartUtils.js';
  import { DefaultZIndexes } from '../core/zIndex/DefaultZIndexes.js';
  import { getLook, getSeriesLook } from '../theme/looks.js';
  import Sector from '../shape/Sector.svelte';
  import PaintDefs from '../fill/PaintDefs.svelte';
  import { getPaints } from '../fill/paints.js';
  import { MARKER } from '../state/documentOrder.js';
  import { bindItemEvents, splitEvents, type ItemTooltip } from '../state/itemEvents.js';
  import { getPolarChart } from '../state/PolarChartState.svelte.js';
  import { getRadialBarSectors } from '../state/radialBars.js';
  import { useItem, useView } from '../state/register.svelte.js';

  let {
    id: userId,
    dataKey: ownDataKey,
    name,
    fill: ownFill,
    stroke: ownStroke,
    strokeWidth: ownStrokeWidth,
    stackId,
    barSize,
    maxBarSize,
    minPointSize = 0,
    minAngle = 0,
    cornerRadius,
    forceCornerRadius = false,
    cornerIsExternal = false,
    shape,
    activeShape = false,
    background = false,
    hide = false,
    legendType = 'rect',
    tooltipType,
    formatter,
    angleAxisId = 0,
    radiusAxisId = 0,
    isAnimationActive = 'auto',
    animationBegin = 0,
    animationDuration = 1500,
    animationEasing = 'ease',
    animationMatchBy = matchAppend,
    animationInterpolateFn = defaultRadialBarAnimateItems,
    onAnimationStart,
    onAnimationEnd,
    label = false,
    zIndex = DefaultZIndexes.bar,
    class: className,
    children,
    ...others
  }: RadialBarProps = $props();

  const chart = getPolarChart('RadialBar');
  const valueAxis = $derived(
    chart.polarLayout === 'radial'
      ? chart.polarAxis('angleAxis', angleAxisId)
      : chart.polarAxis('radiusAxis', radiusAxisId),
  );
  const dataKey = $derived(ownDataKey ?? valueAxis.settings.dataKey);

  const theme = $derived(
    getSeriesLook(chart, dataKey, { ...others, fill: ownFill, stroke: ownStroke, strokeWidth: ownStrokeWidth }, {}),
  );
  const { fill, stroke, strokeWidth } = $derived(theme.look);
  const colorsOf = (entry: unknown) => {
    const own = theme.forEntry(entry) ?? theme.look;
    return { fill: getEntryColor(entry, own.fill, undefined), stroke: own.stroke };
  };
  const colorOf = (entry: unknown) => {
    const own = theme.forEntry(entry) ?? theme.look;
    return getEntryColor(entry, own.fill, own.stroke);
  };
  const behind = $derived(getLook(chart.theme, 'barBackground', {}, { fill: '#eee' }));

  const item = useItem<RadialBarSettings>('radialBar', {
    settings: (id) => ({
      type: 'radialBar',
      id: String(userId ?? id),
      data: undefined,
      dataKey,
      hide,
      angleAxisId,
      radiusAxisId,
      stackId: getNormalizedStackId(stackId),
      barSize,
      maxBarSize,
      minAngle,
      minPointSize,
    }),
    geometry: (settings) => getRadialBarSectors(chart, settings, entries),
    legend: (): LegendPayload[] =>
      entries.map((entry) => ({
        type: legendType,
        value: (entry as { name?: string } | null | undefined)?.name,
        payload: entry as object,
        color: colorOf(entry),
        fill: theme.paint(entry),
      })),
    tooltip: (id): TooltipPayloadConfiguration => ({
      dataDefinedOnItem: sectors ?? [],
      getPosition: () => undefined,
      getEntryColor: colorOf,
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
        unit: '',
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
  useView(item.id, () => DefaultZIndexes.activeBar, activeBar);

  const id: string = $derived(String(userId ?? item.id));
  const entries: ChartData = $derived(chart.withCells(id, chart.displayedData, chart.range.startIndex));
  const sectors = $derived(item.geometry as readonly RadialBarDataItem[] | undefined);

  const animation = new ItemsAnimation<RadialBarDataItem, PolarLayout>({
    items: () => (hide ? undefined : sectors),
    layout: () => chart.polarLayout,
    isSameShape: (a, b) =>
      a.startAngle === b.startAngle &&
      a.endAngle === b.endAngle &&
      a.innerRadius === b.innerRadius &&
      a.outerRadius === b.outerRadius &&
      a.cx === b.cx &&
      a.cy === b.cy,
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
    isTooMuch: () => (sectors?.length ?? 0) > 1000,
    skipEntrance: chart.isHydrating,
  });

  const events = $derived(splitEvents(others as SectorProps));
  const corners = $derived({
    cornerRadius: parseCornerRadius(cornerRadius) ?? chart.theme?.shape?.sectorRadius ?? 0,
    forceCornerRadius,
    cornerIsExternal,
  });
  /** Attributes that all bars have in common. */
  const shared = $derived<SectorProps>({ ...events.attributes, ...theme.look, ...corners });

  const target = ({ tooltipPosition }: RadialBarDataItem, index: number) => ({
    id,
    index,
    dataKey,
    coordinate: tooltipPosition,
  });
  const itemTooltip: ItemTooltip = {
    id: () => id,
    enter: (sector, index) => chart.tooltip.enterItem(target(sector, index)),
    leave: () => chart.tooltip.leaveItem(),
    click: (sector, index) => chart.tooltip.clickItem(target(sector, index)),
  };
  const listeners = (sector: RadialBarDataItem, index: number) =>
    bindItemEvents(events.handlers, chart.tooltip.eventType === 'item' ? itemTooltip : undefined, sector, index);

  const activeIndex = $derived.by(() => {
    const { index, isActive, graphicalItemId } = chart.tooltip;
    if (!activeShape || !isActive || index == null || (graphicalItemId != null && graphicalItemId !== id)) return -1;
    return Number(index);
  });

  const toSnippetProps = (sector: RadialBarDataItem, index: number, isActive: boolean) =>
    ({ ...shared, ...sector, index, isActive, isAnimating: animation.isAnimating }) as RadialBarShapeProps;

  const paints = $derived(
    getPaints(
      item.id,
      (sectors ?? []).map(({ payload }) => payload),
      theme.paint,
      (entry) => colorsOf(entry).fill,
    ),
  );
  setSeries({
    name: 'RadialBar',
    isFilled: true,
    get theme() {
      return theme.label;
    },
    get id() {
      return id;
    },
    labels: () =>
      hide || animation.isAnimating
        ? undefined
        : sectors?.map((sector, index) => ({
            value: sector.value,
            payload: sector.payload,
            viewBox: {
              cx: sector.cx,
              cy: sector.cy,
              innerRadius: sector.innerRadius,
              outerRadius: sector.outerRadius,
              startAngle: sector.startAngle,
              endAngle: sector.endAngle,
              clockWise: false,
            },
            fill: sector.fill,
            shape: colorsOf(sector.payload),
            index,
          })),
    clip: () => undefined,
  });
  const labelProps = $derived(toLabelListProps(label));
</script>

<g {...{ [MARKER]: item.id }}>
  {#if labelProps}<LabelList {...labelProps} />{/if}
  {@render children?.()}
</g>

{#snippet bar(sector: RadialBarDataItem, index: number, option: RadialBarShape | undefined, isActive: boolean)}
  {#if typeof option === 'function'}
    {@render option(toSnippetProps(sector, index, isActive))}
  {:else}
    <Sector
      {...shared}
      {...theme.forEntry(sector.payload)}
      {...getEntryAttributes(sector.payload)}
      {...paints?.of(sector.payload, index)}
      {...isActive ? theme.active(option === undefined || option === shape ? true : option, sector.payload) : undefined}
      cx={sector.cx}
      cy={sector.cy}
      innerRadius={sector.innerRadius}
      outerRadius={sector.outerRadius}
      startAngle={sector.startAngle}
      endAngle={sector.endAngle}
      cornerRadius={(sector as SectorProps).cornerRadius ?? corners.cornerRadius}
      {...option}
      class={['recharts-radial-bar-sector', option?.class]}
    />
  {/if}
{/snippet}

{#snippet bars()}
  {#if !hide && sectors}
    <g class={['recharts-layer recharts-radial-bar', className]} id={userId as string | undefined}>
      <PaintDefs {paints} />
      <g class="recharts-layer recharts-radial-bar-sectors">
        {#each animation.shown as sector, i (i)}
          {#if i !== activeIndex}
            <g class="recharts-layer" {...listeners(sector, i)}>{@render bar(sector, i, shape, false)}</g>
          {/if}
        {/each}
      </g>
    </g>
  {/if}
{/snippet}

{#snippet activeBar()}
  {const sector = $derived(activeIndex >= 0 && !hide ? animation.shown[activeIndex] : undefined)}
  {#if sector}
    <g class="recharts-layer recharts-active-shape" {...listeners(sector, activeIndex)}>
      {@render bar(sector, activeIndex, typeof activeShape === 'boolean' ? shape : activeShape, true)}
    </g>
  {/if}
{/snippet}

{#snippet backgrounds()}
  {#if background && !hide && sectors}
    <g class="recharts-layer recharts-radial-bar-background">
      {#each sectors as sector, i (i)}
        {#if sector.background}
          <g class="recharts-layer" {...bindItemEvents(events.handlers, undefined, sector, i)}>
            {#if typeof background === 'function'}
              {@render background({
                ...toSnippetProps(sector, i, false),
                ...(sector.background as RadialBarShapeProps),
                fill: behind.fill,
              })}
            {:else}
              <Sector
                cornerRadius={corners.cornerRadius}
                {...behind}
                {...sector.background as SectorProps}
                {...typeof background === 'object' ? background : undefined}
                class={['recharts-radial-bar-background-sector', typeof background === 'object' && background.class]}
              />
            {/if}
          </g>
        {/if}
      {/each}
    </g>
  {/if}
{/snippet}
