<!-- Ported from Recharts 3.11.3 (MIT), commit c4491f1: src/cartesian/Funnel.tsx -->
<svelte:options namespace="svg" />

<script lang="ts" module>
  import type { Fill } from '../fill/fills.js';
  import type { Snippet } from 'svelte';
  import type { AnimationProps } from '../animation/ItemsAnimation.svelte.js';
  import type { LabelListProp } from '../component/LabelList.svelte';
  import type { AnimationInterpolateFn } from '../core/animation/AnimatedItems.js';
  import type { AnimationMatchByProp } from '../core/animation/matchBy.js';
  import type { FunnelTrapezoidItem } from '../core/cartesian/Funnel.js';
  import type { Formatter, TooltipType } from '../core/component/DefaultTooltipContent.js';
  import type { CartesianLayout, DataKey, LegendType } from '../core/util/types.js';
  import type { TrapezoidProps } from '../shape/Trapezoid.svelte';
  import type { ItemEventProps } from '../state/itemEvents.js';
  import type { SvgProps } from '../types.js';

  export type { FunnelTrapezoidItem };
  /** What a `shape` snippet receives: place and look of the step, and the data entry as `payload`. */
  export type FunnelShapeProps = Omit<FunnelTrapezoidItem, 'className' | 'ref' | 'children' | `on${string}`> & {
    index: number;
    isActive: boolean;
    /** True while the steps move. */
    isAnimating: boolean;
  };
  /** An object sets attributes, a snippet draws the step. */
  export type FunnelShape = TrapezoidProps | Snippet<[FunnelShapeProps]>;

  export interface FunnelProps
    extends
      AnimationProps,
      ItemEventProps<FunnelTrapezoidItem>,
      Omit<SvgProps<SVGPathElement>, 'fill' | 'name' | 'values' | 'width' | keyof ItemEventProps<unknown>> {
    /** Which value of a data entry gives the width of its step. */
    dataKey: DataKey<any>; // eslint-disable-line @typescript-eslint/no-explicit-any
    nameKey?: DataKey<any>; // eslint-disable-line @typescript-eslint/no-explicit-any
    /** By default the data of the chart. */
    data?: ReadonlyArray<unknown>;
    name?: string;
    /** Colour of the steps whose data entry has no `fill`. */
    fill?: Fill;
    stroke?: string;
    /** Width of the largest step, in pixels or as a percentage of the plot area. */
    width?: number | string;
    /** Whether the last step ends in a point or goes straight down. */
    lastShapeType?: 'triangle' | 'rectangle';
    /** Starts with the narrow end. */
    reversed?: boolean;
    shape?: FunnelShape;
    /** How the step under the pointer looks. */
    activeShape?: boolean | FunnelShape;
    hide?: boolean;
    legendType?: LegendType;
    /** `'none'` keeps the funnel out of the tooltip. */
    tooltipType?: TooltipType;
    /** Formats the value in the tooltip. */
    formatter?: Formatter;
    /** Which old step becomes which new one when the data changes. */
    animationMatchBy?: AnimationMatchByProp<FunnelTrapezoidItem>;
    animationInterpolateFn?: AnimationInterpolateFn<FunnelTrapezoidItem, CartesianLayout>;
    /** `true` writes the name on each step. More options: `<LabelList>`. */
    label?: LabelListProp;
    zIndex?: number;
    children?: Snippet;
  }
</script>

<script lang="ts">
  import { ItemsAnimation } from '../animation/ItemsAnimation.svelte.js';
  import { setSeries } from '../component/labelContext.js';
  import LabelList, { toLabelListProps } from '../component/LabelList.svelte';
  import { matchAppend } from '../core/animation/matchBy.js';
  import { computeFunnelTrapezoids, defaultFunnelAnimateItems } from '../core/cartesian/Funnel.js';
  import type { LegendPayload } from '../core/component/DefaultLegendContent.js';
  import { readEntryFill } from '../core/fill/fillDefinitions.js';
  import type { GraphicalItemSettings } from '../core/state/graphicalItemsSlice.js';
  import type { ChartData } from '../core/state/chartDataSlice.js';
  import type { TooltipPayloadConfiguration } from '../core/state/tooltipSlice.js';
  import { getTooltipNameProp, getValueByDataKey } from '../core/util/ChartUtils.js';
  import { DefaultZIndexes } from '../core/zIndex/DefaultZIndexes.js';
  import { getIndexedLooks } from '../theme/looks.js';
  import Trapezoid from '../shape/Trapezoid.svelte';
  import PaintDefs from '../fill/PaintDefs.svelte';
  import { getEntryFill, getPaints, toFillColor, toFillObject } from '../fill/paints.js';
  import { getChart } from '../state/ChartState.svelte.js';
  import { MARKER } from '../state/documentOrder.js';
  import { bindItemEvents, splitEvents, type ItemTooltip } from '../state/itemEvents.js';
  import { useItem, useView } from '../state/register.svelte.js';
  import { getEntryAttributes } from './entryAttributes.js';

  let {
    id: userId,
    dataKey,
    nameKey = 'name',
    data,
    name,
    fill: ownFillProp,
    stroke: ownStroke,
    strokeWidth,
    width,
    lastShapeType = 'triangle',
    reversed = false,
    shape,
    activeShape = false,
    hide = false,
    legendType = 'rect',
    tooltipType,
    formatter,
    isAnimationActive = 'auto',
    animationBegin = 400,
    animationDuration = 1500,
    animationEasing = 'ease',
    animationMatchBy = matchAppend,
    animationInterpolateFn = defaultFunnelAnimateItems,
    onAnimationStart,
    onAnimationEnd,
    label = false,
    zIndex = DefaultZIndexes.area,
    class: className,
    style,
    children,
    ...others
  }: FunnelProps = $props();

  const ownFill = $derived(toFillColor(ownFillProp));
  const chart = getChart('Funnel');
  /** With a theme, every step gets the next of its colours. */
  const looks = $derived(
    getIndexedLooks(chart.theme, { ...others, fill: ownFillProp, stroke: ownStroke, strokeWidth }),
  );
  const paintOf = (entry: unknown, index: number) =>
    looks ? looks(index, entry).paint : getEntryFill(entry, toFillObject(ownFillProp));
  const fill = $derived(ownFill ?? (looks ? undefined : '#808080'));
  const stroke = $derived(ownStroke ?? (looks ? undefined : '#fff'));
  const colorOf = (entry: unknown, index: number) => {
    const look = looks?.(index, entry).look;
    return look ? (look.fill ?? look.stroke) : (readEntryFill(entry).color ?? fill);
  };

  const item = useItem<GraphicalItemSettings & { type: 'funnel' }>('funnel', {
    settings: (id) => ({
      type: 'funnel',
      id: String(userId ?? id),
      data: data as GraphicalItemSettings['data'],
      dataKey,
      hide,
    }),
    geometry: ({ id }) =>
      computeFunnelTrapezoids({
        dataKey,
        nameKey,
        displayedData,
        tooltipType,
        lastShapeType,
        reversed,
        offset: chart.offset,
        customWidth: width,
        graphicalItemId: id,
        // Fields of the data such as `x` or `height` do not move the step.
      }).map((step, index): FunnelTrapezoidItem => {
        const color = colorOf(step.payload, index);
        const tooltipPayload = step.tooltipPayload.map((entry) => ({ ...entry, color, fill: color }));
        return { ...step, fill: color, tooltipPayload, ...step.labelViewBox };
      }),
    // Not from the geometry: that depends on the space which the legend leaves.
    legend: (): LegendPayload[] =>
      hide
        ? []
        : displayedData.map((entry, i) => ({
            value: getTooltipNameProp(String(getValueByDataKey(entry, nameKey, i)), dataKey),
            dataKey,
            color: colorOf(entry, i),
            payload: entry as object,
            fill: paintOf(entry, i),
            type: legendType,
          })),
    tooltip: (id): TooltipPayloadConfiguration => ({
      // The name in the data wins over the one of the funnel.
      dataDefinedOnItem: steps?.map(({ tooltipPayload }) =>
        name == null
          ? tooltipPayload
          : tooltipPayload.map((entry) =>
              getValueByDataKey(entry.payload, nameKey) != null ? entry : { ...entry, name },
            ),
      ),
      getPosition: (index) => steps?.[Number(index)]?.tooltipPosition,
      settings: {
        stroke,
        strokeWidth: strokeWidth as number,
        fill,
        dataKey,
        name,
        nameKey,
        hide,
        type: tooltipType,
        color: fill,
        unit: '',
        formatter,
        graphicalItemId: String(userId ?? id),
      },
    }),
  });
  useView(item.id, () => zIndex, funnel);

  const id: string = $derived(String(userId ?? item.id));
  const displayedData: ChartData = $derived(chart.withCells(id, data?.length ? data : (chart.props.data ?? [])));
  const steps = $derived(item.geometry as readonly FunnelTrapezoidItem[] | undefined);

  const animation = new ItemsAnimation<FunnelTrapezoidItem, CartesianLayout>({
    items: () => (hide ? undefined : steps),
    layout: () => chart.layout,
    isSameShape: (a, b) =>
      a.x === b.x &&
      a.y === b.y &&
      a.upperWidth === b.upperWidth &&
      a.lowerWidth === b.lowerWidth &&
      a.height === b.height,
    isSameData: (a, b) => a.payload === b.payload,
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
    isTooMuch: () => (steps?.length ?? 0) > 1000,
    skipEntrance: chart.isHydrating,
  });

  const events = $derived(splitEvents(others as TrapezoidProps));
  /** Attributes that all steps have in common. */
  const shared = $derived<TrapezoidProps>({ ...events.attributes, fill, stroke, strokeWidth });

  const target = ({ tooltipPosition }: FunnelTrapezoidItem, index: number) => ({
    id,
    index,
    dataKey,
    coordinate: tooltipPosition,
  });
  const itemTooltip: ItemTooltip = {
    id: () => id,
    enter: (step, index) => chart.tooltip.enterItem(target(step, index)),
    leave: () => chart.tooltip.leaveItem(),
    click: (step, index) => chart.tooltip.clickItem(target(step, index)),
  };
  const activeIndex = $derived.by(() => {
    const { index, isActive, graphicalItemId } = chart.tooltip;
    if (!isActive || index == null || (graphicalItemId != null && graphicalItemId !== id)) return -1;
    return Number(index);
  });

  const paints = $derived(
    getPaints(
      item.id,
      (steps ?? []).map(({ payload }) => payload),
      paintOf,
      (_, index) => steps?.[index]?.fill,
    ),
  );
  function lookOf(step: FunnelTrapezoidItem, index: number, isActive: boolean, option: FunnelShape | undefined) {
    const { look, active } = looks!(index, step.payload);
    const changes =
      isActive && activeShape
        ? active(option === undefined || option === shape ? true : option, step.payload)
        : undefined;
    return {
      ...changes,
      stroke: changes?.stroke ?? look.stroke,
      fill: changes?.fill ?? paints?.of(step.payload, index)?.fill ?? look.fill,
    };
  }

  setSeries({
    name: 'Funnel',
    isFilled: true,
    themeOf: (index) => looks?.(index).label,
    get id() {
      return id;
    },
    labels: () =>
      hide || animation.isAnimating
        ? undefined
        : steps?.map(({ name, payload, labelViewBox, parentViewBox, fill }, index) => ({
            value: name,
            payload,
            viewBox: labelViewBox,
            parentViewBox,
            fill,
            shape: { fill },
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

{#snippet funnel()}
  {#if !hide && steps?.length}
    <g class={['recharts-layer recharts-trapezoids', className]} id={userId as string | undefined}>
      <PaintDefs {paints} />
      {#each animation.shown as step, index (index)}
        {const isActive = $derived(index === activeIndex)}
        {const option = $derived(isActive && activeShape && activeShape !== true ? activeShape : shape)}
        <g
          class="recharts-layer recharts-funnel-trapezoid"
          {...bindItemEvents(events.handlers, itemTooltip, step, index)}
        >
          {#if typeof option === 'function'}
            {@render option({
              ...(shared as object),
              ...step,
              ...paints?.of(step.payload, index),
              index,
              isActive,
              isAnimating: animation.isAnimating,
            } as FunnelShapeProps)}
          {:else}
            <Trapezoid
              {...shared}
              {...looks?.(index).look}
              {...getEntryAttributes(step.payload)}
              {...paints?.of(step.payload, index)}
              {...looks && lookOf(step, index, isActive, option)}
              {style}
              x={step.x}
              y={step.y}
              upperWidth={step.upperWidth}
              lowerWidth={step.lowerWidth}
              height={step.height}
              {...option}
            />
          {/if}
        </g>
      {/each}
    </g>
  {/if}
{/snippet}
