<!-- Not in Recharts. Not public: Heatmap and CalendarHeatmap use it. -->
<svelte:options namespace="svg" />

<script lang="ts" module>
  import type { Snippet } from 'svelte';
  import type { Fill } from '../fill/fills.js';
  import type { HeatmapCell, HeatmapLayout, Measure } from './heatmapLayout.js';
  import type { CartesianViewBoxRequired } from '../core/util/types.js';

  export type HeatmapHandler = (cell: HeatmapCell, event: MouseEvent) => void;
  export type HeatmapCellShape = HeatmapCell & { fill: string; isEmpty: boolean };
  /** What both heatmaps have in common. */
  export interface HeatmapCellProps {
    /** Space between the fields in pixels. */
    gap?: number;
    /** Corners of the fields. */
    radius?: number;
    /** Colour of fields without a value. */
    emptyFill?: Extract<Fill, string>;
    /** Draws a field. */
    cell?: Snippet<[HeatmapCellShape]>;
    unit?: string;
    /** `'auto'`: animate unless the user prefers reduced motion. */
    isAnimationActive?: boolean | 'auto';
    animationBegin?: number;
    animationDuration?: number;
    onclick?: HeatmapHandler;
    onmouseenter?: HeatmapHandler;
    onmouseleave?: HeatmapHandler;
  }
</script>

<script lang="ts">
  import { untrack } from 'svelte';
  import { appear } from '../animation/appear.js';
  import { createColorScale, faint, getValueRange, type ColorScaleOptions } from '../color/colorScale.js';
  import { setSeries } from '../component/labelContext.js';
  import Text from '../component/Text.svelte';
  import type { GraphicalItemSettings } from '../core/state/graphicalItemsSlice.js';
  import type { TooltipPayloadConfiguration } from '../core/state/tooltipSlice.js';
  import { getStringSize } from '../core/util/DOMUtils.js';
  import { createTextEstimator } from '../core/util/textMeasurer.js';
  import { DefaultZIndexes } from '../core/zIndex/DefaultZIndexes.js';
  import { getChart } from '../state/ChartState.svelte.js';
  import { MARKER } from '../state/documentOrder.js';
  import { bindItemEvents, type ItemTooltip } from '../state/itemEvents.js';
  import { useItem, useView } from '../state/register.svelte.js';
  import { getIndexedLooks } from '../theme/looks.js';

  interface Props extends HeatmapCellProps, ColorScaleOptions {
    layout: (area: CartesianViewBoxRequired, measure: Measure) => HeatmapLayout;
    label?: boolean | ((value: number) => string);
    children?: Snippet;
  }
  let {
    layout,
    colors: ownColors,
    domain,
    steps,
    radius = 3,
    emptyFill = faint(7),
    cell: shape,
    unit = '',
    label = false,
    isAnimationActive = 'auto',
    animationBegin = 0,
    animationDuration = 600,
    onclick,
    onmouseenter,
    onmouseleave,
    children,
  }: Props = $props();

  const chart = getChart('Heatmap');
  const fontSize = $derived((chart.theme?.typography?.fontSize as number | string | undefined) ?? 12);
  // On the server and in the first render that has to match it, text cannot be measured.
  const estimator = createTextEstimator(12);
  const measure: Measure = (text) =>
    chart.live
      ? getStringSize(text, { ...chart.font, fontSize: typeof fontSize === 'number' ? `${fontSize}px` : fontSize })
      : estimator.size(text);

  const item = useItem<GraphicalItemSettings>('heatmap', {
    settings: (id) => ({ id, data: undefined, dataKey: 'value', hide: false }),
    geometry: () => layout(chart.plotArea, measure),
    tooltip: (id): TooltipPayloadConfiguration => ({
      dataDefinedOnItem: entries,
      getPosition: (index) => positions.get(index),
      indexes: [...positions.keys()],
      settings: {
        dataKey: 'value',
        nameKey: 'name',
        name: undefined,
        hide: false,
        type: undefined,
        unit,
        graphicalItemId: id,
      },
      getRows: (entry) => (entry as (typeof entries)[string]).rows,
    }),
  });
  useView(item.id, () => DefaultZIndexes.area, fields);

  const { cells, ticks } = $derived(item.geometry as HeatmapLayout);
  const colors = $derived(
    ownColors ?? (getIndexedLooks(chart.theme, {})?.(0).look.fill as string | undefined) ?? '#2373e6',
  );
  const scale = $derived(
    createColorScale({ colors, steps, domain: domain ?? getValueRange(cells.map(({ value }) => value)) }),
  );
  const fillOf = ({ value }: HeatmapCell) => (value === undefined ? emptyFill : scale(value));

  const filled = $derived(cells.filter(({ value }) => value !== undefined));
  const entries = $derived(
    Object.fromEntries(
      filled.map((cell) => [
        `cell-${cell.index}`,
        {
          payload: cell.payload,
          name: cell.name,
          rows: [{ name: cell.name, value: cell.value!, color: fillOf(cell) }],
        },
      ]),
    ),
  );
  const centerOf = ({ x, y, width, height }: HeatmapCell) => ({ x: x + width / 2, y: y + height / 2 });
  const positions = $derived(new Map(filled.map((cell) => [`cell-${cell.index}`, centerOf(cell)])));

  const handlers = $derived.by(() => {
    const result: Record<string, unknown> = {};
    for (const [event, handler] of Object.entries({ onclick, onmouseenter, onmouseleave }))
      if (handler) result[event] = (cell: HeatmapCell, _: number, native: MouseEvent) => handler(cell, native);
    return Object.keys(result).length > 0 ? (result as never) : undefined;
  });
  const target = (cell: HeatmapCell) => ({
    id: item.id,
    index: `cell-${cell.index}`,
    dataKey: 'value',
    coordinate: centerOf(cell),
  });
  const itemTooltip: ItemTooltip = {
    id: () => item.id,
    enter: (cell) => chart.tooltip.enterItem(target(cell)),
    leave: () => chart.tooltip.leaveItem(),
    click: (cell) => chart.tooltip.clickItem(target(cell)),
  };

  setSeries({
    name: 'Heatmap',
    isFilled: true,
    get id() {
      return item.id;
    },
    labels: () =>
      filled.map((cell) => ({
        value: cell.value,
        payload: cell.payload,
        viewBox: { x: cell.x, y: cell.y, width: cell.width, height: cell.height },
        fill: fillOf(cell),
        index: cell.index,
      })),
    clip: () => undefined,
  });

  const textColor = $derived(chart.theme?.typography?.fill ?? chart.theme?.typography?.color ?? faint(65));
  /** The strongest shades of a single colour are dark enough for white text. */
  const labelColor = (value: number) =>
    typeof colors === 'string' && scale.share(value) > 0.8 ? '#fff' : 'currentColor';
  const active = $derived(chart.tooltip.isActive ? chart.tooltip.index : undefined);

  function enter(element: SVGGElement) {
    if (chart.isHydrating) return;
    return appear(element, {
      isActive: isAnimationActive,
      begin: animationBegin,
      duration: animationDuration,
      // A soft wave from the top left.
      delayOf: (i) => {
        const { x, y, width, height } = chart.plotArea;
        const cell = cells[i];
        return cell ? ((cell.x - x) / width + (cell.y - y) / height) / 2 : 0;
      },
      size: 0.9,
    });
  }
  const isGone = (value: string) => value === 'none' || value === 'transparent';
</script>

<g {...{ [MARKER]: item.id }}>{@render children?.()}</g>

{#snippet fields()}
  <g class="recharts-layer svelcharts-heatmap" {@attach (element: SVGGElement) => untrack(() => enter(element))}>
    {#each cells as cell (cell.index)}
      {const fill = $derived(fillOf(cell))}
      {const isEmpty = $derived(cell.value === undefined)}
      <g
        class="svelcharts-heatmap-cell"
        style="transform-box:fill-box;transform-origin:center"
        {...isEmpty ? undefined : bindItemEvents(handlers, itemTooltip, cell, cell.index, `cell-${cell.index}`)}
      >
        {#if shape}
          {@render shape({ ...cell, fill, isEmpty })}
        {:else if !isEmpty || !isGone(emptyFill)}
          <rect
            x={cell.x}
            y={cell.y}
            width={cell.width}
            height={cell.height}
            rx={Math.min(radius, cell.width / 2, cell.height / 2)}
            {fill}
            stroke={active === `cell-${cell.index}` ? 'currentColor' : undefined}
            stroke-width="1.5"
            style="transition:fill .3s"
          />
        {/if}
      </g>
    {/each}
  </g>
  {#if label}
    <g class="svelcharts-heatmap-labels" pointer-events="none">
      {#each filled as { index, value, x, y, width, height } (index)}
        <Text
          x={x + width / 2}
          y={y + height / 2}
          textAnchor="middle"
          verticalAnchor="middle"
          {fontSize}
          fill={labelColor(value!)}
          value={typeof label === 'function' ? label(value!) : value!.toLocaleString('en')}
        />
      {/each}
    </g>
  {/if}
  <g class="svelcharts-heatmap-ticks" pointer-events="none">
    {#each ticks as { text, x, y, textAnchor }, i (i)}
      <Text {x} {y} {textAnchor} verticalAnchor="middle" {fontSize} fill={textColor} value={text} />
    {/each}
  </g>
{/snippet}
