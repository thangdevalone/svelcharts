<!-- Ported from Recharts 3.11.3 (MIT), commit c4491f1: src/component/Dots.tsx. Not public. -->
<svelte:options namespace="svg" />

<script lang="ts">
  import { getDotSymbol } from '../core/shape/DotSymbol.js';
  import { getEntrySvgProps } from '../core/theme/dataEntryStyles.js';
  import { toSafeEntry } from '../state/safeEntry.js';
  import { isWellBehavedNumber } from '../core/util/isWellBehavedNumber.js';
  import { toStyleString, type StyleObject } from '../core/util/style.js';
  import { toSvgAttributes } from '../core/util/svgAttributes.js';
  import type { DataKey, DotType } from '../core/util/types.js';
  import Paint from '../fill/Paint.svelte';
  import { toFillColor } from '../fill/paints.js';
  import Symbols from '../shape/Symbols.svelte';
  import type { SvgProps } from '../types.js';
  import type { LineDot, LineDotProps } from './Line.svelte';

  interface Point {
    x: number | null;
    y: number | null;
    value?: unknown;
    payload?: unknown;
  }
  interface Props {
    points: readonly Point[];
    dot: LineDot;
    dataKey: DataKey<any> | undefined; // eslint-disable-line @typescript-eslint/no-explicit-any
    class: string;
    dotClass: string;
    /** Attributes that the dots take over from their series. */
    base: SvgProps<SVGPathElement>;
    clipPath?: string;
    /** What changes for an entry that has a colour of its own. */
    forEntry?: (entry: unknown) => object | undefined;
  }
  let { points, dot, dataKey, class: className, dotClass, base, clipPath, forEntry }: Props = $props();

  const symbol = $derived(getDotSymbol(dot as DotType));
  const own = $derived((typeof dot === 'object' ? dot : {}) as Record<string, unknown>);
  const shared = $derived<Record<string, unknown>>({ r: 3, ...base, id: undefined, fillOpacity: 1, ...own });
  const color = $derived(toFillColor(shared.fill) ?? (base.fill as string | undefined));
  const size = $derived(2 * Number(shared.r));
  const attributes = $derived(toSvgAttributes(shared));
  const style = $derived(toStyleString(shared.style as StyleObject | string | undefined));

  /** Attributes in the data itself, such as `fill`, override those of the series. */
  function ownAttributes(payload: unknown): Record<string, unknown> | undefined {
    const props = getEntrySvgProps(toSafeEntry(payload));
    // A field called "name" is far more likely to be the category than an attribute.
    delete props.name;
    // The data wins over the series, and the dot option over what a theme says.
    for (const _ in props) return { ...forEntry?.(payload), ...(typeof dot === 'object' ? own : undefined), ...props };
    return undefined;
  }

  const toSnippetProps = (point: Point, index: number): LineDotProps => ({
    ...(shared as Partial<LineDotProps>),
    r: shared.r as number,
    ...ownAttributes(point.payload),
    index,
    cx: point.x!,
    cy: point.y!,
    dataKey,
    value: point.value,
    payload: point.payload,
  });
</script>

{#snippet marks(paint: string | undefined)}
  {#each points as point, i (i)}
    {#if isWellBehavedNumber(point.x) && isWellBehavedNumber(point.y)}
      {#if typeof dot === 'function'}
        {@render dot(toSnippetProps(point, i))}
      {:else if symbol}
        <Symbols
          {...shared}
          fill={paint}
          {...ownAttributes(point.payload)}
          class={['recharts-dot', dotClass, own.class as string]}
          type={symbol}
          cx={point.x}
          cy={point.y}
          {size}
          sizeType="diameter"
        />
      {:else}
        <circle
          {...attributes}
          fill={paint}
          {...toSvgAttributes(ownAttributes(point.payload) ?? {})}
          {style}
          class={['recharts-dot', dotClass, own.class as string]}
          cx={point.x}
          cy={point.y}
        />
      {/if}
    {/if}
  {/each}
{/snippet}

<g class={['recharts-layer', className]} clip-path={clipPath}>
  <Paint fill={shared.fill} {color} bounds={{ width: size, height: size }} children={marks} />
</g>
