<!-- Ported from Recharts 3.11.3 (MIT), commit c4491f1: src/chart/Treemap.tsx -->
<script lang="ts" module>
  import type { Fill } from '../fill/fills.js';
  import type { Snippet } from 'svelte';
  import type { AnimationProps } from '../animation/ItemsAnimation.svelte.js';
  import type { LabelListProp } from '../component/LabelList.svelte';
  import type { TreemapDataType, TreemapNode } from '../core/chart/Treemap.js';
  import type { DataKey } from '../core/util/types.js';
  import type { DiagramProps } from './chartProps.js';

  export type { TreemapDataType, TreemapNode };
  export type TreemapNodeHandler = (node: TreemapNode, event: MouseEvent) => void;

  export interface TreemapProps extends Omit<DiagramProps, 'fill'>, AnimationProps {
    /** A tree: entries with `children`. */
    data?: ReadonlyArray<TreemapDataType>;
    /** Which value gives the area of a tile that has no children. */
    dataKey?: DataKey<any>; // eslint-disable-line @typescript-eslint/no-explicit-any
    nameKey?: DataKey<any>; // eslint-disable-line @typescript-eslint/no-explicit-any
    /** The shape that tiles should come close to: width divided by height. */
    aspectRatio?: number;
    /** `'nest'` shows one level at a time. A click opens a tile, and the names below lead back. */
    type?: 'flat' | 'nest';
    /** Space between a tile and its children. */
    nodeInset?: number;
    /** Space between neighbouring tiles. */
    nodeGap?: number;
    /** Colours of the first level, in turn. */
    colorPanel?: ReadonlyArray<string>;
    /** Colour of all tiles whose data has no `fill`. */
    fill?: Fill;
    stroke?: string;
    /** Draws a tile. */
    content?: Snippet<[TreemapNode]>;
    /** By default the names, where they fit. False hides them, an object or a snippet changes them. */
    label?: LabelListProp;
    /** Draws an entry of the way back, with `type="nest"`. */
    nestIndexContent?: Snippet<[node: TreemapNode, index: number]>;
    onclick?: TreemapNodeHandler;
    onmouseenter?: TreemapNodeHandler;
    onmouseleave?: TreemapNodeHandler;
  }
</script>

<script lang="ts">
  import { get } from '../core/util/get.js';
  import type { ChartOptions } from '../state/ChartState.svelte.js';
  import { toStyleString } from '../core/util/style.js';
  import { findTheme } from '../theme/context.js';
  import ChartRoot from './ChartRoot.svelte';
  import TreemapNodes from './TreemapNodes.svelte';

  let {
    data,
    dataKey = 'value',
    nameKey = 'name',
    aspectRatio = 0.5 * (1 + Math.sqrt(5)),
    type = 'flat',
    nodeInset = 0,
    nodeGap = 0,
    colorPanel,
    fill,
    stroke,
    content,
    label,
    nestIndexContent,
    onclick,
    onmouseenter,
    onmouseleave,
    isAnimationActive = 'auto',
    animationBegin = 0,
    animationDuration = 600,
    animationEasing = 'ease-out',
    onAnimationStart,
    onAnimationEnd,
    margin = { top: 0, right: 0, bottom: 0, left: 0 },
    svgRef = $bindable(null),
    theme: ownTheme,
    children,
    ...others
  }: TreemapProps = $props();

  const themeAround = findTheme();
  const theme = $derived(ownTheme === undefined ? themeAround?.() : ownTheme);
  const boxStyle = $derived(
    toStyleString({
      cursor: 'pointer',
      display: 'inline-block',
      padding: '0 7px',
      marginRight: 3,
      border: 0,
      font: 'inherit',
      ...(theme?.graphicalItems ? { background: 'none' } : { background: '#000', color: '#fff' }),
      ...theme?.typography,
    }),
  );

  const options: ChartOptions = {
    chartName: 'Treemap',
    defaultTooltipEventType: 'item',
    validateTooltipEventTypes: ['item'],
    tooltipPayloadSearcher: (root, index) => (root && index ? get(root, index) : undefined),
  };

  const footerHeight = $derived(type === 'nest' ? 30 : 0);
  // The nodes that were opened. They belong to the data they were opened in.
  let opened = $state.raw<{ data: unknown; nodes: readonly TreemapNode[] }>({ data: undefined, nodes: [] });
  const path = $derived(opened.data === data ? opened.nodes : []);
  const nameOf = (node: TreemapNode | undefined) => {
    const name: unknown = node && (typeof nameKey === 'string' ? node[nameKey] : node.name);
    return typeof name === 'string' ? name : 'root';
  };
</script>

{#snippet wayBack()}
  <div class="recharts-treemap-nest-index-wrapper" style="margin-top:8px;text-align:center">
    {#each [undefined, ...path] as node, i (i)}
      <button
        type="button"
        class="recharts-treemap-nest-index-box"
        style={boxStyle}
        onclick={() => (opened = { data, nodes: path.slice(0, i) })}
      >
        {#if nestIndexContent}
          {@render nestIndexContent(node ?? ({ name: 'root', children: data } as unknown as TreemapNode), i)}
        {:else}
          {nameOf(node)}
        {/if}
      </button>
    {/each}
  </div>
{/snippet}

<ChartRoot
  {...others}
  {theme}
  {options}
  {margin}
  {footerHeight}
  footer={type === 'nest' ? wayBack : undefined}
  bind:svgRef
>
  <TreemapNodes
    attributes={others}
    {data}
    {dataKey}
    {nameKey}
    {aspectRatio}
    {type}
    {nodeInset}
    {nodeGap}
    {colorPanel}
    {fill}
    {stroke}
    {content}
    {label}
    {onclick}
    {onmouseenter}
    {onmouseleave}
    {isAnimationActive}
    {animationBegin}
    {animationDuration}
    {animationEasing}
    {onAnimationStart}
    {onAnimationEnd}
    {footerHeight}
    parent={path.at(-1)}
    onopen={(node) => (opened = { data, nodes: [...path, node] })}
    {children}
  />
</ChartRoot>
