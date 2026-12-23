<!-- Ported from Recharts 3.11.3 (MIT), commit c4491f1: src/polar/Radar.tsx -->
<svelte:options namespace="svg" />

<script lang="ts" module>
  import type { Fill } from '../fill/fills.js';
  import type { Snippet } from 'svelte';
  import type { AnimationProps } from '../animation/ItemsAnimation.svelte.js';
  import type { LineDot } from '../cartesian/Line.svelte';
  import type { LabelListProp } from '../component/LabelList.svelte';
  import type { AnimationInterpolateFn } from '../core/animation/AnimatedItems.js';
  import type { AnimationMatchByProp } from '../core/animation/matchBy.js';
  import type { TooltipType } from '../core/component/DefaultTooltipContent.js';
  import type { RadarPoint } from '../core/polar/Radar.js';
  import type { AxisId } from '../core/state/cartesianAxisSlice.js';
  import type { DataKey, LegendType, PolarLayout } from '../core/util/types.js';
  import type { SvgProps } from '../types.js';

  export type { RadarPoint };
  /** What a `shape` snippet receives: the points, and the attributes of the radar. */
  export interface RadarShapeProps {
    points: readonly RadarPoint[];
    /** The inner edge, when the values are pairs. */
    baseLinePoints: readonly RadarPoint[] | undefined;
    /** A colour, or the url of the gradient or pattern. */
    fill?: string;
    stroke?: string;
    fillOpacity?: number | string;
    strokeWidth?: number | string;
    /** True while the points move. */
    isAnimating: boolean;
  }

  export interface RadarProps
    extends AnimationProps, Omit<SvgProps<SVGPathElement>, 'fill' | 'name' | 'values' | 'points'> {
    /** Which value of a data entry gives the distance from the center. By default the one of the value axis. */
    dataKey?: DataKey<any>; // eslint-disable-line @typescript-eslint/no-explicit-any
    name?: string;
    fill?: Fill;
    stroke?: string;
    /** Draws through missing values instead of leaving a gap. */
    connectNulls?: boolean;
    /** Marks every point. An object sets attributes, a name picks a symbol, a snippet draws them. */
    dot?: LineDot;
    /** The dot at the active category. */
    activeDot?: LineDot;
    /** Draws the radar instead of the polygon. */
    shape?: Snippet<[RadarShapeProps]>;
    /** Hides the radar. It stays in the legend, greyed out. */
    hide?: boolean;
    legendType?: LegendType;
    /** `'none'` keeps the radar out of the tooltip. */
    tooltipType?: TooltipType;
    angleAxisId?: AxisId;
    radiusAxisId?: AxisId;
    /** Which old point becomes which new one when the data changes. */
    animationMatchBy?: AnimationMatchByProp<RadarPoint>;
    animationInterpolateFn?: AnimationInterpolateFn<RadarPoint, PolarLayout>;
    /** `true` writes the value at each point. More options: `<LabelList>`. */
    label?: LabelListProp;
    zIndex?: number;
    children?: Snippet;
  }
</script>

<script lang="ts">
  import { ItemsAnimation, type ItemsAnimationOptions } from '../animation/ItemsAnimation.svelte.js';
  import ActiveDot from '../cartesian/ActiveDot.svelte';
  import Dots from '../cartesian/Dots.svelte';
  import { setSeries } from '../component/labelContext.js';
  import LabelList, { toLabelListProps } from '../component/LabelList.svelte';
  import { matchByIndex } from '../core/animation/matchBy.js';
  import type { LegendPayload } from '../core/component/DefaultLegendContent.js';
  import { computeRadarPoints, defaultRadarAnimateItems, type RadarComposedData } from '../core/polar/Radar.js';
  import { getDotSymbol, getLegendPayloadDot } from '../core/shape/DotSymbol.js';
  import type { BasePolarGraphicalItemSettings } from '../core/state/graphicalItemsSlice.js';
  import type { TooltipPayloadConfiguration } from '../core/state/tooltipSlice.js';
  import { getTooltipNameProp } from '../core/util/ChartUtils.js';
  import type { DotType } from '../core/util/types.js';
  import { DefaultZIndexes } from '../core/zIndex/DefaultZIndexes.js';
  import { getSeriesLook } from '../theme/looks.js';
  import Polygon from '../shape/Polygon.svelte';
  import PaintDefs from '../fill/PaintDefs.svelte';
  import { getPaints, toFillColor } from '../fill/paints.js';
  import { MARKER } from '../state/documentOrder.js';
  import { getPolarChart } from '../state/PolarChartState.svelte.js';
  import { useItem, useView } from '../state/register.svelte.js';

  let {
    id: userId,
    dataKey: ownDataKey,
    name,
    fill: ownFillProp,
    stroke: ownStroke,
    strokeWidth: ownStrokeWidth,
    connectNulls,
    dot = false,
    activeDot = true,
    shape,
    hide = false,
    legendType,
    tooltipType,
    angleAxisId = 0,
    radiusAxisId = 0,
    isAnimationActive = 'auto',
    animationBegin = 0,
    animationDuration = 1500,
    animationEasing = 'ease',
    animationMatchBy = matchByIndex,
    animationInterpolateFn = defaultRadarAnimateItems,
    onAnimationStart,
    onAnimationEnd,
    label = false,
    zIndex = DefaultZIndexes.area,
    class: className,
    children,
    ...others
  }: RadarProps = $props();

  const ownFill = $derived(toFillColor(ownFillProp));
  const chart = getPolarChart('Radar');
  const angle = $derived(chart.polarAxis('angleAxis', angleAxisId));
  const radius = $derived(chart.polarAxis('radiusAxis', radiusAxisId));
  const dataKey = $derived(ownDataKey ?? (chart.polarLayout === 'centric' ? radius : angle).settings.dataKey);
  const theme = $derived(
    getSeriesLook(chart, dataKey, { ...others, fill: ownFillProp, stroke: ownStroke, strokeWidth: ownStrokeWidth }, {}),
  );
  const { fill, stroke, strokeWidth } = $derived(theme.look);
  const dotFill = $derived(ownFill ?? (!chart.isThemed ? fill : stroke && stroke !== 'none' ? stroke : fill));
  const color = $derived(stroke && stroke !== 'none' ? stroke : fill);

  const item = useItem<BasePolarGraphicalItemSettings>('radar', {
    settings: (id) => ({
      type: 'radar',
      id: String(userId ?? id),
      data: undefined,
      dataKey,
      hide,
      angleAxisId,
      radiusAxisId,
    }),
    geometry(settings): RadarComposedData | undefined {
      const { cx, cy } = chart.polarViewBox;
      const bandSize = chart.polarBandSize(radius, angle, 'ticks');
      const { rangeWithReverse: range } = angle;
      if (!radius.scale || !angle.scale || !range || !chart.props.data || bandSize == null) return undefined;
      if (settings.dataKey == null) return undefined;
      return computeRadarPoints({
        radiusAxis: { scale: radius.scale },
        angleAxis: {
          scale: angle.scale,
          type: angle.settings.type,
          dataKey: angle.settings.dataKey,
          cx,
          cy,
          range,
        },
        displayedData: chart.displayedData as unknown[],
        dataKey: settings.dataKey,
        bandSize,
      });
    },
    legend: (): LegendPayload[] => [
      {
        inactive: hide,
        dataKey,
        type: legendType ?? getDotSymbol(dot as DotType) ?? 'rect',
        dot: getLegendPayloadDot(dot as DotType, { fill: dotFill, stroke }, false),
        color,
        value: getTooltipNameProp(name, dataKey),
        fill: theme.paint(),
        payload: { ...others, fill, stroke, strokeWidth, dataKey, name, legendType } as never,
      },
    ],
    tooltip: (id): TooltipPayloadConfiguration => ({
      dataDefinedOnItem: undefined,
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
        unit: '',
        graphicalItemId: String(userId ?? id),
        ignoreDataEntryColors: true,
      },
    }),
  });
  useView(item.id, () => zIndex, polygon);
  useView(item.id, () => DefaultZIndexes.scatter, dots);
  useView(item.id, () => DefaultZIndexes.activeDot, activeDotView);

  const geometry = $derived(item.geometry as RadarComposedData | undefined);
  const points = $derived(geometry?.points);

  const animationOptions = (
    items: () => readonly RadarPoint[] | undefined,
    callbacks: () => Pick<AnimationProps, 'onAnimationStart' | 'onAnimationEnd'>,
  ): ItemsAnimationOptions<RadarPoint, PolarLayout> => ({
    items: () => (hide ? undefined : items()),
    layout: () => chart.polarLayout,
    isSameShape: (a, b) => Object.is(a.x, b.x) && Object.is(a.y, b.y),
    isSameData: (a, b) => a.payload === b.payload,
    plotArea: () => chart.offset,
    props: () => ({ isAnimationActive, animationBegin, animationDuration, animationEasing, ...callbacks() }),
    matchBy: () => animationMatchBy,
    interpolate: () => animationInterpolateFn,
    isTooMuch: () => (points?.length ?? 0) > 1000,
    skipEntrance: chart.isHydrating,
  });
  const animation = new ItemsAnimation(
    animationOptions(
      () => points,
      () => ({ onAnimationStart, onAnimationEnd }),
    ),
  );
  /** The inner edge of a radar whose values are pairs. */
  const baseLine = new ItemsAnimation(
    animationOptions(
      () => (geometry?.isRange ? geometry.baseLinePoints : undefined),
      () => ({}),
    ),
  );
  const baseLinePoints = $derived(geometry?.isRange ? baseLine.shown : undefined);

  const active = $derived.by(() => {
    const { activeDataPoints, index } = chart.tooltip;
    if (!activeDot || hide || !points || activeDataPoints.length === 0) return undefined;
    const point = points.find(({ payload }) => activeDataPoints.includes(payload));
    return point && { ...point, index: Number(index) };
  });
  const paints = $derived(getPaints(item.id, [undefined], theme.paint, () => fill));
  const paint = $derived(paints?.of(undefined, 0)?.fill ?? fill);
  setSeries({
    name: 'Radar',
    get theme() {
      return theme.label;
    },
    get id() {
      return String(userId ?? item.id);
    },
    labels: () =>
      hide || animation.isAnimating
        ? undefined
        : points?.map(({ x, y, value, payload }, index) => ({
            value: value ?? '',
            payload,
            viewBox: { x, y, width: 0, height: 0 },
            shape: { stroke: color },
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

{#snippet polygon()}
  {#if !hide && points}
    <g class={['recharts-layer recharts-radar', className]} id={userId as string | undefined}>
      <PaintDefs {paints} />
      <g class="recharts-layer recharts-radar-polygon">
        {#if shape}
          {@render shape({
            ...theme.look,
            ...(others as object),
            fill: paint,
            stroke,
            strokeWidth: strokeWidth as number,
            points: animation.shown,
            baseLinePoints,
            isAnimating: animation.isAnimating,
          })}
        {:else}
          <Polygon
            strokeLinejoin={chart.theme?.shape?.lineJoin}
            {...theme.look}
            {...others}
            fill={paint}
            {stroke}
            {strokeWidth}
            points={animation.shown}
            {baseLinePoints}
            {connectNulls}
          />
        {/if}
      </g>
    </g>
  {/if}
{/snippet}

{#snippet dots()}
  {#if !hide && points && (dot || points.length === 1)}
    <Dots
      points={animation.shown}
      {dot}
      {dataKey}
      class="recharts-radar-dots"
      dotClass="recharts-radar-dot"
      base={{ ...theme.look, ...others, stroke, strokeWidth, fill: dotFill }}
      forEntry={theme.forEntry}
    />
  {/if}
{/snippet}

{#snippet activeDotView()}
  {#if active}
    <ActiveDot point={active} dot={activeDot} {dataKey} {color} look={theme.active} />
  {/if}
{/snippet}
