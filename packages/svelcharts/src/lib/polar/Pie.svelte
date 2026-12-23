<!-- Ported from Recharts 3.11.3 (MIT), commit c4491f1: src/polar/Pie.tsx -->
<svelte:options namespace="svg" />

<script lang="ts" module>
  import type { Fill } from '../fill/fills.js';
  import type { Snippet } from 'svelte';
  import type { AnimationProps } from '../animation/ItemsAnimation.svelte.js';
  import type { LabelListProps } from '../component/LabelList.svelte';
  import type { TextProps } from '../component/Text.svelte';
  import type { AnimationInterpolateFn } from '../core/animation/AnimatedItems.js';
  import type { AnimationMatchByProp } from '../core/animation/matchBy.js';
  import type { Formatter, TooltipType } from '../core/component/DefaultTooltipContent.js';
  import type { PieSectorDataItem } from '../core/polar/Pie.js';
  import type { Coordinate, DataKey, LegendType, PolarLayout } from '../core/util/types.js';
  import type { CurveProps } from '../shape/Curve.svelte';
  import type { SectorProps } from '../shape/Sector.svelte';
  import type { ItemEventProps } from '../state/itemEvents.js';
  import type { SvgProps } from '../types.js';

  export type { PieSectorDataItem };
  /** What a `shape` snippet receives: place and look of the sector, and the data entry as `payload`. */
  export type PieSectorShapeProps = Omit<PieSectorDataItem, 'className' | 'ref' | 'children' | `on${string}`> & {
    index: number;
    isActive: boolean;
    /** True while the sectors move. */
    isAnimating: boolean;
  };
  /** An object sets attributes, a snippet draws the sector. */
  export type PieShape = SectorProps | Snippet<[PieSectorShapeProps]>;

  /** What a `label` snippet receives: the sector, and where the text belongs. Pass it on to `<Text>`. */
  export type PieLabelRenderProps = Omit<PieSectorShapeProps, 'isActive' | 'isAnimating'> &
    Coordinate & { textAnchor: 'start' | 'middle' | 'end'; fill?: string; stroke?: string };
  export interface PieLabelProps extends Omit<TextProps, 'x' | 'y' | 'value' | 'textAnchor'> {
    /** Distance from the pie. */
    offsetRadius?: number;
    /** What to write instead of the value, for example the share: `(value, { percent }) => …`. */
    formatter?: (value: unknown, sector: PieSectorDataItem) => string | number;
  }
  /**
   * `true` writes the values around the pie. An object sets attributes of the text, or with a `position` those of a
   * `<LabelList>`. A snippet draws the labels.
   */
  export type PieLabel =
    boolean | PieLabelProps | (LabelListProps & { position: unknown }) | Snippet<[PieLabelRenderProps]>;
  /** What a `labelLine` snippet receives. */
  export type PieLabelLineProps = Omit<PieLabelRenderProps, 'x' | 'y'> & { points: [Coordinate, Coordinate] };

  export interface PieProps
    extends
      AnimationProps,
      ItemEventProps<PieSectorDataItem>,
      Omit<
        SvgProps<SVGPathElement>,
        'fill' | 'name' | 'values' | 'cx' | 'cy' | 'shape' | keyof ItemEventProps<unknown>
      > {
    /** Which value of a data entry gives the size of its sector. */
    dataKey?: DataKey<any>; // eslint-disable-line @typescript-eslint/no-explicit-any
    nameKey?: DataKey<any>; // eslint-disable-line @typescript-eslint/no-explicit-any
    /** By default the data of the chart. */
    data?: ReadonlyArray<unknown>;
    name?: string | number;
    /** Colour of the sectors whose data entry has no `fill`. */
    fill?: Fill;
    stroke?: string;
    /** Center, in pixels or as a percentage of the plot area. */
    cx?: number | string;
    cy?: number | string;
    /** More than zero makes a donut. In pixels, or as a percentage of the largest radius that fits. */
    innerRadius?: number | string;
    /** The same, or a function that gives every sector its own radius. */
    outerRadius?: number | string | ((entry: any) => number | string); // eslint-disable-line @typescript-eslint/no-explicit-any
    /** Replaces the largest radius that fits, to which percentages refer. */
    maxRadius?: number;
    /** In degrees: 0 is on the right, and it goes counterclockwise. */
    startAngle?: number;
    endAngle?: number;
    /** Smallest angle of a sector, so that small values stay visible. */
    minAngle?: number;
    /** Gap between two sectors, in degrees. */
    paddingAngle?: number;
    cornerRadius?: number | string;
    shape?: PieShape;
    /** How the sector under the pointer looks. */
    activeShape?: boolean | PieShape;
    label?: PieLabel;
    /** The line from the sector to its label. */
    labelLine?: boolean | CurveProps | Snippet<[PieLabelLineProps]>;
    hide?: boolean;
    legendType?: LegendType;
    /** `'none'` keeps the pie out of the tooltip. */
    tooltipType?: TooltipType;
    /** Formats the value in the tooltip. */
    formatter?: Formatter;
    /** Makes the pie itself a stop for the tab key. */
    rootTabIndex?: number;
    /** Which old sector becomes which new one when the data changes. */
    animationMatchBy?: AnimationMatchByProp<PieSectorDataItem>;
    animationInterpolateFn?: AnimationInterpolateFn<PieSectorDataItem, PolarLayout>;
    zIndex?: number;
    children?: Snippet;
  }
</script>

<script lang="ts">
  import { ItemsAnimation } from '../animation/ItemsAnimation.svelte.js';
  import { getEntryAttributes } from '../cartesian/entryAttributes.js';
  import { setLabelBox, setSeries } from '../component/labelContext.js';
  import LabelList, { toLabelListProps } from '../component/LabelList.svelte';
  import Text from '../component/Text.svelte';
  import { matchAppend } from '../core/animation/matchBy.js';
  import type { LegendPayload } from '../core/component/DefaultLegendContent.js';
  import { readEntryFill } from '../core/fill/fillDefinitions.js';
  import {
    computePieSectors,
    defaultPieAnimateItems,
    filterEntryPropsForLabels,
    getPieLabelAnchor,
  } from '../core/polar/Pie.js';
  import type { ChartData } from '../core/state/chartDataSlice.js';
  import type { ColorStyles2D } from '../core/theme/themeFill.js';
  import type { TooltipPayloadConfiguration } from '../core/state/tooltipSlice.js';
  import type { PieSettings } from '../core/state/types/PieSettings.js';
  import { getTooltipNameProp, getValueByDataKey } from '../core/util/ChartUtils.js';
  import { polarToCartesian } from '../core/util/PolarUtils.js';
  import { svgPropertiesNoEvents } from '../core/util/svgPropertiesNoEvents.js';
  import { DefaultZIndexes } from '../core/zIndex/DefaultZIndexes.js';
  import { getIndexedLooks } from '../theme/looks.js';
  import Curve from '../shape/Curve.svelte';
  import Sector from '../shape/Sector.svelte';
  import PaintDefs from '../fill/PaintDefs.svelte';
  import { getEntryFill, getPaints, toFillColor, toFillObject } from '../fill/paints.js';
  import { MARKER } from '../state/documentOrder.js';
  import { bindItemEvents, splitEvents, type ItemTooltip } from '../state/itemEvents.js';
  import { getPolarChart } from '../state/PolarChartState.svelte.js';
  import { useItem, useView } from '../state/register.svelte.js';

  let {
    id: userId,
    dataKey = 'value',
    nameKey = 'name',
    data,
    name,
    fill: ownFillProp,
    stroke: ownStroke,
    strokeWidth,
    cx = '50%',
    cy = '50%',
    innerRadius = 0,
    outerRadius = '80%',
    maxRadius,
    startAngle = 0,
    endAngle = 360,
    minAngle = 0,
    paddingAngle = 0,
    cornerRadius,
    shape,
    activeShape = false,
    label = false,
    labelLine = true,
    hide = false,
    legendType = 'rect',
    tooltipType,
    formatter,
    rootTabIndex,
    isAnimationActive = 'auto',
    animationBegin = 400,
    animationDuration = 1500,
    animationEasing = 'ease',
    animationMatchBy = matchAppend,
    animationInterpolateFn = defaultPieAnimateItems,
    onAnimationStart,
    onAnimationEnd,
    zIndex = DefaultZIndexes.area,
    class: className,
    style,
    children,
    ...others
  }: PieProps = $props();

  const ownFill = $derived(toFillColor(ownFillProp));
  const chart = getPolarChart('Pie');
  const colorOf = ({ fill, stroke }: ColorStyles2D) => (fill && fill !== 'none' ? fill : stroke);
  const events = $derived(splitEvents(others as SectorProps));
  /** With a theme, every sector gets the next of its colours. */
  const looks = $derived(
    getIndexedLooks(chart.theme, { ...others, fill: ownFillProp, stroke: ownStroke, strokeWidth }),
  );
  const paintOf = (entry: unknown, index: number) =>
    looks ? looks(index, entry).paint : getEntryFill(entry, toFillObject(ownFillProp));
  const fill = $derived(ownFill ?? (looks ? undefined : '#808080'));
  const stroke = $derived(ownStroke ?? (looks ? undefined : '#fff'));
  /** Attributes that all sectors have in common. */
  const shared = $derived({ ...svgPropertiesNoEvents(events.attributes as object), fill, stroke, strokeWidth });

  const item = useItem<PieSettings>('pie', {
    settings: (id) => ({
      type: 'pie',
      id: String(userId ?? id),
      data: data as PieSettings['data'],
      dataKey,
      nameKey,
      hide,
      angleAxisId: 0,
      radiusAxisId: 0,
      name,
      tooltipType,
      legendType,
      fill: fill!,
      cx,
      cy,
      startAngle,
      endAngle,
      paddingAngle,
      minAngle,
      innerRadius,
      outerRadius,
      maxRadius,
      cornerRadius: cornerRadius ?? chart.theme?.shape?.sectorRadius,
      presentationProps: shared as PieSettings['presentationProps'],
    }),
    geometry(settings) {
      const sectors = computePieSectors({
        pieSettings: settings,
        displayedData,
        cells: undefined,
        offset: chart.offset,
      });
      if (!looks) return sectors;
      return sectors?.map((sector, i) => {
        const { look } = looks(i, sector.payload);
        const color = { color: colorOf(look), fill: look.fill };
        return { ...sector, ...look, tooltipPayload: sector.tooltipPayload?.map((entry) => ({ ...entry, ...color })) };
      });
    },
    legend: (): LegendPayload[] =>
      displayedData.map((entry, i) => ({
        value: getTooltipNameProp(getValueByDataKey(entry, nameKey, name), dataKey),
        dataKey,
        color: looks ? colorOf(looks(i, entry).look) : (readEntryFill(entry).color ?? fill),
        payload: entry as object,
        fill: paintOf(entry, i),
        type: legendType,
      })),
    tooltip: (id): TooltipPayloadConfiguration => ({
      dataDefinedOnItem: tooltipPayloads,
      getPosition: (index) => sectors?.[Number(index)]?.tooltipPosition,
      settings: {
        stroke,
        strokeWidth: strokeWidth as number,
        fill,
        dataKey,
        nameKey,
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
  useView(item.id, () => zIndex, pie);
  useView(item.id, () => DefaultZIndexes.label, labels);

  const id: string = $derived(String(userId ?? item.id));
  const displayedData: ChartData = $derived(chart.withCells(id, data?.length ? data : (chart.props.data ?? [])));
  const sectors = $derived(item.geometry as readonly PieSectorDataItem[] | undefined);

  /** The tooltip shows the colour that the sector has while it is active. */
  const tooltipPayloads = $derived.by(() => {
    const color =
      typeof activeShape === 'object' && typeof activeShape.fill === 'string' ? activeShape.fill : undefined;
    return (sectors ?? []).map(({ tooltipPayload }) =>
      color ? tooltipPayload?.map((entry) => ({ ...entry, color, fill: color })) : tooltipPayload,
    );
  });

  const animation = new ItemsAnimation<PieSectorDataItem, PolarLayout>({
    items: () => (hide ? undefined : sectors),
    layout: () => chart.polarLayout,
    isSameShape: (a, b) =>
      a.startAngle === b.startAngle &&
      a.endAngle === b.endAngle &&
      a.innerRadius === b.innerRadius &&
      a.outerRadius === b.outerRadius &&
      a.cx === b.cx &&
      a.cy === b.cy,
    isSameData: (a, b) => a.value === b.value && a.name === b.name,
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

  const target = ({ tooltipPosition }: PieSectorDataItem, index: number) => ({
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
  const activeIndex = $derived.by(() => {
    const { index, isActive, graphicalItemId, activeDataKey } = chart.tooltip;
    if (!isActive || index == null) return -1;
    const isOther =
      (graphicalItemId != null && graphicalItemId !== id) || (activeDataKey != null && activeDataKey !== dataKey);
    return isOther ? -1 : Number(index);
  });

  // An animation that starts at nothing begins with sectors from 0 to 0 degrees.
  const shown = $derived(
    animation.shown
      .map((sector, index) => ({ sector, index }))
      .filter(({ sector }, _, all) => all.length === 1 || sector.startAngle !== 0 || sector.endAngle !== 0),
  );

  const labelListProps = $derived(
    typeof label === 'object' && label !== null && 'position' in label
      ? toLabelListProps(label as LabelListProps)
      : undefined,
  );
  const textOptions = $derived.by(() => {
    if (typeof label !== 'object' || label === null) return undefined;
    const { offsetRadius: _, formatter: __, ...text } = label as PieLabelProps;
    return text;
  });
  const labelEntries = $derived.by(() => {
    if (!label || labelListProps || hide || animation.isAnimating) return [];
    const { offsetRadius, formatter: format } = (typeof label === 'object' ? label : {}) as PieLabelProps;
    return (sectors ?? []).map((sector, index) => {
      const midAngle = (sector.startAngle + sector.endAngle) / 2;
      const end = polarToCartesian(sector.cx, sector.cy, sector.outerRadius + (offsetRadius || 20), midAngle);
      const value: unknown = getValueByDataKey(sector.payload, dataKey, sector.value);
      const common = {
        ...shared,
        ...(filterEntryPropsForLabels(sector) as unknown as PieSectorShapeProps),
        index,
        textAnchor: getPieLabelAnchor(end.x, sector.cx),
      };
      return {
        color: sector.fill as string | undefined,
        value: (format ? format(value, sector) : value) as string | number,
        text: { ...common, fill: sector.fill, stroke: 'none', ...textOptions, ...end },
        line: {
          ...common,
          fill: 'none',
          stroke: sector.fill,
          points: [polarToCartesian(sector.cx, sector.cy, sector.outerRadius, midAngle), end] as [
            Coordinate,
            Coordinate,
          ],
        },
      };
    });
  });

  const paints = $derived(
    getPaints(
      item.id,
      (sectors ?? []).map(({ payload }) => payload),
      paintOf,
      (_, index) => sectors?.[index]?.fill as string | undefined,
    ),
  );
  function lookOf(sector: PieSectorDataItem, index: number, isActive: boolean, option: PieShape | undefined) {
    const { look, active } = looks!(index, sector.payload);
    const changes = isActive
      ? active(option === undefined || option === shape ? true : option, sector.payload)
      : undefined;
    return {
      ...changes,
      stroke: changes?.stroke ?? look.stroke,
      fill: changes?.fill ?? paints?.of(sector.payload, index)?.fill ?? look.fill,
    };
  }

  setLabelBox(() => {
    const first = sectors?.[0];
    return {
      cx: first?.cx ?? 0,
      cy: first?.cy ?? 0,
      innerRadius: first?.innerRadius ?? 0,
      outerRadius: first?.outerRadius ?? 0,
      startAngle,
      endAngle,
      clockWise: false,
    };
  });
  setSeries({
    name: 'Pie',
    isFilled: true,
    themeOf: (index) => looks?.(index).label,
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
            fill: sector.fill as string | undefined,
            shape: { fill: sector.fill as string | undefined },
            index,
          })),
    clip: () => undefined,
  });
</script>

<g {...{ [MARKER]: item.id }}>
  {#if labelListProps}<LabelList {...labelListProps} />{/if}
  {@render children?.()}
</g>

{#snippet pie()}
  {#if !hide && sectors}
    <g
      class={['recharts-layer recharts-pie', className]}
      id={userId as string | undefined}
      {...{ tabindex: rootTabIndex }}
    >
      <PaintDefs {paints} />
      {#each shown as { sector, index } (index)}
        {const isActive = $derived(index === activeIndex)}
        {const option = $derived(isActive && activeShape && activeShape !== true ? activeShape : shape)}
        <g class="recharts-layer recharts-pie-sector" {...bindItemEvents(events.handlers, itemTooltip, sector, index)}>
          {#if typeof option === 'function'}
            {@render option({
              ...sector,
              ...paints?.of(sector.payload, index),
              index,
              isActive,
              isAnimating: animation.isAnimating,
            } as PieSectorShapeProps)}
          {:else}
            <Sector
              {...shared}
              {...looks?.(index).look}
              {...getEntryAttributes(sector.payload)}
              {...paints?.of(sector.payload, index)}
              {...looks && lookOf(sector, index, isActive, option)}
              {style}
              cx={sector.cx}
              cy={sector.cy}
              innerRadius={sector.innerRadius}
              outerRadius={sector.outerRadius}
              startAngle={sector.startAngle}
              endAngle={sector.endAngle}
              cornerRadius={sector.cornerRadius}
              {...option}
            />
          {/if}
        </g>
      {/each}
    </g>
  {/if}
{/snippet}

{#snippet labels()}
  {#if labelEntries.length > 0}
    <g class="recharts-layer recharts-pie-labels">
      {#each labelEntries as { text, line, value }, i (i)}
        <g class="recharts-layer">
          {#if typeof labelLine === 'function'}
            {@render labelLine(line as PieLabelLineProps)}
          {:else if labelLine}
            <Curve
              {...line as CurveProps}
              {...typeof labelLine === 'object' ? labelLine : undefined}
              type="linear"
              points={line.points}
              class={['recharts-pie-label-line', typeof labelLine === 'object' && labelLine.class]}
            />
          {/if}
          {#if typeof label === 'function'}
            {@render (label as Snippet<[PieLabelRenderProps]>)(text as unknown as PieLabelRenderProps)}
          {:else}
            <Text
              {...text as unknown as TextProps}
              alignmentBaseline="middle"
              class={['recharts-pie-label-text', textOptions?.class]}
              {value}
            />
          {/if}
        </g>
      {/each}
    </g>
  {/if}
{/snippet}
