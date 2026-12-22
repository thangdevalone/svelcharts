<!-- Ported from Recharts 3.11.3 (MIT), commit c4491f1: src/chart/SunburstChart.tsx. Not public: SunburstChart uses it. -->
<svelte:options namespace="svg" />

<script lang="ts">
  import { getEntryAttributes } from '../cartesian/entryAttributes.js';
  import type { LabelContentProps } from '../component/Label.svelte';
  import { setSeries } from '../component/labelContext.js';
  import LabelList, { type LabelListProps } from '../component/LabelList.svelte';
  import Text, { type TextProps } from '../component/Text.svelte';
  import { computeSunburstSectors } from '../core/chart/Sunburst.js';
  import type { GraphicalItemSettings } from '../core/state/graphicalItemsSlice.js';
  import type { TooltipPayloadConfiguration } from '../core/state/tooltipSlice.js';
  import { DefaultZIndexes } from '../core/zIndex/DefaultZIndexes.js';
  import Sector, { type SectorProps } from '../shape/Sector.svelte';
  import { getChart } from '../state/ChartState.svelte.js';
  import { MARKER } from '../state/documentOrder.js';
  import { bindItemEvents, type ItemTooltip } from '../state/itemEvents.js';
  import { useItem, useView } from '../state/register.svelte.js';
  import type { SunburstChartProps, SunburstSector } from './SunburstChart.svelte';

  let {
    data,
    dataKey = 'value',
    nameKey,
    padding,
    ringPadding = 0,
    innerRadius = 0,
    outerRadius,
    cx,
    cy,
    startAngle = 0,
    endAngle = 360,
    fill,
    stroke,
    cornerRadius,
    shape,
    textOptions = {
      fontWeight: 'bold',
      paintOrder: 'stroke fill',
      fontSize: '.75rem',
      stroke: '#FFF',
      fill: 'black',
      pointerEvents: 'none',
    },
    label,
    onclick,
    onmouseenter,
    onmouseleave,
    children,
  }: SunburstChartProps = $props();

  const chart = getChart('SunburstChart');

  const item = useItem<GraphicalItemSettings>('sunburst', {
    settings: (id) => ({ id, data: undefined, dataKey, hide: false }),
    geometry: () =>
      computeSunburstSectors({
        data: data ?? {},
        dataKey,
        cx: cx ?? chart.width / 2,
        cy: cy ?? chart.height / 2,
        innerRadius,
        outerRadius: outerRadius ?? Math.min(chart.width, chart.height) / 2,
        startAngle,
        endAngle,
        ringPadding,
        fill,
      }),
    tooltip: (id): TooltipPayloadConfiguration => ({
      dataDefinedOnItem: data?.children,
      getPosition: (index) => positions.get(index),
      indexes: [...positions.keys()],
      settings: {
        stroke,
        strokeWidth: undefined,
        fill,
        nameKey,
        dataKey,
        name: nameKey ? undefined : dataKey,
        hide: false,
        type: undefined,
        color: fill,
        unit: '',
        graphicalItemId: id,
      },
    }),
  });
  useView(item.id, () => DefaultZIndexes.area, sunburst);

  const sectors = $derived(item.geometry as SunburstSector[]);
  const positions = $derived(new Map(sectors.map((sector) => [sector.tooltipIndex, sector.tooltipPosition])));

  const target = ({ tooltipIndex, tooltipPosition }: SunburstSector) => ({
    id: item.id,
    index: tooltipIndex,
    dataKey,
    coordinate: tooltipPosition,
  });
  const itemTooltip: ItemTooltip = {
    id: () => item.id,
    enter: (sector) => chart.tooltip.enterItem(target(sector)),
    leave: () => chart.tooltip.leaveItem(),
    click: (sector) => chart.tooltip.clickItem(target(sector)),
  };
  const handlers = $derived.by(() => {
    const result: Record<string, unknown> = {};
    for (const [name, handler] of Object.entries({ onclick, onmouseenter, onmouseleave })) {
      if (handler) {
        result[name] = ({ payload, tooltipIndex }: SunburstSector, _: number, event: MouseEvent) =>
          handler({ ...payload, tooltipIndex }, event);
      }
    }
    return result as never;
  });

  setSeries({
    name: 'Sunburst',
    get id() {
      return item.id;
    },
    labels: () =>
      sectors.map(({ cx, cy, innerRadius, outerRadius, startAngle, endAngle, payload, fill }, index) => ({
        value: payload[dataKey],
        payload,
        viewBox: { cx, cy, innerRadius, outerRadius, startAngle, endAngle, clockWise: false },
        fill,
        index,
      })),
    clip: () => undefined,
  });
  const labelProps = $derived.by((): LabelListProps | undefined => {
    if (!label) return undefined;
    const common = { ...textOptions, pointerEvents: textOptions.pointerEvents ?? 'none' } as LabelListProps;
    if (label === true) return { ...common, content: text };
    return typeof label === 'function' ? { ...common, content: label } : { ...common, ...label };
  });
</script>

<g {...{ [MARKER]: item.id }}>
  {#if labelProps}<LabelList {...labelProps} />{/if}
  {@render children?.()}
</g>

{#snippet text({ x, y, value }: LabelContentProps)}
  <Text {...textOptions as TextProps} {x} {y} alignmentBaseline="middle" textAnchor="middle" {value} />
{/snippet}

{#snippet sunburst()}
  <g class="recharts-layer recharts-sunburst">
    {#each sectors as sector, index (index)}
      <g class="recharts-layer" {...bindItemEvents(handlers, itemTooltip, sector, index, sector.tooltipIndex)}>
        {#if typeof shape === 'function'}
          {@render shape(sector)}
        {:else}
          {const own = $derived(getEntryAttributes(sector.payload) as SectorProps | undefined)}
          <Sector
            {...own}
            fill={sector.fill}
            stroke={own?.stroke ?? stroke}
            strokeWidth={own?.strokeWidth ?? padding}
            {cornerRadius}
            {...shape}
            cx={sector.cx}
            cy={sector.cy}
            innerRadius={sector.innerRadius}
            outerRadius={sector.outerRadius}
            startAngle={sector.startAngle}
            endAngle={sector.endAngle}
          />
        {/if}
      </g>
    {/each}
  </g>
{/snippet}
