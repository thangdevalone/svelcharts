<!-- Ported from Recharts 3.11.3 (MIT), commit c4491f1: src/chart/Sankey.tsx -->
<script lang="ts" module>
  import type { Fill } from '../fill/fills.js';
  import type { Snippet } from 'svelte';
  import type { LabelListProp } from '../component/LabelList.svelte';
  import type { SankeyData, SankeyLinkShape, SankeyNodeShape, SankeyVerticalAlign } from '../core/chart/Sankey.js';
  import type { DataKey } from '../core/util/types.js';
  import type { RectangleProps } from '../shape/Rectangle.svelte';
  import type { SvgProps } from '../types.js';
  import type { DiagramProps } from './chartProps.js';

  export type { SankeyData };
  /** What a `node` snippet receives: place and look of the node, and the node itself as `payload`. */
  export type SankeyNodeProps = SankeyNodeShape & { fill?: string; stroke?: string };
  /** What a `link` snippet receives: the ends of the link and the points that bend it. */
  export type SankeyLinkProps = SankeyLinkShape & { stroke?: string };
  export type SankeyElementType = 'node' | 'link';
  export type SankeyHandler = (
    item: SankeyNodeProps | SankeyLinkProps,
    type: SankeyElementType,
    event: MouseEvent,
  ) => void;

  export interface SankeyProps extends DiagramProps {
    /** `nodes`, and `links` whose `source` and `target` are positions in that list. */
    data: SankeyData;
    /** Which value of a link the tooltip shows. The width of a link is always its `value`. */
    dataKey?: DataKey<any>; // eslint-disable-line @typescript-eslint/no-explicit-any
    /** Where the nodes have their name. */
    nameKey?: DataKey<any>; // eslint-disable-line @typescript-eslint/no-explicit-any
    nodeWidth?: number;
    /** Space between nodes of the same column. */
    nodePadding?: number;
    /** How much the links bend: 0 is straight. */
    linkCurvature?: number;
    /** How often to improve the places of the nodes. */
    iterations?: number;
    /** Changes the order in a column so that links cross less. */
    sort?: boolean;
    /** `'justify'` spreads the nodes of a column over the height. */
    verticalAlign?: SankeyVerticalAlign;
    /** `'justify'` puts nodes without outgoing links into the last column. */
    align?: 'left' | 'justify';
    /** An object sets attributes of the nodes, a snippet draws them. */
    node?: (Omit<RectangleProps, 'fill'> & { fill?: Fill }) | Snippet<[SankeyNodeProps]>;
    /** An object sets attributes of the links, a snippet draws them. */
    link?: SvgProps<SVGPathElement> | Snippet<[SankeyLinkProps]>;
    /** `true` writes the names on the nodes. More options: `<LabelList>`. */
    label?: LabelListProp;
    onclick?: SankeyHandler;
    onmouseenter?: SankeyHandler;
    onmouseleave?: SankeyHandler;
  }
</script>

<script lang="ts">
  import { get } from '../core/util/get.js';
  import type { ChartOptions } from '../state/ChartState.svelte.js';
  import ChartRoot from './ChartRoot.svelte';
  import SankeyDiagram from './SankeyDiagram.svelte';

  let {
    data,
    dataKey = 'value',
    nameKey = 'name',
    nodeWidth = 10,
    nodePadding = 10,
    linkCurvature = 0.5,
    iterations = 32,
    sort = true,
    verticalAlign = 'justify',
    align = 'justify',
    node,
    link,
    label = false,
    onclick,
    onmouseenter,
    onmouseleave,
    svgRef = $bindable(null),
    children,
    ...others
  }: SankeyProps = $props();

  const options: ChartOptions = {
    chartName: 'Sankey',
    defaultTooltipEventType: 'item',
    validateTooltipEventTypes: ['item'],
    // An index is `node-1` or `link-0`.
    tooltipPayloadSearcher: (entries, index) => (entries && index ? get(entries, index) : undefined),
  };
</script>

<ChartRoot {...others} {options} bind:svgRef>
  <SankeyDiagram
    {data}
    {dataKey}
    {nameKey}
    {nodeWidth}
    {nodePadding}
    {linkCurvature}
    {iterations}
    {sort}
    {verticalAlign}
    {align}
    {node}
    {link}
    {label}
    {onclick}
    {onmouseenter}
    {onmouseleave}
    {children}
  />
</ChartRoot>
