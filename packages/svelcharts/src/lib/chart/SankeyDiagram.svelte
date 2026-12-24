<!-- Ported from Recharts 3.11.3 (MIT), commit c4491f1: src/chart/Sankey.tsx. Not public: Sankey uses it. -->
<svelte:options namespace="svg" />

<script lang="ts">
  import { getEntryAttributes, getEntryColor } from '../cartesian/entryAttributes.js';
  import { setSeries } from '../component/labelContext.js';
  import LabelList, { toLabelListProps } from '../component/LabelList.svelte';
  import {
    buildLinkShape,
    buildNodeShape,
    computeData,
    getSankeyLinkCenter,
    getSankeyLinkPath,
    getSankeyNodeCenter,
    THEMED_LINK_STROKE_OPACITY,
    withoutLooseLinks,
    type SankeyLinkShape,
  } from '../core/chart/Sankey.js';
  import type { GraphicalItemSettings } from '../core/state/graphicalItemsSlice.js';
  import type { TooltipPayloadConfiguration } from '../core/state/tooltipSlice.js';
  import { getValueByDataKey } from '../core/util/ChartUtils.js';
  import { isNotNil } from '../core/util/DataUtils.js';
  import { isPositiveNumber } from '../core/util/isWellBehavedNumber.js';
  import { toStyleString } from '../core/util/style.js';
  import { toSvgAttributes } from '../core/util/svgAttributes.js';
  import type { Coordinate } from '../core/util/types.js';
  import { DefaultZIndexes } from '../core/zIndex/DefaultZIndexes.js';
  import Paint from '../fill/Paint.svelte';
  import { toFillColor, toFillObject } from '../fill/paints.js';
  import { readEntryFill } from '../core/fill/fillDefinitions.js';
  import { getIndexedLooks } from '../theme/looks.js';
  import { hasOwnColors } from '../core/theme/dataEntryStyles.js';
  import Rectangle, { type RectangleProps } from '../shape/Rectangle.svelte';
  import type { SvgProps } from '../types.js';
  import { getChart } from '../state/ChartState.svelte.js';
  import { toSafeEntries } from '../state/safeEntry.js';
  import { MARKER } from '../state/documentOrder.js';
  import { bindItemEvents, type ItemTooltip } from '../state/itemEvents.js';
  import { useItem, useView } from '../state/register.svelte.js';
  import type { SankeyElementType, SankeyLinkProps, SankeyNodeProps, SankeyProps } from './Sankey.svelte';

  type Optional = 'node' | 'link' | 'label' | 'onclick' | 'onmouseenter' | 'onmouseleave' | 'children';
  type Own =
    'dataKey' | 'nameKey' | 'nodeWidth' | 'nodePadding' | 'linkCurvature' | 'iterations' | 'sort' | 'verticalAlign';
  type Props = Required<Pick<SankeyProps, 'data' | 'align' | Own>> & Pick<SankeyProps, Optional>;
  let {
    data,
    dataKey,
    nameKey,
    nodeWidth,
    nodePadding,
    linkCurvature,
    iterations,
    sort,
    verticalAlign,
    align,
    node,
    link,
    label,
    onclick,
    onmouseenter,
    onmouseleave,
    children,
  }: Props = $props();

  const chart = getChart('Sankey');

  const entries = $derived(
    withoutLooseLinks({ nodes: toSafeEntries(data?.nodes ?? []), links: toSafeEntries(data?.links ?? []) }),
  );
  const orZero = (value: number) => (Number.isFinite(value) ? value : 0);
  const layout = $derived.by(() => {
    const { left, top, width, height } = chart.offset;
    if (entries.nodes.length === 0 || !isPositiveNumber(width) || !isPositiveNumber(height)) {
      return { nodes: [], links: [] };
    }
    const computed = computeData({
      data: entries,
      width,
      height,
      iterations,
      nodeWidth,
      nodePadding,
      sort,
      verticalAlign,
      align,
    });
    // A circle of links has no first node, and then nothing says how far to the right the others are.
    const nodes = computed.nodes.map((node) => ({
      ...node,
      x: orZero(node.x),
      dx: orZero(node.dx) || nodeWidth,
      y: orZero(node.y),
      dy: orZero(node.dy),
    }));
    const links = computed.links.map((link) => ({
      ...link,
      sy: orZero(link.sy),
      ty: orZero(link.ty),
      dy: orZero(link.dy),
    }));
    return {
      nodes: nodes.map((node, i) => buildNodeShape(node, i, left, top)),
      links: links.map((link, i) => buildLinkShape(link, i, nodes, linkCurvature, left, top)).filter(isNotNil),
    };
  });

  const nodeOptions = $derived(typeof node === 'object' ? node : undefined);
  const nodeFill = $derived(toFillColor(nodeOptions?.fill));
  const linkOptions = $derived(typeof link === 'object' ? link : undefined);
  /** With a theme, every node gets the next of its colours, and links the one of the node they come from. */
  const looks = $derived(getIndexedLooks(chart.theme, { ...nodeOptions }));
  const getNodeLook = (index: number): RectangleProps =>
    looks ? looks(index, entries.nodes[index]).look : { fill: '#0088fe', fillOpacity: '0.8' };
  const getNodeColor = (index: number) =>
    readEntryFill(entries.nodes[index]).color ?? nodeFill ?? (getNodeLook(index).fill as string | undefined);
  /** The gradient or pattern: of the data, of `node`, or of the theme. */
  function getNodePaint(index: number) {
    const entry: unknown = entries.nodes[index];
    const ofAll = looks && !hasOwnColors(entry) ? looks(index).paint : toFillObject(nodeOptions?.fill);
    return readEntryFill(entry).fillObject ?? ofAll;
  }
  function getLinkLook({ index, payload }: SankeyLinkShape): SvgProps<SVGPathElement> {
    if (!looks) return { stroke: '#333', strokeOpacity: '0.2' };
    if (hasOwnColors(entries.links[index])) return { strokeOpacity: THEMED_LINK_STROKE_OPACITY };
    const source = layout.nodes.findIndex((node) => node.payload === payload.source);
    const { fill, stroke } = getNodeLook(source);
    return { stroke: fill ?? stroke, strokeOpacity: THEMED_LINK_STROKE_OPACITY };
  }
  // The look comes from the chart, then from `node` and `link`, then from the data. The place is always the calculated one.
  const nodes = $derived(
    layout.nodes.map(
      (shape) =>
        ({
          ...(looks && getNodeLook(shape.index)),
          ...getEntryAttributes(entries.nodes[shape.index]),
          ...shape,
        }) as SankeyNodeProps,
    ),
  );
  const links = $derived(
    layout.links.map(
      (shape) => ({ ...(looks && getLinkLook(shape)), ...getLinkAttributes(shape.index), ...shape }) as SankeyLinkProps,
    ),
  );
  function getLinkAttributes(index: number) {
    const { target: _, ...attributes } = getEntryAttributes(entries.links[index]) ?? {};
    return attributes;
  }

  const nameOf = (entry: unknown) => String(getValueByDataKey(entry, nameKey, ''));
  /** For the tooltip only. A node or link without such a field shows what gives it its size. */
  const valueOf = (entry: { value: unknown }): unknown =>
    getValueByDataKey(entry as object, dataKey as never, entry.value);
  const tooltipEntries = $derived({
    ...Object.fromEntries(
      nodes.map((shape, i) => [
        `node-${i}`,
        {
          payload: shape.payload,
          name: nameOf(shape.payload),
          value: valueOf(shape.payload),
          color: getEntryColor(entries.nodes[i], nodeFill ?? (looks && shape.fill), undefined),
        },
      ]),
    ),
    ...Object.fromEntries(
      links.map(({ index, payload, stroke }) => [
        `link-${index}`,
        {
          payload,
          name: `${nameOf(payload.source)} - ${nameOf(payload.target)}`,
          value: valueOf(payload),
          color: (entries.links[index]?.stroke ?? linkOptions?.stroke ?? (looks && stroke)) as string | undefined,
        },
      ]),
    ),
  });
  const positions = $derived(
    new Map<string, Coordinate>([
      ...nodes.map((shape, i): [string, Coordinate] => [`node-${i}`, getSankeyNodeCenter(shape)]),
      ...links.map((shape): [string, Coordinate] => [`link-${shape.index}`, getSankeyLinkCenter(shape)]),
    ]),
  );

  const item = useItem<GraphicalItemSettings>('sankey', {
    settings: (id) => ({ id, data: undefined, dataKey: 'value', hide: false }),
    tooltip: (id): TooltipPayloadConfiguration => ({
      dataDefinedOnItem: tooltipEntries,
      getPosition: (index) => positions.get(index),
      indexes: [...positions.keys()],
      settings: {
        dataKey: 'value',
        nameKey: 'name',
        name: undefined,
        hide: false,
        type: undefined,
        unit: '',
        graphicalItemId: id,
      },
    }),
  });
  useView(item.id, () => DefaultZIndexes.area, diagram);

  const target = (index: string) => ({ id: item.id, index, dataKey: 'value', coordinate: positions.get(index) });
  function listeners(type: SankeyElementType, shape: SankeyNodeProps | SankeyLinkProps) {
    const name = `${type}-${shape.index}`;
    const itemTooltip: ItemTooltip = {
      id: () => item.id,
      enter: () => chart.tooltip.enterItem(target(name)),
      leave: () => chart.tooltip.leaveItem(),
      click: () => chart.tooltip.clickItem(target(name)),
    };
    const handlers: Record<string, unknown> = {};
    for (const [event, handler] of Object.entries({ onclick, onmouseenter, onmouseleave })) {
      if (handler) handlers[event] = (_: unknown, __: number, event: MouseEvent) => handler(shape, type, event);
    }
    return bindItemEvents(handlers as never, itemTooltip, shape, shape.index, name);
  }

  setSeries({
    name: 'Sankey',
    get id() {
      return item.id;
    },
    labels: () =>
      nodes.map(({ x, y, width, height, payload, fill }, index) => ({
        value: nameOf(payload),
        payload,
        viewBox: { x, y, width, height },
        fill: fill ?? nodeFill ?? (looks ? undefined : '#0088fe'),
        index,
      })),
    clip: () => undefined,
  });
  /** On a node there is no room for its name. The themes of Recharts, which name no shapes, write it there anyway. */
  const labelProps = $derived(
    label === true && looks && chart.theme?.shape
      ? { position: 'right' as const, offset: 6, fill: chart.theme?.typography?.color }
      : toLabelListProps(label),
  );
</script>

<g {...{ [MARKER]: item.id }}>
  {#if labelProps}<LabelList pointerEvents="none" {...labelProps} />{/if}
  {@render children?.()}
</g>

{#snippet diagram()}
  <g class="recharts-layer recharts-sankey-links">
    {#each links as shape (shape.index)}
      <g class="recharts-layer" {...listeners('link', shape)}>
        {#if typeof link === 'function'}
          {@render link(shape)}
        {:else}
          <path
            fill="none"
            {...toSvgAttributes(getLinkLook(shape))}
            stroke-width={shape.linkWidth}
            {...toSvgAttributes(linkOptions ?? {})}
            {...toSvgAttributes(getLinkAttributes(shape.index))}
            style={toStyleString(linkOptions?.style)}
            class={['recharts-sankey-link', linkOptions?.class]}
            d={getSankeyLinkPath(shape)}
          />
        {/if}
      </g>
    {/each}
  </g>
  <g class="recharts-layer recharts-sankey-nodes">
    {#each nodes as shape (shape.index)}
      <g class="recharts-layer" {...listeners('node', shape)}>
        {#if typeof node === 'function'}
          {@render node(shape)}
        {:else}
          <Paint fill={getNodePaint(shape.index)} color={getNodeColor(shape.index)} bounds={shape}>
            {#snippet children(paint)}
              <Rectangle
                {...getNodeLook(shape.index)}
                {...nodeOptions}
                {...getEntryAttributes(entries.nodes[shape.index])}
                fill={paint}
                x={shape.x}
                y={shape.y}
                width={shape.width}
                height={shape.height}
                class={['recharts-sankey-node', nodeOptions?.class]}
              />
            {/snippet}
          </Paint>
        {/if}
      </g>
    {/each}
  </g>
{/snippet}
