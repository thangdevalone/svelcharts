<!-- Ported from Recharts 3.11.3 (MIT), commit c4491f1: src/component/Tooltip.tsx and TooltipBoundingBox.tsx -->
<script lang="ts" module>
  import type { Snippet } from 'svelte';
  import type { TooltipTrigger } from '../core/chart/types.js';
  import type { AxisId } from '../core/state/cartesianAxisSlice.js';
  import type { TooltipIndex, TooltipPayload } from '../core/state/tooltipSlice.js';
  import type { UniqueOption } from '../core/util/payload/getUniqPayload.js';
  import type { StyleObject } from '../core/util/style.js';
  import type { AllowInDimension, Coordinate, LayoutType, PolarCoordinate } from '../core/util/types.js';
  import type { SvgProps } from '../types.js';
  import type { DefaultTooltipContentProps } from './DefaultTooltipContent.svelte';

  /** What a `content` snippet receives. */
  export interface TooltipContentProps extends DefaultTooltipContentProps {
    active: boolean;
    payload: TooltipPayload;
    label: string | number | undefined;
    coordinate: Coordinate | undefined;
    activeIndex: TooltipIndex;
  }
  export interface CursorProps {
    points: ReadonlyArray<Coordinate>;
    payload: TooltipPayload;
    /** The active point. In round charts also with its angle and radius. */
    coordinate: Coordinate | PolarCoordinate;
    x: number;
    y: number;
    width: number;
    height: number;
  }

  /** What a chart gets that draws its cursor in its own way. */
  export interface CursorShapeProps {
    layout: LayoutType;
    coordinate: Coordinate | PolarCoordinate;
    points: ReadonlyArray<Coordinate>;
    attributes: SvgProps<SVGPathElement>;
  }

  export interface TooltipProps extends Omit<DefaultTooltipContentProps, 'payload' | 'label' | 'accessibilityLayer'> {
    /** Shows the tooltip always or never, instead of on hover. */
    active?: boolean;
    /** Replaces the box and what is in it. */
    content?: Snippet<[TooltipContentProps]>;
    /** The line that follows the active point. False hides it, an object sets attributes, a snippet draws it. */
    cursor?: boolean | SvgProps<SVGPathElement> | Snippet<[CursorProps]>;
    trigger?: TooltipTrigger;
    /** Index of the point that is active before anyone touches the chart. */
    defaultIndex?: number | TooltipIndex;
    axisId?: AxisId;
    shared?: boolean;
    /** Distance from the pointer. */
    offset?: number | Coordinate;
    /** Fixes the tooltip in one or both directions. */
    position?: Partial<Coordinate>;
    /** Lets the tooltip leave the plot area. */
    allowEscapeViewBox?: AllowInDimension;
    reverseDirection?: AllowInDimension;
    /** Leaves out entries without a value. */
    filterNull?: boolean;
    includeHidden?: boolean;
    payloadUniqBy?: UniqueOption<TooltipPayload[number]>;
    isAnimationActive?: boolean | 'auto';
    animationDuration?: number;
    animationEasing?: string;
    useTranslate3d?: boolean;
    wrapperStyle?: StyleObject;
    /** Moves the tooltip into another element, for example one outside of the chart. Browser only. */
    portal?: HTMLElement | null;
  }
</script>

<script lang="ts">
  import { prefersReducedMotion } from 'svelte/motion';
  import { hasSize, resolveTransitionProperty } from '../core/component/TooltipBoundingBox.js';
  import { getCursorPoints } from '../core/util/cursor/getCursorPoints.js';
  import { getCursorRectangle } from '../core/util/cursor/getCursorRectangle.js';
  import { getBandSizeOfAxis } from '../core/util/ChartUtils.js';
  import { getUniqPayload } from '../core/util/payload/getUniqPayload.js';
  import { toStyleString } from '../core/util/style.js';
  import { getTooltipTranslate } from '../core/util/tooltip/translate.js';
  import type { Size } from '../core/util/types.js';
  import { hasSignificantChange } from '../core/util/useElementSize.js';
  import { DefaultZIndexes } from '../core/zIndex/DefaultZIndexes.js';
  import { getLook } from '../theme/looks.js';
  import Cross from '../shape/Cross.svelte';
  import Curve from '../shape/Curve.svelte';
  import Rectangle from '../shape/Rectangle.svelte';
  import { getChart } from '../state/ChartState.svelte.js';
  import { watchElementSize } from '../state/elementSize.js';
  import { useExtra, useView } from '../state/register.svelte.js';
  import type { TooltipSettings } from '../state/TooltipState.svelte.js';
  import DefaultTooltipContent from './DefaultTooltipContent.svelte';
  import { portalTo } from './portal.js';

  let {
    active: activeProp,
    content,
    cursor = true,
    trigger = 'hover',
    defaultIndex,
    axisId = 0,
    shared,
    offset = 10,
    position,
    allowEscapeViewBox = { x: false, y: false },
    reverseDirection = { x: false, y: false },
    filterNull = true,
    includeHidden = false,
    payloadUniqBy,
    isAnimationActive = 'auto',
    animationDuration = 400,
    animationEasing = 'ease',
    useTranslate3d = false,
    itemSorter = 'name',
    wrapperStyle,
    portal,
    ...contentProps
  }: TooltipProps = $props();

  const chart = getChart('Tooltip');
  const tooltip = chart.tooltip;
  useExtra<TooltipSettings>('tooltip', () => ({
    shared,
    trigger,
    axisId,
    active: activeProp,
    defaultIndex: typeof defaultIndex === 'number' ? String(defaultIndex) : defaultIndex,
  }));
  useView('tooltip', () => 0, box, 'tooltip');
  const cursorKind = ({ BarChart: 'rectangle', ScatterChart: 'cross' } as Record<string, 'rectangle' | 'cross'>)[
    chart.chartName
  ];
  useView(
    'tooltip-cursor',
    () => (cursorKind === 'rectangle' ? DefaultZIndexes.cursorRectangle : DefaultZIndexes.cursorLine),
    cursorView,
  );

  const isActive = $derived(activeProp ?? tooltip.isActive);
  const label = $derived(tooltip.eventType === 'axis' ? tooltip.label : undefined);
  const payload = $derived.by((): TooltipPayload => {
    if (!isActive) return [];
    if (!filterNull) return tooltip.payload;
    const present = tooltip.payload.filter((entry) => entry.value != null && (entry.hide !== true || includeHidden));
    return getUniqPayload(present, payloadUniqBy, (entry) => entry.dataKey);
  });

  // The last size that had content. Without one the box could not be placed, and would later fly in from the corner.
  let size = $state.raw<Size | null>(null);
  const watchSize = (element: HTMLElement) =>
    watchElementSize(element, 'border-box', (next) => {
      if (hasSize(next) && (!size || hasSignificantChange(size, next, 1))) size = next;
    });

  let dismissedAt = $state.raw<Coordinate | null>(null);
  const isDismissed = $derived(
    dismissedAt !== null &&
      dismissedAt.x === (tooltip.coordinate?.x ?? 0) &&
      dismissedAt.y === (tooltip.coordinate?.y ?? 0),
  );
  function onkeydown(event: KeyboardEvent) {
    if (event.key === 'Escape' && isActive) {
      dismissedAt = { x: tooltip.coordinate?.x ?? 0, y: tooltip.coordinate?.y ?? 0 };
    }
  }

  const translate = $derived.by(() =>
    getTooltipTranslate({
      allowEscapeViewBox,
      coordinate: tooltip.coordinate,
      offsetLeft: typeof offset === 'number' ? offset : offset.x,
      offsetTop: typeof offset === 'number' ? offset : offset.y,
      position,
      reverseDirection,
      tooltipBox: size,
      useTranslate3d,
      viewBox: chart.plotArea,
    }),
  );
  const css = $derived(
    toStyleString({
      ...(portal
        ? undefined
        : {
            transition: resolveTransitionProperty({
              prefersReducedMotion: prefersReducedMotion.current,
              isAnimationActive,
              active: isActive,
              animationDuration,
              animationEasing: animationEasing as 'ease',
            }),
            ...translate.cssProperties,
            pointerEvents: 'none',
            position: 'absolute',
            top: 0,
            left: 0,
          }),
      visibility: isActive && !isDismissed && payload.length > 0 ? 'visible' : 'hidden',
      ...wrapperStyle,
    }),
  );

  const cursorProps = $derived({
    ...getLook(chart.theme, 'cursor', typeof cursor === 'object' ? cursor : {}, { stroke: '#ccc', fill: '#ccc' }),
    pointerEvents: 'none',
    ...(typeof cursor === 'object' ? (cursor as object) : undefined),
    class: ['recharts-tooltip-cursor', typeof cursor === 'object' && cursor.class],
  });
  const cursorBox = $derived.by(() => {
    if (cursorKind !== 'rectangle' || !tooltip.coordinate) return undefined;
    const { withScale, tooltipTicks } = chart.tooltipAxis;
    const size = getBandSizeOfAxis(withScale, tooltipTicks) ?? 0;
    return getCursorRectangle(chart.layout, tooltip.coordinate, chart.offset, size);
  });
  const cursorPoints = $derived.by((): readonly Coordinate[] => {
    if (!tooltip.coordinate) return [];
    const points = getCursorPoints(chart.layout, tooltip.coordinate, chart.offset) ?? [];
    return 'points' in points ? points.points : points;
  });
  const OwnCursor = chart.options.cursor;
</script>

<svelte:document {onkeydown} />

{#snippet box()}
  <div
    class={translate.cssClasses}
    tabindex="-1"
    style={css}
    {@attach watchSize}
    {@attach portal ? portalTo(portal) : undefined}
  >
    {#if content}
      {@render content({
        ...contentProps,
        itemSorter,
        active: isActive,
        payload,
        label,
        coordinate: tooltip.coordinate,
        activeIndex: tooltip.index,
      })}
    {:else}
      <DefaultTooltipContent
        {...contentProps}
        {itemSorter}
        {payload}
        {label}
        accessibilityLayer={chart.props.accessibilityLayer}
      />
    {/if}
  </div>
{/snippet}

{#snippet cursorView()}
  {#if isActive && cursor && tooltip.coordinate && (cursorKind === 'cross' || tooltip.eventType === 'axis')}
    {#if typeof cursor === 'function'}
      {@render cursor({
        points: cursorPoints,
        coordinate: tooltip.coordinate,
        payload,
        ...chart.plotArea,
        ...cursorBox,
      })}
    {:else if cursorKind === 'rectangle'}
      <Rectangle {...cursorProps} {...cursorBox} />
    {:else if cursorKind === 'cross'}
      <Cross
        left={chart.offset.left}
        top={chart.offset.top}
        width={chart.offset.width}
        height={chart.offset.height}
        {...cursorProps}
        x={tooltip.coordinate.x}
        y={tooltip.coordinate.y}
      />
    {:else if OwnCursor}
      <OwnCursor
        layout={chart.props.layout}
        coordinate={tooltip.coordinate}
        points={cursorPoints}
        attributes={cursorProps}
      />
    {:else}
      <Curve {...cursorProps} points={cursorPoints} />
    {/if}
  {/if}
{/snippet}
