<!-- Ported from Recharts 3.11.3 (MIT), commit c4491f1: src/chart/Treemap.tsx. Not public: Treemap uses it. -->
<svelte:options namespace="svg" />

<script lang="ts">
  import { ItemsAnimation } from '../animation/ItemsAnimation.svelte.js';
  import { getEntryAttributes } from '../cartesian/entryAttributes.js';
  import { setSeries, toTrapezoid } from '../component/labelContext.js';
  import LabelList, { toLabelListProps } from '../component/LabelList.svelte';
  import LabelText from '../component/LabelText.svelte';
  import type { AnimationInterpolateFn } from '../core/animation/AnimatedItems.js';
  import { computeTreemap, flattenTreemap, getTileFill } from '../core/chart/Treemap.js';
  import { hasOwnColors } from '../core/theme/dataEntryStyles.js';
  import type { GraphicalItemSettings } from '../core/state/graphicalItemsSlice.js';
  import type { TooltipPayloadConfiguration } from '../core/state/tooltipSlice.js';
  import { readEntryFill } from '../core/fill/fillDefinitions.js';
  import { interpolate } from '../core/util/DataUtils.js';
  import { getStringSize } from '../core/util/DOMUtils.js';
  import { svgPropertiesNoEvents } from '../core/util/svgPropertiesNoEvents.js';
  import { createTextEstimator } from '../core/util/textMeasurer.js';
  import type { CartesianLayout } from '../core/util/types.js';
  import { DefaultZIndexes } from '../core/zIndex/DefaultZIndexes.js';
  import Paint from '../fill/Paint.svelte';
  import { getEntryFill, toFillColor, toFillObject } from '../fill/paints.js';
  import { getIndexedLooks, getPageBackground } from '../theme/looks.js';
  import Polygon from '../shape/Polygon.svelte';
  import Rectangle, { type RectangleProps } from '../shape/Rectangle.svelte';
  import { getChart } from '../state/ChartState.svelte.js';
  import { MARKER } from '../state/documentOrder.js';
  import { bindItemEvents, type ItemTooltip } from '../state/itemEvents.js';
  import { useItem, useView } from '../state/register.svelte.js';
  import type { TreemapNode, TreemapProps } from './Treemap.svelte';

  type Given =
    | 'dataKey'
    | 'nameKey'
    | 'aspectRatio'
    | 'type'
    | 'nodeInset'
    | 'nodeGap'
    | 'isAnimationActive'
    | 'animationBegin'
    | 'animationDuration'
    | 'animationEasing';
  interface Props extends Required<Pick<TreemapProps, Given>>, Omit<TreemapProps, Given> {
    /** Attributes of the chart that the tiles take over. */
    attributes: object;
    footerHeight: number;
    /** The node whose children are shown, once one was opened. */
    parent: TreemapNode | undefined;
    onopen: (node: TreemapNode) => void;
  }
  let {
    attributes,
    data,
    dataKey,
    nameKey,
    aspectRatio,
    type,
    nodeInset,
    nodeGap,
    colorPanel,
    fill: ownFill,
    stroke,
    content,
    label,
    onclick,
    onmouseenter,
    onmouseleave,
    isAnimationActive,
    animationBegin,
    animationDuration,
    animationEasing,
    onAnimationStart,
    onAnimationEnd,
    footerHeight,
    parent,
    onopen,
    children,
  }: Props = $props();

  const fill = $derived(toFillColor(ownFill));
  const chart = getChart('Treemap');

  /** With a theme, every tile of the first level gets the next of its colours, and those inside of it get the same. */
  const looks = $derived(getIndexedLooks(chart.theme, { fill: ownFill, stroke }));
  const hasColor = (entry: unknown) => hasOwnColors({ fill, stroke }) || hasOwnColors(entry);
  const branchOf = (node: TreemapNode) => /^children\[(\d+)\]/.exec(node.tooltipIndex ?? '')?.[1];
  function getTileLook(node: TreemapNode): RectangleProps {
    if (!looks) return { fill: getTileFill(node, colorPanel), stroke: '#fff' };
    const own = colorPanel?.length ? getTileFill(node, colorPanel) : undefined;
    if (hasColor(node)) return { fill: own };
    const branch = branchOf(node);
    // The tile around all others stays empty, so that gaps show what is behind the chart.
    if (branch === undefined) return { fill: own ?? 'none', stroke: 'none' };
    const { look } = looks(Number(branch));
    return { fill: own ?? look.fill, stroke: getPageBackground(chart.theme) ?? look.stroke };
  }
  const colorOf = (node: TreemapNode) =>
    readEntryFill(node).color ?? fill ?? (getTileLook(node).fill as string | undefined);

  /** The gradient or pattern: of the tile, of the chart, or of its part of the theme. */
  function getTilePaint(node: TreemapNode) {
    const branch = branchOf(node);
    const isThemed = looks && branch !== undefined && !hasColor(node);
    return getEntryFill(node, isThemed ? looks(Number(branch)).paint : toFillObject(ownFill));
  }

  const item = useItem<GraphicalItemSettings>('treemap', {
    settings: (id) => ({ id, data: undefined, dataKey, hide: false }),
    geometry: () =>
      computeTreemap({
        parent: parent ?? { children: data },
        width: chart.width,
        height: chart.height - footerHeight,
        dataKey,
        nameKey,
        aspectRatio,
        nodeInset,
        nodeGap,
      }),
    tooltip: (id): TooltipPayloadConfiguration => ({
      dataDefinedOnItem: root,
      getPosition: (index) => positions.get(index),
      indexes: [...positions.keys()],
      getEntryColor: looks && ((node) => (node ? colorOf(node as TreemapNode) : undefined)),
      settings: {
        stroke,
        strokeWidth: undefined,
        fill,
        dataKey,
        nameKey,
        name: undefined,
        hide: false,
        type: undefined,
        color: fill,
        unit: '',
        graphicalItemId: id,
      },
    }),
  });
  useView(item.id, () => DefaultZIndexes.area, tiles);

  const root = $derived(item.geometry as TreemapNode);
  const nodes = $derived(flattenTreemap(root, type === 'nest' ? 1 : undefined));
  const centerOf = ({ x, y, width, height }: TreemapNode) => ({ x: x + width / 2, y: y + height / 2 });
  /** Middle of every tile that the arrow keys go through: those that nothing covers. */
  const positions = $derived(
    new Map(
      nodes
        .filter((node) => node.depth > 0 && (type === 'nest' || !node.children?.length) && node.value > 0)
        .map((node) => [node.tooltipIndex ?? '', centerOf(node)]),
    ),
  );

  /**
   * Tiles that were there before move to their new place. New ones appear in theirs, one after the other: in Recharts
   * they slide over each other from the left.
   */
  const move: AnimationInterpolateFn<TreemapNode, CartesianLayout> = (items, progress) =>
    (items ?? []).flatMap((item, i, { length }) => {
      if (item.status === 'removed') return [];
      const { next } = item;
      if (item.status === 'added') {
        const share = Math.min(Math.max((progress - (i / length) * 0.5) / 0.5, 0), 1);
        return [{ ...next, appeared: share }];
      }
      const { prev } = item;
      return [
        {
          ...next,
          x: interpolate(prev.x, next.x, progress),
          y: interpolate(prev.y, next.y, progress),
          width: interpolate(prev.width, next.width, progress),
          height: interpolate(prev.height, next.height, progress),
        },
      ];
    });
  const animation = new ItemsAnimation<TreemapNode, CartesianLayout>({
    items: () => nodes,
    layout: () => chart.layout,
    isSameShape: (a, b) => a.x === b.x && a.y === b.y && a.width === b.width && a.height === b.height,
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
    matchBy: () => (node) => `${parent?.tooltipIndex ?? ''}/${node.depth}/${node.tooltipIndex}`,
    interpolate: () => move,
    isTooMuch: () => nodes.length > 1000,
    skipEntrance: chart.isHydrating,
  });

  function getEntrance(node: TreemapNode) {
    const share = node.appeared;
    if (typeof share !== 'number' || share === 1) return undefined;
    const { x, y } = centerOf(node);
    const scale = 0.94 + 0.06 * share;
    return { opacity: share, transform: `translate(${x * (1 - scale)} ${y * (1 - scale)}) scale(${scale})` };
  }

  const own = $derived.by(() => {
    const result: Record<string, unknown> = { ...svgPropertiesNoEvents(attributes) };
    if (fill !== undefined) result.fill = fill;
    if (stroke !== undefined) result.stroke = stroke;
    for (const name of ['tabIndex', 'role', 'id']) delete result[name];
    return result as RectangleProps;
  });

  const target = (node: TreemapNode) => ({
    id: item.id,
    index: node.tooltipIndex ?? '',
    dataKey,
    coordinate: centerOf(node),
  });
  const itemTooltip: ItemTooltip = {
    id: () => item.id,
    enter: (node) => chart.tooltip.enterItem(target(node)),
    leave: () => chart.tooltip.leaveItem(),
    click: (node) => chart.tooltip.clickItem(target(node)),
  };
  function listeners(node: TreemapNode, index: number) {
    const canOpen = type === 'nest' && node.depth > 0 && node.children?.length;
    // Tiles below others only have a tooltip, as in Recharts.
    const isListening = type === 'nest' || !node.children?.length;
    const handlers: Record<string, (node: TreemapNode, index: number, event: MouseEvent) => void> = {
      onclick(node, _, event) {
        if (isListening) onclick?.(node, event);
        if (canOpen) onopen(node);
      },
    };
    if (isListening && onmouseenter) handlers.onmouseenter = (node, _, event) => onmouseenter(node, event);
    if (isListening && onmouseleave) handlers.onmouseleave = (node, _, event) => onmouseleave(node, event);
    return bindItemEvents(handlers as never, itemTooltip, node, index, node.tooltipIndex ?? '');
  }

  const textColor = $derived(chart.theme?.typography?.fill ?? chart.theme?.typography?.color);
  const isLabelled = $derived((label == null || label === true) && !content);
  function hasRoom({ name, width, height, depth }: TreemapNode): boolean {
    if (!isLabelled || depth === 0 || animation.isAnimating || width <= 20 || height <= 20) return false;
    // On the server and in the first render that has to match it, text cannot be measured.
    const size = chart.live ? getStringSize(name) : createTextEstimator().size(name);
    return size.width < width && size.height < height;
  }

  setSeries({
    name: 'Treemap',
    isFilled: true,
    get id() {
      return item.id;
    },
    labels: () =>
      animation.isAnimating
        ? undefined
        : nodes
            .filter((node) => node.depth > 0)
            .map((node, index) => ({
              value: node.name,
              payload: node,
              viewBox: toTrapezoid({ x: node.x, y: node.y, width: node.width, height: node.height }),
              fill: colorOf(node),
              index,
            })),
    clip: () => undefined,
  });
  const labelProps = $derived(label === true ? undefined : toLabelListProps(label));
</script>

<g {...{ [MARKER]: item.id }}>
  {#if labelProps}<LabelList pointerEvents="none" {...labelProps} />{/if}
  {@render children?.()}
</g>

{#snippet tiles()}
  <g class="recharts-layer recharts-treemap">
    {#each animation.shown as node, index (index)}
      <g class="recharts-layer recharts-treemap-depth-{node.depth}" {...getEntrance(node)} {...listeners(node, index)}>
        {#if content}
          {@render content({ ...own, ...node, root } as unknown as TreemapNode)}
        {:else}
          <Paint fill={getTilePaint(node)} color={colorOf(node)} bounds={node}>
            {#snippet children(paint)}
              <Rectangle
                {...getTileLook(node)}
                {...own}
                {...getEntryAttributes(node)}
                fill={paint}
                x={node.x}
                y={node.y}
                width={node.width}
                height={node.height}
              />
            {/snippet}
          </Paint>
          {#if type === 'nest' && node.depth > 0 && node.children && node.width > 10 && node.height > 10}
            {const middle = $derived(node.y + node.height / 2)}
            <Polygon
              points={[
                { x: node.x + 2, y: middle },
                { x: node.x + 6, y: middle + 3 },
                { x: node.x + 2, y: middle + 6 },
              ]}
            />
          {/if}
        {/if}
        {#if hasRoom(node)}
          <LabelText
            value={node.name}
            viewBox={{ x: node.x, y: node.y, width: node.width, height: node.height }}
            position="insideLeft"
            offset={8}
            fontSize={chart.theme?.typography?.fontSize ?? 14}
            fill={looks ? getPageBackground(chart.theme) : (textColor ?? '#000')}
            pointerEvents="none"
          />
        {/if}
      </g>
    {/each}
  </g>
{/snippet}
