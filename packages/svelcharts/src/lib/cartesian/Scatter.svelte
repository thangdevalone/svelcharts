<!-- Ported from Recharts 3.11.3 (MIT), commit c4491f1: src/cartesian/Scatter.tsx -->
<svelte:options namespace="svg" />

<script lang="ts" module>
  import type { Fill } from '../fill/fills.js';
  import type { Snippet } from 'svelte';
  import type { LabelListProp } from '../component/LabelList.svelte';
  import type { AnimationProps } from '../animation/ItemsAnimation.svelte.js';
  import type { AnimationInterpolateFn } from '../core/animation/AnimatedItems.js';
  import type { AnimationMatchByProp } from '../core/animation/matchBy.js';
  import type { ScatterPointItem } from '../core/cartesian/Scatter.js';
  import type { Formatter, TooltipType } from '../core/component/DefaultTooltipContent.js';
  import type { AxisId } from '../core/state/cartesianAxisSlice.js';
  import type { CartesianLayout, DataKey, LegendType, NullableCoordinate } from '../core/util/types.js';
  import type { CurveProps, CurveType } from '../shape/Curve.svelte';
  import type { SymbolsProps, SymbolType } from '../shape/Symbols.svelte';
  import type { ItemEventProps } from '../state/itemEvents.js';
  import type { SvgProps } from '../types.js';

  export type { ScatterPointItem };
  /** What a `shape` snippet receives: place and size of the point, and the data entry as `payload`. */
  export type ScatterShapeProps = ScatterPointItem & {
    index: number;
    isActive: boolean;
    fill?: string;
    stroke?: string;
    /** True while the points move. */
    isAnimating: boolean;
  };
  /** A name picks a symbol, an object sets attributes, a snippet draws the point. */
  export type ScatterShape = SymbolType | SymbolsProps | Snippet<[ScatterShapeProps]>;

  export interface ScatterProps
    extends
      AnimationProps,
      ItemEventProps<ScatterPointItem>,
      Omit<SvgProps<SVGPathElement>, 'fill' | 'name' | 'values' | keyof ItemEventProps<unknown>> {
    /** Usually left out: the axes say which values to use. */
    dataKey?: DataKey<any>; // eslint-disable-line @typescript-eslint/no-explicit-any
    /** Data of these points alone. Defaults to the data of the chart. */
    data?: ReadonlyArray<unknown>;
    name?: string;
    fill?: Fill;
    stroke?: string;
    shape?: ScatterShape;
    /** How the point under the pointer looks. */
    activeShape?: boolean | ScatterShape;
    /** Draws a line through the points. */
    line?: boolean | CurveProps | Snippet<[{ points: ReadonlyArray<NullableCoordinate> }]>;
    /** `'joint'` connects the points, `'fitting'` is a straight line that fits them best. */
    lineType?: 'fitting' | 'joint';
    lineJointType?: CurveType;
    /** Hides the points. They stay in the legend, greyed out. */
    hide?: boolean;
    legendType?: LegendType;
    /** `'none'` keeps the points out of the tooltip. */
    tooltipType?: TooltipType;
    /** Formats the values in the tooltip. */
    formatter?: Formatter;
    xAxisId?: AxisId;
    yAxisId?: AxisId;
    zAxisId?: AxisId;
    /** Which old point becomes which new one when the data changes. */
    animationMatchBy?: AnimationMatchByProp<ScatterPointItem>;
    animationInterpolateFn?: AnimationInterpolateFn<ScatterPointItem, CartesianLayout>;
    /** `true` writes the value next to each point. More options: `<LabelList>`. */
    label?: LabelListProp;
    zIndex?: number;
    children?: Snippet;
  }
</script>

<script lang="ts">
  import { setSeries } from '../component/labelContext.js';
  import LabelList, { toLabelListProps } from '../component/LabelList.svelte';
  import { ItemsAnimation } from '../animation/ItemsAnimation.svelte.js';
  import { matchAppend } from '../core/animation/matchBy.js';
  import { computeScatterPoints, defaultScatterAnimateItems } from '../core/cartesian/Scatter.js';
  import type { LegendPayload } from '../core/component/DefaultLegendContent.js';
  import type { ZAxisWithScale } from '../core/state/selectors/axisSelectors.js';
  import type { ScatterSettings } from '../core/state/types/ScatterSettings.js';
  import type { ChartData } from '../core/state/chartDataSlice.js';
  import type { TooltipPayloadConfiguration } from '../core/state/tooltipSlice.js';
  import { getTooltipNameProp } from '../core/util/ChartUtils.js';
  import { getLinearRegression } from '../core/util/DataUtils.js';
  import type { TickItem } from '../core/util/types.js';
  import { DefaultZIndexes } from '../core/zIndex/DefaultZIndexes.js';
  import { getSeriesLook } from '../theme/looks.js';
  import Curve from '../shape/Curve.svelte';
  import Symbols from '../shape/Symbols.svelte';
  import PaintDefs from '../fill/PaintDefs.svelte';
  import { getPaints, toFillColor } from '../fill/paints.js';
  import { getChart } from '../state/ChartState.svelte.js';
  import { getItemClip } from '../state/clip.js';
  import { MARKER } from '../state/documentOrder.js';
  import { bindItemEvents, splitEvents, type ItemTooltip } from '../state/itemEvents.js';
  import { useItem, useView } from '../state/register.svelte.js';
  import { getEntryAttributes, getEntryColor } from './entryAttributes.js';

  let {
    id: userId,
    dataKey,
    data,
    name,
    fill: ownFillProp,
    stroke: ownStroke,
    strokeWidth: ownStrokeWidth,
    strokeOpacity,
    strokeDasharray,
    fillOpacity,
    shape = 'circle',
    activeShape = false,
    line = false,
    lineType = 'joint',
    lineJointType = 'linear',
    hide = false,
    legendType,
    tooltipType,
    formatter,
    xAxisId = 0,
    yAxisId = 0,
    zAxisId = 0,
    isAnimationActive = 'auto',
    animationBegin = 0,
    animationDuration = 400,
    animationEasing = 'linear',
    animationMatchBy = matchAppend,
    animationInterpolateFn = defaultScatterAnimateItems,
    onAnimationStart,
    onAnimationEnd,
    label = false,
    zIndex = DefaultZIndexes.scatter,
    class: className,
    children,
    ...others
  }: ScatterProps = $props();

  const ownFill = $derived(toFillColor(ownFillProp));
  const chart = getChart('Scatter');
  const x = $derived(chart.axis('xAxis', xAxisId));
  const y = $derived(chart.axis('yAxis', yAxisId));
  const z = $derived(chart.axis('zAxis', zAxisId));

  const themeKey = $derived(dataKey ?? (chart.layout === 'horizontal' ? y : x).settings.dataKey);
  const theme = $derived(
    getSeriesLook(
      chart,
      themeKey,
      {
        fill: ownFillProp,
        stroke: ownStroke,
        strokeWidth: ownStrokeWidth,
        strokeOpacity,
        strokeDasharray,
        fillOpacity,
      },
      {},
    ),
  );
  const { fill, stroke, strokeWidth } = $derived(theme.look);

  const item = useItem<ScatterSettings>('scatter', {
    settings: (id) => ({
      type: 'scatter',
      id: String(userId ?? id),
      data: data as ScatterSettings['data'],
      dataKey,
      hide,
      xAxisId,
      yAxisId,
      zAxisId,
      name,
      tooltipType,
      isPanorama: false,
    }),
    geometry(settings) {
      const [xAxis, yAxis] = [x.withScale, y.withScale];
      if (!xAxis || !yAxis || !x.itemTicks?.length || !y.itemTicks?.length) return undefined;
      return computeScatterPoints({
        displayedData: entries,
        xAxis,
        yAxis,
        zAxis: z.withScale as ZAxisWithScale | undefined,
        scatterSettings: settings,
        xAxisTicks: x.itemTicks as TickItem[],
        yAxisTicks: y.itemTicks as TickItem[],
        cells: undefined,
        layout: chart.layout,
        seriesFill: fill,
        seriesStroke: stroke,
        unthemedColors: chart.isThemed ? { fill: ownFill, stroke: ownStroke } : undefined,
      });
    },
    legend: (): LegendPayload[] => [
      {
        inactive: hide,
        dataKey,
        type: legendType ?? (typeof shape === 'string' ? shape : 'circle'),
        dot: typeof shape === 'string' && shape !== 'circle' ? { symbol: shape, fill, stroke } : undefined,
        color: fill,
        value: getTooltipNameProp(name, dataKey),
        payload: { fill, stroke, strokeWidth, dataKey, name, legendType } as never,
        fill: theme.paint(),
      },
    ],
    tooltip: (id): TooltipPayloadConfiguration => ({
      dataDefinedOnItem: points?.map((point) => point.tooltipPayload),
      getPosition: (index) => points?.[Number(index)]?.tooltipPosition,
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
  useView(item.id, () => zIndex, symbols);
  useView(item.id, () => DefaultZIndexes.activeDot, activeSymbol);

  const id: string = $derived(String(userId ?? item.id));
  const entries: ChartData = $derived(
    data?.length ? chart.withCells(id, data) : chart.withCells(id, chart.displayedData, chart.range.startIndex),
  );
  const points = $derived(item.geometry as readonly ScatterPointItem[] | undefined);

  const animation = new ItemsAnimation<ScatterPointItem, CartesianLayout>({
    items: () => (hide ? undefined : points),
    layout: () => chart.layout,
    isSameShape: (a, b) => a.cx === b.cx && a.cy === b.cy && a.size === b.size,
    isSameData: (a, b) => a.payload === b.payload && a.node.x === b.node.x && a.node.y === b.node.y,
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
    isTooMuch: () => (points?.length ?? 0) > 1000,
    skipEntrance: chart.isHydrating,
  });

  const events = $derived(splitEvents(others as SymbolsProps));
  const shared = $derived<SymbolsProps>(theme.look);

  const target = (point: ScatterPointItem, index: number) => ({
    id: String(userId ?? item.id),
    index,
    dataKey,
    coordinate: point.tooltipPosition,
  });
  const itemTooltip: ItemTooltip = {
    id: () => String(userId ?? item.id),
    enter: (point, index) => chart.tooltip.enterItem(target(point, index)),
    leave: () => chart.tooltip.leaveItem(),
    click: (point, index) => chart.tooltip.clickItem(target(point, index)),
  };
  const listeners = (point: ScatterPointItem, index: number) =>
    bindItemEvents(events.handlers, chart.tooltip.eventType === 'item' ? itemTooltip : undefined, point, index);

  const toSnippetProps = (point: ScatterPointItem, index: number, isActive: boolean): ScatterShapeProps =>
    ({ ...shared, ...point, index, isActive, isAnimating: animation.isAnimating }) as ScatterShapeProps;

  const activeIndex = $derived.by(() => {
    const { index, isActive, graphicalItemId, eventType } = chart.tooltip;
    if (!activeShape || !isActive || index == null) return -1;
    const isOther = eventType === 'item' && graphicalItemId != null && graphicalItemId !== String(userId ?? item.id);
    return isOther ? -1 : Number(index);
  });

  const linePoints = $derived.by((): NullableCoordinate[] => {
    const { shown } = animation;
    if (!line || shown.length === 0) return [];
    if (lineType === 'joint') return shown.map(({ cx, cy }) => ({ x: cx ?? null, y: cy ?? null }));
    const { xmin, xmax, a, b } = getLinearRegression(shown as [ScatterPointItem, ...ScatterPointItem[]]);
    return [xmin, xmax].map((at) => ({ x: at, y: a * at + b }));
  });

  const clipId = $derived(`${item.id}-clip`);
  const clip = $derived(getItemClip(chart, x, y));
  const paints = $derived(
    getPaints(
      item.id,
      (points ?? []).map(({ payload }) => payload),
      theme.paint,
      (entry) => getEntryColor(entry, (theme.forEntry(entry) ?? theme.look).fill, undefined),
    ),
  );
  setSeries({
    name: 'Scatter',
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
        : points?.map(({ x, y, width, height, payload }, index) => ({
            value: undefined,
            payload,
            viewBox: { x: x ?? 0, y: y ?? 0, width, height },
            parentViewBox: chart.plotArea,
            shape: { ...theme.look, ...theme.forEntry(payload), ...getEntryAttributes(payload) },
            index,
          })),
    clip: () => clip && { area: clip, path: `url(#${clipId})` },
    errorPoints: (direction) =>
      points?.map(({ cx, cy, node, payload }) => ({ x: cx, y: cy, value: node[direction], payload })),
  });
  const labelProps = $derived(toLabelListProps(label));
</script>

<g {...{ [MARKER]: item.id }}>
  {#if labelProps}<LabelList {...labelProps} />{/if}
  {@render children?.()}
</g>

{#snippet symbol(point: ScatterPointItem, index: number, option: ScatterShape, isActive: boolean)}
  {#if typeof option === 'function'}
    {@render option(toSnippetProps(point, index, isActive))}
  {:else}
    <Symbols
      {...shared}
      {...theme.forEntry(point.payload)}
      {...getEntryAttributes(point.payload)}
      {...paints?.of(point.payload, index)}
      {...isActive ? theme.active(option === shape ? true : option, point.payload) : undefined}
      cx={point.cx}
      cy={point.cy}
      size={point.size}
      {...typeof option === 'string' ? { type: option } : option}
    />
  {/if}
{/snippet}

{#snippet symbols()}
  {#if !hide && points}
    <g
      class={['recharts-layer recharts-scatter', className]}
      id={userId as string | undefined}
      clip-path={clip && `url(#${clipId})`}
    >
      {#if clip}<defs>
          <clipPath id={clipId}><rect x={clip.x} y={clip.y} width={clip.width} height={clip.height} /></clipPath>
        </defs>{/if}
      <PaintDefs {paints} />
      {#if line}
        <g class="recharts-layer recharts-scatter-line">
          {#if typeof line === 'function'}
            {@render line({ points: linePoints })}
          {:else}
            <Curve
              {...events.attributes}
              {...shared}
              fill="none"
              stroke={fill}
              type={lineJointType}
              {...typeof line === 'object' ? line : undefined}
              points={linePoints}
            />
          {/if}
        </g>
      {/if}
      {#each animation.shown as point, i (i)}
        {#if i !== activeIndex}
          <g class="recharts-layer recharts-scatter-symbol" {...listeners(point, i)}>
            {@render symbol(point, i, shape, false)}
          </g>
        {/if}
      {/each}
    </g>
  {/if}
{/snippet}

{#snippet activeSymbol()}
  {const point = $derived(activeIndex >= 0 && !hide ? animation.shown[activeIndex] : undefined)}
  {#if point}
    <g class="recharts-layer recharts-scatter-symbol recharts-active-shape" {...listeners(point, activeIndex)}>
      {@render symbol(point, activeIndex, typeof activeShape === 'boolean' ? shape : activeShape, true)}
    </g>
  {/if}
{/snippet}
