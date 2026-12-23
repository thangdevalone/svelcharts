<!-- Ported from Recharts 3.11.3 (MIT), commit c4491f1: src/cartesian/Brush.tsx -->
<svelte:options namespace="svg" />

<script lang="ts" module>
  import type { Fill } from '../fill/fills.js';
  import type { Snippet } from 'svelte';
  import type { DataKey, Margin } from '../core/util/types.js';
  import type { DataRange } from '../state/ChartState.svelte.js';
  import type { SvgProps } from '../types.js';

  export type BrushRange = DataRange;
  export interface BrushTravellerProps {
    x: number;
    y: number;
    width: number;
    height: number;
    fill: string;
    stroke: string;
  }
  export interface BrushProps extends Omit<
    SvgProps<SVGGElement>,
    'x' | 'y' | 'width' | 'height' | 'fill' | 'stroke' | 'children'
  > {
    /** Value of a data entry to show at the ends while the brush is used. Defaults to the index. */
    dataKey?: DataKey<any>; // eslint-disable-line @typescript-eslint/no-explicit-any
    /** By default the brush lies below the chart, as wide as the plot area. */
    x?: number;
    y?: number;
    dy?: number;
    width?: number;
    height?: number;
    fill?: Fill;
    stroke?: string;
    /** First and last data entry to show. Changing them moves the brush. */
    startIndex?: number;
    endIndex?: number;
    /** Width of the handles in pixels. */
    travellerWidth?: number;
    traveller?: Snippet<[BrushTravellerProps]>;
    /** Moves in steps of so many entries. */
    gap?: number;
    /** Space around the small chart inside. */
    padding?: Partial<Margin>;
    tickFormatter?: (value: any, index: number) => string | number; // eslint-disable-line @typescript-eslint/no-explicit-any
    alwaysShowText?: boolean;
    /** Names the brush for screen readers. */
    ariaLabel?: string;
    /** Called whenever another part of the data is shown, also while dragging. */
    onChange?: (range: BrushRange) => void;
    onDragEnd?: (range: BrushRange) => void;
    /** A chart, drawn small inside of the brush with all of the data. */
    children?: Snippet;
  }
</script>

<script lang="ts">
  import { untrack } from 'svelte';
  import Paint from '../fill/Paint.svelte';
  import Text from '../component/Text.svelte';
  import { getValueByDataKey } from '../core/util/ChartUtils.js';
  import { isNumber } from '../core/util/DataUtils.js';
  import { toStyleString, type StyleObject } from '../core/util/style.js';
  import { toSvgAttributes } from '../core/util/svgAttributes.js';
  import { getChartInPlace } from '../state/ChartState.svelte.js';
  import { MARKER } from '../state/documentOrder.js';
  import { useExtra } from '../state/register.svelte.js';
  import { getLook } from '../theme/looks.js';
  import { sendRange } from '../state/sync.js';
  import { setPanorama } from './panorama.js';

  let {
    dataKey,
    x: ownX,
    y: ownY,
    dy = 0,
    width: ownWidth,
    height = 40,
    fill: ownFill,
    stroke: ownStroke,
    startIndex: ownStart,
    endIndex: ownEnd,
    travellerWidth = 5,
    traveller,
    gap = 1,
    padding = { top: 1, right: 1, bottom: 1, left: 1 },
    tickFormatter,
    alwaysShowText = false,
    ariaLabel,
    onChange,
    onDragEnd,
    class: className,
    style,
    children,
    ...others
  }: BrushProps = $props();

  const chart = getChartInPlace('Brush');
  const extra = useExtra('brush', () => ({ height, startIndex: ownStart, endIndex: ownEnd }));

  const look = $derived(
    getLook(chart.theme, 'brush', { fill: ownFill, stroke: ownStroke }, { fill: '#fff', stroke: '#666' }),
  );
  const fill = $derived(look.fill ?? 'none');
  const stroke = $derived(look.stroke ?? 'none');

  const data = $derived(chart.props.data ?? []);
  const last = $derived(data.length - 1);
  const range = $derived(chart.range);
  const x = $derived(isNumber(ownX) ? ownX : chart.offset.left);
  const y = $derived(
    (isNumber(ownY)
      ? ownY
      : chart.offset.top + chart.offset.height + chart.offset.brushBottom - (chart.props.margin.bottom ?? 0)) + dy,
  );
  const width = $derived(isNumber(ownWidth) ? ownWidth : chart.offset.width);
  const isShown = $derived(data.length > 0 && width > 0 && height > 0);

  setPanorama({
    chart,
    get x() {
      return x;
    },
    get y() {
      return y;
    },
    get width() {
      return width;
    },
    get height() {
      return height;
    },
    get margin() {
      return padding;
    },
    get data() {
      return data;
    },
  });

  $effect(() => {
    const [startIndex, endIndex] = [ownStart, ownEnd];
    // Also when the data changes: the props say which part of it to show.
    if ((startIndex === undefined && endIndex === undefined) || !data) return;
    untrack(() => {
      chart.selectRange({ startIndex: startIndex ?? range.startIndex, endIndex: endIndex ?? range.endIndex });
    });
  });
  $effect(() => {
    const { syncId } = chart.props;
    const current = range;
    if (syncId !== undefined) untrack(() => sendRange(syncId, chart, current));
  });

  /** Space that the left edge of a handle can move in. */
  const track = $derived(Math.max(width - travellerWidth, 0));
  const toX = (index: number) => (last > 0 ? x + (index / last) * track : x + track / 2);
  function toIndex(position: number): number {
    if (last <= 0 || track === 0) return 0;
    // Rounded down, so that an entry is reached when the handle is on it. The tolerance is for calculations with floats.
    return Math.min(Math.max(Math.floor(((position - x) / track) * last + 1e-6), 0), last);
  }

  type Grip = 'startX' | 'endX' | 'slide';
  /** While dragging, the handles follow the pointer. Otherwise they are where the range is. */
  let drag = $state.raw<{ grip: Grip; pointer: number; startX: number; endX: number } | undefined>(undefined);
  const startX = $derived(drag ? drag.startX : toX(range.startIndex));
  const endX = $derived(drag ? drag.endX : toX(range.endIndex));
  let isHovered = $state(false);
  let isFocused = $state(false);

  function select(next: BrushRange) {
    if (chart.selectRange(next)) onChange?.(chart.range);
  }

  /** A finger is wider than a handle, so close to one is good enough. */
  const REACH = 20;
  function findHandle(event: PointerEvent & { currentTarget: SVGGraphicsElement }): Grip | undefined {
    const matrix = event.currentTarget.getScreenCTM();
    if (!matrix) return undefined;
    const position = (event.clientX - matrix.e) / matrix.a - travellerWidth / 2;
    const distances = { startX: Math.abs(position - startX), endX: Math.abs(position - endX) };
    const nearest = distances.startX <= distances.endX ? 'startX' : 'endX';
    return distances[nearest] <= REACH ? nearest : undefined;
  }
  function onpointerdown(event: PointerEvent & { currentTarget: SVGGraphicsElement }) {
    if (event.button !== 0 || !(event.target instanceof Element)) return;
    const hit = event.target.closest<SVGElement>('[data-grip]')?.dataset.grip as Grip | undefined;
    const grip = (hit !== 'startX' && hit !== 'endX' && event.pointerType === 'touch' && findHandle(event)) || hit;
    if (!grip) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    drag = { grip, pointer: event.clientX, startX, endX };
  }
  function onpointermove(event: PointerEvent & { currentTarget: SVGGraphicsElement }) {
    if (!drag) return;
    // Pixels of the screen are not those of the chart when the page scales it.
    const scale = event.currentTarget.getScreenCTM()?.a || 1;
    const { grip, pointer } = drag;
    const moved = [drag.startX, drag.endX].filter((_, i) => grip === 'slide' || grip === (i === 0 ? 'startX' : 'endX'));
    const room = moved.map((position) => [x - position, x + track - position] as const);
    const wanted = (event.clientX - pointer) / scale;
    const delta = room.reduce((sum, [least, most]) => Math.min(Math.max(sum, least), most), wanted);
    drag = {
      grip,
      pointer: pointer + delta * scale, // at the end of the track the pointer runs ahead of the handle
      startX: grip === 'endX' ? drag.startX : drag.startX + delta,
      endX: grip === 'startX' ? drag.endX : drag.endX + delta,
    };
    const [from, to] = drag.startX < drag.endX ? [drag.startX, drag.endX] : [drag.endX, drag.startX];
    const [first, final] = [toIndex(from), toIndex(to)];
    select({ startIndex: first - (first % gap), endIndex: final === last ? last : final - (final % gap) });
  }
  function onlostpointercapture() {
    if (!drag) return;
    drag = undefined;
    onDragEnd?.(chart.range);
  }

  function onkeydown(event: KeyboardEvent, grip: 'startX' | 'endX') {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    event.stopPropagation(); // the chart moves its tooltip with the same keys
    const { startIndex, endIndex } = range;
    const step = event.key === 'ArrowRight' ? 1 : -1;
    const stepped = ((grip === 'startX' ? startIndex : endIndex) + step) / gap;
    const index = Math.min((step > 0 ? Math.ceil(stepped) : Math.floor(stepped)) * gap, last);
    if (index < 0) return;
    if (grip === 'startX' && index < endIndex) select({ startIndex: index, endIndex });
    if (grip === 'endX' && index > startIndex) select({ startIndex, endIndex: index });
  }

  const format = (index: number): string | number => {
    const value: unknown = getValueByDataKey(data[index], dataKey, index);
    return tickFormatter ? tickFormatter(value, index) : (value as string | number);
  };
  /** What screen readers say about the position of a handle. */
  const describe = (index: number) => {
    const { name } = (data[index] ?? {}) as { name?: unknown };
    return String(dataKey === undefined && typeof name === 'string' ? name : format(index));
  };
  const css = $derived(
    [toStyleString({ userSelect: 'none', touchAction: 'pan-y' } as StyleObject), toStyleString(style)]
      .filter(Boolean)
      .join(''),
  );
  const labelLeft = $derived(Math.min(startX, endX));
  const labelRight = $derived(Math.max(startX, endX));
</script>

{#snippet handle(grip: 'startX' | 'endX', position: number, index: number)}
  {const place = $derived({ x: Math.max(position, x), y, width: travellerWidth, height })}
  <g
    class="recharts-layer recharts-brush-traveller"
    role="slider"
    tabindex="0"
    aria-label={[ariaLabel, grip === 'startX' ? 'Start' : 'End'].filter(Boolean).join(': ')}
    aria-valuemin={0}
    aria-valuemax={last}
    aria-valuenow={index}
    aria-valuetext={describe(index)}
    style="cursor:col-resize"
    data-grip={grip}
    onpointerenter={() => (isHovered = true)}
    onpointerleave={() => (isHovered = false)}
    onkeydown={(event) => onkeydown(event, grip)}
    onfocus={() => (isFocused = true)}
    onblur={() => (isFocused = false)}
  >
    {#if traveller}
      {@render traveller({ ...place, fill, stroke })}
    {:else}
      {const lineY = $derived(Math.floor(y + height / 2) - 1)}
      <rect {...place} fill={stroke} stroke="none" />
      <line x1={place.x + 1} y1={lineY} x2={place.x + travellerWidth - 1} y2={lineY} fill="none" stroke="#fff" />
      <line
        x1={place.x + 1}
        y1={lineY + 2}
        x2={place.x + travellerWidth - 1}
        y2={lineY + 2}
        fill="none"
        stroke="#fff"
      />
    {/if}
  </g>
{/snippet}

<!-- The handles inside do the same for the keyboard. -->
<!-- svelte-ignore a11y_no_static_element_interactions -->
<g
  {...{ [MARKER]: extra.id }}
  {...toSvgAttributes(others)}
  {onpointerdown}
  {onpointermove}
  {onlostpointercapture}
  class={['recharts-layer recharts-brush', className]}
  style={css}
>
  {#if isShown}
    <Paint fill={ownFill ?? chart.theme?.brush?.fill} color={fill}>
      {#snippet children(paint)}<rect {x} {y} {width} {height} fill={paint} {stroke} />{/snippet}
    </Paint>
    {@render children?.()}
    <!-- svelte-ignore a11y_no_static_element_interactions -->
    <rect
      class="recharts-brush-slide"
      style="cursor:move"
      stroke="none"
      fill={stroke}
      fill-opacity="0.2"
      x={labelLeft + travellerWidth}
      {y}
      width={Math.max(labelRight - labelLeft - travellerWidth, 0)}
      {height}
      data-grip="slide"
      onpointerenter={() => (isHovered = true)}
      onpointerleave={() => (isHovered = false)}
    />
    {@render handle('startX', startX, range.startIndex)}
    {@render handle('endX', endX, range.endIndex)}
    {#if alwaysShowText || drag || isHovered || isFocused}
      <g class="recharts-layer recharts-brush-texts">
        <Text
          textAnchor="end"
          verticalAnchor="middle"
          x={labelLeft - 5}
          y={y + height / 2}
          fill={stroke}
          pointerEvents="none"
          value={format(range.startIndex)}
        />
        <Text
          textAnchor="start"
          verticalAnchor="middle"
          x={labelRight + travellerWidth + 5}
          y={y + height / 2}
          fill={stroke}
          pointerEvents="none"
          value={format(range.endIndex)}
        />
      </g>
    {/if}
  {/if}
</g>
