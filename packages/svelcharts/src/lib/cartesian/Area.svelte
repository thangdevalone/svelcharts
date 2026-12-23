<!-- Ported from Recharts 3.11.3 (MIT), commit c4491f1: src/cartesian/Area.tsx and AreaRevealShape.tsx -->
<svelte:options namespace="svg" />

<script lang="ts" module>
  import type { Fill } from '../fill/fills.js';
  import type { Snippet } from 'svelte';
  import type { LabelListProp } from '../component/LabelList.svelte';
  import type { AnimationProps } from '../animation/ItemsAnimation.svelte.js';
  import type { AnimationInterpolateFn } from '../core/animation/AnimatedItems.js';
  import type { AnimationMatchByProp } from '../core/animation/matchBy.js';
  import type { BaseValue } from '../core/cartesian/Area.js';
  import type { Formatter, TooltipType } from '../core/component/DefaultTooltipContent.js';
  import type { AxisId } from '../core/state/cartesianAxisSlice.js';
  import type { AreaPointItem } from '../core/state/selectors/areaSelectors.js';
  import type { StackId } from '../core/util/ChartUtils.js';
  import type { CartesianLayout, DataKey, LegendType } from '../core/util/types.js';
  import type { CurveProps, CurveType } from '../shape/Curve.svelte';
  import type { SvgProps } from '../types.js';
  import type { LineDot } from './Line.svelte';

  export type { AreaPointItem };
  /** What a `shape` snippet receives. Pass it on to `<Curve>` to keep the default look. */
  export type AreaShapeProps = CurveProps & {
    /** True while the points move. */
    isAnimating: boolean;
    /** From 0 to 1: how much of the area has appeared. The snippet decides how that looks. */
    revealed: number;
  };

  export interface AreaProps extends AnimationProps, Omit<SvgProps<SVGPathElement>, 'fill' | 'name' | 'values'> {
    /** Which value of a data entry to draw. A value of `[from, to]` fills the space in between. */
    dataKey?: DataKey<any>; // eslint-disable-line @typescript-eslint/no-explicit-any
    /** Data of this area alone. Defaults to the data of the chart. */
    data?: ReadonlyArray<unknown>;
    /** Interpolation between the points. */
    type?: CurveType;
    name?: string | number;
    unit?: string | number;
    stroke?: string;
    fill?: Fill;
    /** Areas with the same id are stacked. */
    stackId?: StackId;
    /** Where the filling ends. By default at zero, or at the end of the axis next to it. */
    baseValue?: BaseValue;
    dot?: LineDot;
    activeDot?: LineDot;
    /** Draws the filling. The line above it stays, unless `stroke` is `'none'`. */
    shape?: Snippet<[AreaShapeProps]>;
    /** Draws through missing values instead of leaving a gap. */
    connectNulls?: boolean;
    /** Hides the area. It stays in the legend, greyed out. */
    hide?: boolean;
    legendType?: LegendType;
    /** `'none'` keeps the area out of the tooltip. */
    tooltipType?: TooltipType;
    /** Formats the value in the tooltip. */
    formatter?: Formatter;
    xAxisId?: AxisId;
    yAxisId?: AxisId;
    /** Which old point becomes which new one when the data changes. */
    animationMatchBy?: AnimationMatchByProp<AreaPointItem>;
    animationInterpolateFn?: AnimationInterpolateFn<AreaPointItem, CartesianLayout>;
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
  import { matchAnimationItems, matchByIndex, type AnimationMatchBy } from '../core/animation/matchBy.js';
  import {
    computeArea,
    defaultAreaAnimateItems,
    interpolateScalarBaseLine,
    type BaseLineType,
  } from '../core/cartesian/Area.js';
  import type { LegendPayload } from '../core/component/DefaultLegendContent.js';
  import { getLegendPayloadDot, getNoDotsLegendType } from '../core/shape/DotSymbol.js';
  import { combineStackedData } from '../core/state/selectors/combiners/combineStackedData.js';
  import type { AreaSettings } from '../core/state/types/AreaSettings.js';
  import type { TooltipPayloadConfiguration } from '../core/state/tooltipSlice.js';
  import { getNormalizedStackId, getTooltipNameProp } from '../core/util/ChartUtils.js';
  import { getRadiusAndStrokeWidthFromDot } from '../core/util/getRadiusAndStrokeWidthFromDot.js';
  import { isWellBehavedNumber } from '../core/util/isWellBehavedNumber.js';
  import { isClipDot } from '../core/util/ReactUtils.js';
  import type { DotType, TickItem } from '../core/util/types.js';
  import { DefaultZIndexes } from '../core/zIndex/DefaultZIndexes.js';
  import { getSeriesLook } from '../theme/looks.js';
  import Curve from '../shape/Curve.svelte';
  import PaintDefs from '../fill/PaintDefs.svelte';
  import { getPaints, toFillColor } from '../fill/paints.js';
  import { getChart } from '../state/ChartState.svelte.js';
  import { getItemClip } from '../state/clip.js';
  import { MARKER } from '../state/documentOrder.js';
  import { splitEvents } from '../state/itemEvents.js';
  import { useItem, useView } from '../state/register.svelte.js';
  import ActiveDot from './ActiveDot.svelte';
  import Dots from './Dots.svelte';

  let {
    id: userId,
    dataKey: ownDataKey,
    data,
    type = 'linear',
    name,
    unit,
    stroke: ownStroke,
    strokeWidth: ownStrokeWidth,
    fill: ownFillProp,
    fillOpacity: ownFillOpacity,
    stackId: ownStackId,
    baseValue,
    dot = false,
    activeDot = true,
    shape,
    connectNulls = false,
    hide = false,
    legendType: ownLegendType,
    tooltipType,
    formatter,
    xAxisId = 0,
    yAxisId = 0,
    isAnimationActive = 'auto',
    animationBegin = 0,
    animationDuration = 1500,
    animationEasing = 'ease',
    animationMatchBy = matchByIndex,
    animationInterpolateFn = defaultAreaAnimateItems,
    onAnimationStart,
    onAnimationEnd,
    label = false,
    zIndex = DefaultZIndexes.area,
    class: className,
    children,
    ...others
  }: AreaProps = $props();

  const ownFill = $derived(toFillColor(ownFillProp));
  const chart = getChart('Area');
  const x = $derived(chart.axis('xAxis', xAxisId));
  const y = $derived(chart.axis('yAxis', yAxisId));
  const valueAxis = $derived(chart.layout === 'horizontal' ? y : x);
  // An area without its own dataKey shows what the value axis shows.
  const dataKey = $derived(ownDataKey ?? valueAxis.settings.dataKey);
  const stackId = $derived(getNormalizedStackId(ownStackId));
  const theme = $derived(
    getSeriesLook(
      chart,
      dataKey,
      { ...others, fill: ownFillProp, stroke: ownStroke, strokeWidth: ownStrokeWidth, fillOpacity: ownFillOpacity },
      { fill: '#3182bd', fillOpacity: 0.6, stroke: '#3182bd', strokeWidth: 1 },
    ),
  );
  const { fill, stroke, strokeWidth, fillOpacity } = $derived(theme.look);
  /** The dots of a theme are filled with the colour of the line. */
  const dotFill = $derived(ownFill ?? (!chart.isThemed ? fill : stroke && stroke !== 'none' ? stroke : fill));
  const corners = $derived({
    strokeLinecap: chart.theme?.shape?.lineCap,
    strokeLinejoin: chart.theme?.shape?.lineJoin,
  });
  const legendType = $derived(ownLegendType ?? getNoDotsLegendType(dot as DotType, chart.isThemed) ?? 'line');
  const color = $derived(stroke && stroke !== 'none' ? stroke : fill);

  const item = useItem<AreaSettings>('area', {
    settings: (id) => ({
      type: 'area',
      id: String(userId ?? id),
      data: data as AreaSettings['data'],
      dataKey,
      hide,
      xAxisId,
      yAxisId,
      zAxisId: 0,
      stackId,
      barSize: undefined,
      baseValue,
      connectNulls,
      isPanorama: false,
    }),
    legend: (): LegendPayload[] => [
      {
        inactive: hide,
        dataKey,
        type: legendType,
        dot: getLegendPayloadDot(dot as DotType, { fill: dotFill, stroke }, chart.isThemed),
        color,
        value: getTooltipNameProp(name, dataKey),
        fill: theme.paint(),
        payload: { fill, fillOpacity, strokeWidth, stroke, dataKey, name, legendType } as never,
      },
    ],
    tooltip: (id): TooltipPayloadConfiguration => ({
      dataDefinedOnItem: data,
      getPosition: () => undefined,
      settings: {
        stroke,
        strokeWidth: strokeWidth as number,
        fill,
        dataKey,
        nameKey: undefined,
        name: getTooltipNameProp(name, dataKey),
        hide,
        type: tooltipType,
        color,
        unit,
        formatter,
        graphicalItemId: String(userId ?? id),
        ignoreDataEntryColors: true,
      },
    }),
  });
  useView(item.id, () => zIndex, area);
  useView(item.id, () => DefaultZIndexes.scatter, dots);
  useView(item.id, () => DefaultZIndexes.activeDot, activeDots);

  const computed = $derived.by(() => {
    const [xAxis, yAxis] = [x.withScale, y.withScale];
    const bandSize = chart.bandSize(x, y);
    if (!xAxis || !yAxis || !x.itemTicks?.length || !y.itemTicks?.length || bandSize == null) return undefined;
    const settings = item.settings;
    const { stackGroups } = valueAxis;
    const group = stackId === undefined ? undefined : stackGroups?.[stackId];
    const result = computeArea({
      layout: chart.layout,
      areaSettings: settings,
      stackedData: combineStackedData(stackGroups, settings)?.map(([from, to]) => [from, to] as const) as never,
      stackDataKeys: group?.graphicalItems.map((other) => other.dataKey).filter((key) => key != null),
      chartBaseValue: chart.props.baseValue,
      xAxis,
      yAxis,
      xAxisTicks: x.itemTicks as TickItem[],
      yAxisTicks: y.itemTicks as TickItem[],
      bandSize,
      displayedData: data?.length ? data : chart.displayedData,
      dataStartIndex: chart.chartData.dataStartIndex,
    });
    return result.points.length > 0 ? result : undefined;
  });
  const points = $derived(computed?.points);
  const baseLine = $derived(computed?.baseLine as BaseLineType | undefined);

  // The base line moves along with the points. What was drawn last is where it starts from.
  let drawnBaseLine: BaseLineType | undefined;
  let startBaseLine: BaseLineType | undefined;
  let baseLineFrame = $state.raw<BaseLineType | undefined>(undefined);

  function moveBaseLine(progress: number, isEntrance: boolean, layout: CartesianLayout) {
    if (progress === 0) startBaseLine = drawnBaseLine;
    if (Array.isArray(baseLine)) {
      const from = Array.isArray(startBaseLine) ? startBaseLine : null;
      const matched = matchAnimationItems(from, baseLine, animationMatchBy as AnimationMatchBy<AreaPointItem>);
      baseLineFrame = animationInterpolateFn(matched, progress, layout);
    } else {
      baseLineFrame = isEntrance ? baseLine : interpolateScalarBaseLine(baseLine, startBaseLine, progress);
    }
    drawnBaseLine = baseLineFrame;
  }

  const animation = new ItemsAnimation<AreaPointItem, CartesianLayout>({
    items: () => (hide ? undefined : points),
    layout: () => chart.layout,
    isSameShape: (a, b) => a.x === b.x && a.y === b.y,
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
    interpolate: () => (items, progress, layout) => {
      moveBaseLine(progress, drawnBaseLine === undefined, layout);
      return animationInterpolateFn(items, progress, layout);
    },
    isTooMuch: () => (points?.length ?? 0) > (dot ? 1000 : 10_000),
    skipEntrance: chart.isHydrating,
  });
  $effect(() => {
    if (!animation.isAnimating) drawnBaseLine = hide ? undefined : baseLine;
  });
  const shownBaseLine = $derived(animation.isAnimating ? baseLineFrame : baseLine);
  const isRange = $derived(computed?.isRange === true && Array.isArray(shownBaseLine));

  /** The entrance: a window that opens from the first point to the last. */
  const reveal = $derived.by(() => {
    const { revealed, shown } = animation;
    if (revealed === 1 || shape) return undefined;
    const isVertical = chart.layout === 'vertical';
    const along = shown.map((point) => (isVertical ? point.y : point.x)).filter(isWellBehavedNumber);
    const [first = 0, last = 0] = [along[0], along.at(-1)];
    const size = revealed * Math.abs(last - first);
    const start = first < last ? first : first - size;
    return isVertical
      ? { x: 0, y: start, width: chart.width, height: size }
      : { x: start, y: 0, width: size, height: chart.height };
  });

  const clipId = $derived(`${item.id}-clip`);
  const clip = $derived(getItemClip(chart, x, y));
  const dotsClip = $derived.by(() => {
    if (!clip) return undefined;
    const { x: left, y: top, width, height } = chart.plotArea;
    const { r, strokeWidth: dotStroke } = getRadiusAndStrokeWidthFromDot(dot as DotType);
    const margin = (r * 2 + dotStroke) / 2;
    return { x: left - margin, y: top - margin, width: width + 2 * margin, height: height + 2 * margin };
  });
  const areaClipUrl = $derived(clip && `url(#${clipId})`);
  const dotsClipUrl = $derived(clip && (isClipDot(dot as DotType) ? areaClipUrl : `url(#${clipId}-dots)`));

  const events = $derived(splitEvents(others));

  const active = $derived.by(() => {
    const { activeDataPoints, index } = chart.tooltip;
    if (!activeDot || hide || !points || activeDataPoints.length === 0) return [];
    const find = (list: readonly AreaPointItem[]) => {
      const candidate = list[Number(index)];
      const point =
        candidate && activeDataPoints.includes(candidate.payload)
          ? candidate
          : list.find(({ payload }) => activeDataPoints.includes(payload));
      return point && point.x != null && point.y != null ? [{ ...point, index: Number(index) }] : [];
    };
    return [...find(points), ...(computed?.isRange ? find(baseLine as readonly AreaPointItem[]) : [])];
  });
  const paints = $derived(getPaints(item.id, [undefined], theme.paint, () => fill));
  const paint = $derived(paints?.of(undefined, 0)?.fill ?? fill);
  setSeries({
    name: 'Area',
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
        : points?.map((point, index) => ({
            value: point.value,
            payload: point.payload,
            viewBox: { x: point.x ?? 0, y: point.y ?? 0, width: 0, height: 0 },
            shape: { stroke: color },
            index,
          })),
    clip: () => clip && { area: clip, path: areaClipUrl! },
  });
  const labelProps = $derived(toLabelListProps(label));
</script>

<g {...{ [MARKER]: item.id }}>
  {#if labelProps}<LabelList {...labelProps} />{/if}
  {@render children?.()}
</g>

{#snippet outline(line: readonly { x: number | null; y: number | null }[])}
  <Curve
    {...theme.look}
    {...corners}
    {...events.attributes}
    class="recharts-area-curve"
    points={line}
    {type}
    layout={chart.layout}
    {connectNulls}
    {stroke}
    {strokeWidth}
    {fillOpacity}
    fill="none"
  />
{/snippet}

{#snippet curves()}
  {#if shape}
    {@render shape({
      ...theme.look,
      ...events.attributes,
      type,
      layout: chart.layout,
      connectNulls,
      fill: paint,
      fillOpacity,
      strokeWidth,
      stroke: 'none',
      class: 'recharts-area-area',
      points: animation.shown,
      baseLine: shownBaseLine,
      isAnimating: animation.isAnimating,
      revealed: animation.revealed,
    })}
  {:else}
    <Curve
      {...theme.look}
      {...others}
      id={userId}
      class="recharts-area-area"
      points={animation.shown}
      baseLine={shownBaseLine}
      {type}
      layout={chart.layout}
      {connectNulls}
      fill={paint}
      {fillOpacity}
      {strokeWidth}
      stroke="none"
    />
  {/if}
  {#if stroke !== 'none'}
    {@render outline(animation.shown)}
    {#if isRange}{@render outline(shownBaseLine as readonly AreaPointItem[])}{/if}
  {/if}
{/snippet}

{#snippet area()}
  {#if !hide && points}
    <g class={['recharts-layer recharts-area', className]}>
      <PaintDefs {paints} />
      {#if clip}
        <defs>
          <clipPath id={clipId}><rect x={clip.x} y={clip.y} width={clip.width} height={clip.height} /></clipPath>
          <clipPath id="{clipId}-dots"><rect {...dotsClip} /></clipPath>
        </defs>
      {/if}
      {#if animation.shown.length > 1}
        <g class="recharts-layer" clip-path={areaClipUrl}>
          {#if reveal}<defs><clipPath id="{clipId}-reveal"><rect {...reveal} /></clipPath></defs>{/if}
          <g clip-path={reveal && `url(#${clipId}-reveal)`}>{@render curves()}</g>
        </g>
      {/if}
    </g>
  {/if}
{/snippet}

{#snippet dots()}
  {#if !hide && points && (dot || points.length === 1)}
    <Dots
      points={animation.shown}
      {dot}
      {dataKey}
      class="recharts-area-dots"
      dotClass="recharts-area-dot"
      base={{ ...theme.look, ...events.attributes, stroke, strokeWidth, fill: dotFill, fillOpacity }}
      forEntry={theme.forEntry}
      clipPath={dotsClipUrl}
    />
  {/if}
{/snippet}

{#snippet activeDots()}
  {#each active as point, i (i)}
    <ActiveDot {point} dot={activeDot} {dataKey} {color} look={theme.active} clipPath={dotsClipUrl} />
  {/each}
{/snippet}
