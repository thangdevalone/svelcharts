<!-- Ported from Recharts 3.11.3 (MIT), commit c4491f1: src/component/DefaultLegendContent.tsx -->
<script lang="ts" module>
  import type { Formatter, LegendPayload } from '../core/component/DefaultLegendContent.js';
  import type { StyleObject } from '../core/util/style.js';
  import type { CartesianLayout, LegendType } from '../core/util/types.js';

  import type { ItemEventHandler, ItemEventProps } from '../state/itemEvents.js';

  export type { LegendPayload };

  export interface DefaultLegendContentProps extends ItemEventProps<LegendPayload> {
    payload?: ReadonlyArray<LegendPayload>;
    layout?: CartesianLayout;
    align?: 'left' | 'center' | 'right';
    /** Where the legend is. For your own content: the list itself looks the same everywhere. */
    verticalAlign?: 'top' | 'middle' | 'bottom';
    iconSize?: number;
    /** One icon for all entries, instead of the `legendType` of each series. */
    iconType?: LegendType;
    /** Colour of hidden series. */
    inactiveColor?: string;
    /** Returns the text of an entry. */
    formatter?: Formatter;
    labelStyle?: StyleObject;
    /** Any other handler of an entry, such as `ondblclick`, receives the same. */
    onclick?: ItemEventHandler<LegendPayload>;
  }
</script>

<script lang="ts">
  import { toStyleString } from '../core/util/style.js';
  import { bindTickEvents } from '../cartesian/tickEvents.js';
  import Surface from '../container/Surface.svelte';
  import LegendIcon from './LegendIcon.svelte';
  import { findChart } from '../state/ChartState.svelte.js';

  let {
    payload = [],
    layout = 'horizontal',
    align = 'center',
    iconSize = 14,
    iconType,
    inactiveColor = '#ccc',
    formatter,
    labelStyle,
    ...others
  }: DefaultLegendContentProps = $props();

  const chart = findChart();
  const typography = $derived(chart?.theme?.typography as StyleObject | undefined);
  const themeStyle = $derived(chart?.theme?.legend?.labelStyle as StyleObject | undefined);

  const itemStyle = $derived(
    `display:${layout === 'horizontal' ? 'inline-block' : 'block'};margin-right:10px;white-space:nowrap`,
  );
  const textOf = (entry: LegendPayload, i: number) => {
    const format = entry.formatter ?? formatter;
    return format ? format(entry.value, entry, i) : entry.value;
  };
</script>

{#if payload.length > 0}
  <ul class="recharts-default-legend" style="padding:0;margin:0;text-align:{layout === 'horizontal' ? align : 'left'}">
    {#each payload as entry, i (i)}
      {#if entry.type !== 'none'}
        <li
          class={['recharts-legend-item', `legend-item-${i}`, { inactive: entry.inactive }]}
          style={itemStyle}
          {...bindTickEvents(others, entry, i)}
        >
          <Surface
            width={iconSize}
            height={iconSize}
            viewBox={{ x: 0, y: 0, width: 32, height: 32 }}
            style="display:inline-block;vertical-align:middle;margin-right:4px"
            aria-hidden="true"
          >
            <LegendIcon {entry} type={iconType ?? entry.type} {inactiveColor} />
          </Surface><span
            class="recharts-legend-item-text"
            style={toStyleString({
              ...typography,
              color: entry.color ?? typography?.color,
              whiteSpace: 'normal',
              overflowWrap: 'break-word',
              ...themeStyle,
              ...labelStyle,
              ...(entry.inactive ? { color: inactiveColor } : undefined),
            })}
          >
            {textOf(entry, i)}
          </span>
        </li>
      {/if}
    {/each}
  </ul>
{/if}
