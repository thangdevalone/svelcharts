<!-- Funnel, treemap, sankey and sunburst, chosen by props. -->
<script lang="ts" module>
  import type { FunnelShapeProps, SankeyData, SunburstData } from 'svelcharts-src/index.js';

  export type DiagramKind = 'funnel' | 'treemap' | 'nest' | 'sankey' | 'sunburst';
  export interface DiagramAppProps {
    kind?: DiagramKind;
    /** Steps of the funnel, or the tree. */
    data?: Record<string, unknown>[];
    flows?: SankeyData;
    animate?: boolean;
    /** Gives the data to the funnel and not to its chart. */
    ownData?: boolean;
    active?: boolean | { fill: string };
    shape?: boolean;
    onclick?: (...args: unknown[]) => void;
    onmouseenter?: (...args: unknown[]) => void;
  }
</script>

<script lang="ts">
  import {
    Funnel,
    FunnelChart,
    LabelList,
    Legend,
    Sankey,
    SunburstChart,
    Tooltip,
    Treemap,
  } from 'svelcharts-src/index.js';

  let {
    kind = 'funnel',
    data = [
      { name: 'A', value: 300, fill: 'red' },
      {
        name: 'B',
        value: 200,
        children: [
          { name: 'B1', value: 150 },
          { name: 'B2', value: 50 },
        ],
      },
      { name: 'C', value: 100 },
    ],
    flows = {
      nodes: [{ name: 'A' }, { name: 'B' }, { name: 'C' }],
      links: [
        { source: 0, target: 1, value: 30 },
        { source: 0, target: 2, value: 10, stroke: 'gold' },
      ],
    },
    animate = false,
    ownData = false,
    active = false,
    shape = false,
    onclick,
    onmouseenter,
  }: DiagramAppProps = $props();

  const size = { width: 400, height: 300 };
  const motion = $derived({ isAnimationActive: animate });
</script>

{#snippet step({ x, y, index, isActive }: FunnelShapeProps)}
  <circle class="custom" data-index={index} data-active={isActive} cx={x} cy={y} r="5" />
{/snippet}

{#if kind === 'funnel'}
  <FunnelChart data={ownData ? undefined : data} {...size}>
    <Tooltip isAnimationActive={false} />
    <Legend />
    <Funnel
      data={ownData ? data : undefined}
      dataKey="value"
      label
      activeShape={active}
      shape={shape ? step : undefined}
      {onclick}
      {onmouseenter}
      {...motion}
    />
  </FunnelChart>
{:else if kind === 'treemap' || kind === 'nest'}
  <Treemap {data} {...size} type={kind === 'nest' ? 'nest' : 'flat'} {onclick} {onmouseenter} {...motion}>
    <Tooltip isAnimationActive={false} />
  </Treemap>
{:else if kind === 'sankey'}
  <Sankey data={flows} {...size} {onclick} {onmouseenter}>
    <Tooltip isAnimationActive={false} />
    <LabelList position="right" />
  </Sankey>
{:else}
  <SunburstChart data={{ name: 'all', children: data } as SunburstData} {...size} {onclick} {onmouseenter}>
    <Tooltip isAnimationActive={false} />
  </SunburstChart>
{/if}
