<!-- Ported from Recharts 3.11.3 (MIT), commit c4491f1: src/cartesian/Line.tsx -->
<svelte:options namespace="svg" />

<script lang="ts" module>
  import type { Snippet } from 'svelte';
  import type { LabelListProp } from '../component/LabelList.svelte';
  import type { AnimationProps } from '../animation/ItemsAnimation.svelte.js';
  import type { AnimationInterpolateFn } from '../core/animation/AnimatedItems.js';
  import type { AnimationMatchByProp } from '../core/animation/matchBy.js';
  import type { LinePointItem } from '../core/cartesian/Line.js';
  import type { Formatter, TooltipType } from '../core/component/DefaultTooltipContent.js';
  import type { AxisId } from '../core/state/cartesianAxisSlice.js';
  import type { CartesianLayout, DataKey, LegendType, SymbolType } from '../core/util/types.js';
  import type { CurveProps, CurveType } from '../shape/Curve.svelte';
  import type { SvgProps } from '../types.js';

  export interface LineDotProps {
    cx: number;
    cy: number;
    r: number | string;
    index: number;
    value: unknown;
    payload: unknown;
    dataKey: DataKey<any> | undefined; // eslint-disable-line @typescript-eslint/no-explicit-any
    fill?: string;
    stroke?: string;
    strokeWidth?: number | string;
  }
  /** False hides the dots, a name picks a symbol, an object sets attributes, a snippet draws them. */
  export type LineDot =
    | boolean
    | SymbolType
    | (SvgProps<SVGElement> & { r?: number | string; symbol?: SymbolType; clipDot?: boolean })
    | Snippet<[LineDotProps]>;

  /** What a `shape` snippet receives. Pass it on to `<Curve>` to keep the default look. */
  export type LineShapeProps = CurveProps & {
    /** True while the points move. */
    isAnimating: boolean;
    /** From 0 to 1: how much of the line has appeared. The snippet decides how that looks. */
    revealed: number;
  };

  export interface LineProps extends AnimationProps, Omit<SvgProps<SVGPathElement>, 'name' | 'values'> {
    /** Which value of a data entry to draw: a name, a path such as `'a.b'`, or a function. */
    dataKey?: DataKey<any>; // eslint-disable-line @typescript-eslint/no-explicit-any
    /** Data of this line alone. Defaults to the data of the chart. */
    data?: ReadonlyArray<unknown>;
    /** Interpolation between the points. */
    type?: CurveType;
    name?: string | number;
    unit?: string | number;
    stroke?: string;
    fill?: string;
    dot?: LineDot;
    activeDot?: LineDot;
    /** Draws the line, without the dots. */
    shape?: Snippet<[LineShapeProps]>;
    /** Draws through missing values instead of leaving a gap. */
    connectNulls?: boolean;
    /** Hides the line. It stays in the legend, greyed out. */
    hide?: boolean;
    legendType?: LegendType;
    /** `'none'` keeps the line out of the tooltip. */
    tooltipType?: TooltipType;
    /** Formats the value in the tooltip. */
    formatter?: Formatter;
    xAxisId?: AxisId;
    yAxisId?: AxisId;
    /** Which old point becomes which new one when the data changes. */
    animationMatchBy?: AnimationMatchByProp<LinePointItem>;
    animationInterpolateFn?: AnimationInterpolateFn<LinePointItem, CartesianLayout>;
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
  import { matchByIndex } from '../core/animation/matchBy.js';
  import { computeLinePoints, defaultLineAnimateItems } from '../core/cartesian/Line.js';
  import { computeAnimatedStrokeDasharray } from '../core/cartesian/LineDrawShape.js';
  import type { LegendPayload } from '../core/component/DefaultLegendContent.js';
  import { getLegendPayloadDot, getNoDotsLegendType } from '../core/shape/DotSymbol.js';
  import type { GraphicalItemSettings } from '../core/state/graphicalItemsSlice.js';
  import type { TooltipPayloadConfiguration } from '../core/state/tooltipSlice.js';
  import type { DotType, TickItem } from '../core/util/types.js';
  import { getTooltipNameProp } from '../core/util/ChartUtils.js';
  import { getRadiusAndStrokeWidthFromDot } from '../core/util/getRadiusAndStrokeWidthFromDot.js';
  import { isClipDot } from '../core/util/ReactUtils.js';
  import { DefaultZIndexes } from '../core/zIndex/DefaultZIndexes.js';
  import { getSeriesLook } from '../theme/looks.js';
  import Curve from '../shape/Curve.svelte';
  import { getItemClip } from '../state/clip.js';
  import { MARKER } from '../state/documentOrder.js';
  import { getChart } from '../state/ChartState.svelte.js';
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
    strokeDasharray: ownStrokeDasharray,
    fill: ownFill,
    dot = true,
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
    animationInterpolateFn = defaultLineAnimateItems,
    onAnimationStart,
    onAnimationEnd,
    label = false,
    zIndex = DefaultZIndexes.line,
    class: className,
    children,
    ...others
  }: LineProps = $props();

  const chart = getChart('Line');
  const x = $derived(chart.axis('xAxis', xAxisId));
  const y = $derived(chart.axis('yAxis', yAxisId));
  // A line without its own dataKey shows what the value axis shows.
  const dataKey = $derived(ownDataKey ?? (chart.layout === 'horizontal' ? y : x).settings.dataKey);

  const theme = $derived(
    getSeriesLook(
      chart,
      dataKey,
      { ...others, fill: ownFill, stroke: ownStroke, strokeWidth: ownStrokeWidth, strokeDasharray: ownStrokeDasharray },
      { fill: '#fff', stroke: '#3182bd', strokeWidth: 1 },
    ),
  );
  const { fill, stroke, strokeWidth, strokeDasharray } = $derived(theme.look);
  /** The dots of a theme are filled with the colour of the line. */
  const dotFill = $derived(ownFill ?? (!chart.isThemed ? fill : stroke && stroke !== 'none' ? stroke : fill));
  const caps = $derived({ strokeLinecap: chart.theme?.shape?.lineCap, strokeLinejoin: chart.theme?.shape?.lineJoin });
  const legendType = $derived(ownLegendType ?? getNoDotsLegendType(dot as DotType, chart.isThemed) ?? 'line');

  const item = useItem<GraphicalItemSettings>('line', {
    settings: (id) =>
      ({ type: 'line', id: String(userId ?? id), data, dataKey, hide, xAxisId, yAxisId, zAxisId: 0 }) as never,
    legend: (): LegendPayload[] => [
      {
        inactive: hide,
        dataKey,
        type: legendType,
        dot: getLegendPayloadDot(dot as DotType, { fill: dotFill, stroke }, chart.isThemed),
        color: stroke,
        value: getTooltipNameProp(name, dataKey),
        payload: { strokeDasharray, strokeWidth, stroke, dataKey, name, legendType },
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
        color: stroke,
        unit,
        formatter,
        graphicalItemId: String(userId ?? id),
        ignoreDataEntryColors: true,
      },
    }),
  });
  useView(item.id, () => zIndex, line);
  useView(item.id, () => DefaultZIndexes.scatter, dots);
  useView(item.id, () => DefaultZIndexes.activeDot, activeDotView);

  const points = $derived.by(() => {
    const [xAxis, yAxis] = [x.withScale, y.withScale];
    const bandSize = chart.bandSize(x, y);
    if (!xAxis || !yAxis || !x.itemTicks?.length || !y.itemTicks?.length || bandSize == null) return undefined;
    return computeLinePoints({
      layout: chart.layout,
      xAxis,
      yAxis,
      xAxisTicks: x.itemTicks as TickItem[],
      yAxisTicks: y.itemTicks as TickItem[],
      dataKey,
      bandSize,
      displayedData: data?.length ? data : chart.displayedData,
    });
  });

  const animation = new ItemsAnimation<LinePointItem, CartesianLayout>({
    items: () => (hide ? undefined : points),
    layout: () => chart.layout,
    isSameShape: (a, b) => a.x === b.x && a.y === b.y,
    isSameData: (a, b) => a.payload === b.payload && a.value === b.value,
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
    isTooMuch: () => (points?.length ?? 0) > (dot ? 1000 : 10_000),
    skipEntrance: chart.isHydrating,
  });

  let path = $state<SVGPathElement | null>(null);
  /** The line is drawn in as if with a pen. */
  const dashAttributes = $derived.by(() => {
    const { revealed } = animation;
    if (revealed === 1) return { strokeDasharray };
    // pathLength makes the browser scale the dashes, so the length of the path does not have to be measured.
    if (!strokeDasharray) return { pathLength: 1, strokeDasharray: `${revealed} 1` };
    const length = path?.getTotalLength() ?? 0;
    return { strokeDasharray: computeAnimatedStrokeDasharray(String(strokeDasharray), length, revealed * length) };
  });

  const clipId = $derived(`${item.id}-clip`);
  const clips = $derived.by(() => {
    const line = getItemClip(chart, x, y);
    if (!line) return undefined;
    const { x: left, y: top, width, height } = chart.plotArea;
    const { r, strokeWidth: dotStroke } = getRadiusAndStrokeWidthFromDot(dot as DotType);
    const margin = (r * 2 + dotStroke) / 2;
    return {
      line,
      dots: { x: left - margin, y: top - margin, width: width + 2 * margin, height: height + 2 * margin },
    };
  });
  const lineClip = $derived(clips && `url(#${clipId})`);
  const dotsClip = $derived(clips && (isClipDot(dot as DotType) ? lineClip : `url(#${clipId}-dots)`));

  const active = $derived.by(() => {
    const { activeDataPoints, index } = chart.tooltip;
    if (!activeDot || hide || !points || activeDataPoints.length === 0) return undefined;
    // Usually the point with the active index is the one. A line with data of its own has to be searched.
    const candidate = points[Number(index)];
    const point =
      candidate && activeDataPoints.includes(candidate.payload)
        ? candidate
        : points.find(({ payload }) => activeDataPoints.includes(payload));
    return point && point.x != null && point.y != null ? { ...point, index: Number(index) } : undefined;
  });
  setSeries({
    name: 'Line',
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
            shape: { stroke: stroke },
            index,
          })),
    clip: () => clips && { area: clips.line, path: lineClip! },
    errorPoints: () => points,
  });
  const labelProps = $derived(toLabelListProps(label));
</script>

<g {...{ [MARKER]: item.id }}>
  {#if labelProps}<LabelList {...labelProps} />{/if}
  {@render children?.()}
</g>

{#snippet line()}
  {#if !hide && points}
    <g class={['recharts-layer recharts-line', className]}>
      {#if clips}
        <defs>
          <clipPath id={clipId}>
            <rect x={clips.line.x} y={clips.line.y} width={clips.line.width} height={clips.line.height} />
          </clipPath>
          <clipPath id="{clipId}-dots"><rect {...clips.dots} /></clipPath>
        </defs>
      {/if}
      {#if animation.shown.length > 1 && shape}
        {@render shape({
          ...theme.look,
          ...caps,
          ...others,
          type,
          layout: chart.layout,
          connectNulls,
          stroke,
          strokeWidth,
          strokeDasharray,
          fill: 'none',
          clipPath: lineClip,
          class: 'recharts-line-curve',
          points: animation.shown,
          isAnimating: animation.isAnimating,
          revealed: animation.revealed,
        })}
      {:else if animation.shown.length > 1}
        <Curve
          {...theme.look}
          {...caps}
          {...others}
          bind:ref={path}
          id={userId}
          class="recharts-line-curve"
          points={animation.shown}
          {type}
          layout={chart.layout}
          {connectNulls}
          {stroke}
          {strokeWidth}
          {...dashAttributes}
          fill="none"
          clipPath={lineClip}
        />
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
      class="recharts-line-dots"
      dotClass="recharts-line-dot"
      base={{ ...theme.look, ...others, stroke, strokeWidth, strokeDasharray, fill: dotFill }}
      forEntry={theme.forEntry}
      clipPath={dotsClip}
    />
  {/if}
{/snippet}

{#snippet activeDotView()}
  {#if active}
    <ActiveDot point={active} dot={activeDot} {dataKey} color={stroke} look={theme.active} clipPath={dotsClip} />
  {/if}
{/snippet}
