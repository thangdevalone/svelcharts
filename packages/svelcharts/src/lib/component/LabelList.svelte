<!-- Ported from Recharts 3.11.3 (MIT), commit c4491f1: src/component/LabelList.tsx -->
<svelte:options namespace="svg" />

<script lang="ts" module>
  import type { Snippet } from 'svelte';
  import type { DataKey } from '../core/util/types.js';
  import type { LabelContentProps, LabelProps, LabelValue } from './Label.svelte';

  export interface LabelListProps extends Omit<LabelProps, 'value' | 'viewBox' | 'parentViewBox' | 'ref'> {
    /** Which value of a data entry to write. By default the one that the shape stands for. */
    dataKey?: DataKey<any>; // eslint-disable-line @typescript-eslint/no-explicit-any
    /** Calculates the text from the shape's value and its data entry. */
    valueAccessor?: (entry: { value: unknown; payload: unknown }, index: number) => LabelValue;
  }
  /** `true` writes the values. An object sets attributes of the `<LabelList>`, a snippet draws the labels. */
  export type LabelListProp = boolean | LabelListProps | Snippet<[LabelContentProps]>;

  export function toLabelListProps(label: LabelListProp | undefined): LabelListProps | undefined {
    if (typeof label === 'function') return { content: label };
    if (typeof label === 'object' && label !== null) return label;
    return label ? {} : undefined;
  }
</script>

<script lang="ts">
  import { getValueByDataKey } from '../core/util/ChartUtils.js';
  import { DefaultZIndexes } from '../core/zIndex/DefaultZIndexes.js';
  import { getChart } from '../state/ChartState.svelte.js';
  import { isClippedAway, type ClipRect } from '../state/clip.js';
  import { MARKER } from '../state/documentOrder.js';
  import { useView } from '../state/register.svelte.js';
  import { getLabelFill, getLabelLook } from '../theme/looks.js';
  import { getSeries, setLabelLayer, type LabelEntry } from './labelContext.js';
  import LabelText from './LabelText.svelte';

  let { id, dataKey, valueAccessor, fill, zIndex = DefaultZIndexes.label, ...others }: LabelListProps = $props();

  const uid = $props.id();
  const series = getSeries('LabelList');
  setLabelLayer({ owner: uid, zIndex: () => zIndex });
  useView(uid, () => zIndex, list);
  const chart = getChart('LabelList');
  const { labelText: Writer = LabelText } = chart.options;

  const entries = $derived.by(() => {
    const area = series.clip()?.area;
    return series.labels()?.filter((entry) => !area || !isClippedAway(entry.viewBox as ClipRect, area));
  });

  function lookOf(entry: LabelEntry) {
    const own = { fill, style: others.style, background: others.background };
    const { theme } = chart;
    if (!theme || !chart.isThemed) return { ...own, fill: fill ?? entry.fill };
    const look = getLabelLook(series.themeOf?.(entry.index) ?? series.theme, own);
    const color = getLabelFill(
      theme,
      others.position,
      'cx' in entry.viewBox,
      series.isFilled ?? false,
      entry.shape ?? { fill: entry.fill },
      Boolean(others.halo || (look?.background ?? others.background)),
    );
    return { ...own, ...look, fill: look?.fill ?? fill ?? color };
  }

  function valueOf(entry: LabelEntry): LabelValue {
    if (dataKey != null) return getValueByDataKey(entry.payload, dataKey) as LabelValue;
    if (valueAccessor) return valueAccessor(entry, entry.index);
    const value: unknown = Array.isArray(entry.value) ? entry.value.at(-1) : entry.value;
    return ['string', 'number', 'boolean'].includes(typeof value) ? (value as LabelValue) : undefined;
  }
</script>

<g {...{ [MARKER]: uid }}></g>

{#snippet list()}
  {#if entries?.length}
    <g class="recharts-layer recharts-label-list">
      {#each entries as entry (entry.index)}
        <Writer
          width={'width' in entry.viewBox ? entry.viewBox.width : undefined}
          {...others}
          id={id == null ? undefined : `${id}-${entry.index}`}
          {...lookOf(entry)}
          value={valueOf(entry)}
          viewBox={entry.viewBox}
          parentViewBox={entry.parentViewBox}
          index={entry.index}
        />
      {/each}
    </g>
  {/if}
{/snippet}
