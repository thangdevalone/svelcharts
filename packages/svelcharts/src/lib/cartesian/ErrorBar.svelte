<!-- Ported from Recharts 3.11.3 (MIT), commit c4491f1: src/cartesian/ErrorBar.tsx -->
<svelte:options namespace="svg" />

<script lang="ts" module>
  import type { ErrorBarDirection } from '../core/cartesian/ErrorBar.js';
  import type { DataKey } from '../core/util/types.js';
  import type { SvgProps } from '../types.js';

  export type { ErrorBarDirection };
  export interface ErrorBarProps extends Omit<SvgProps<SVGGElement>, 'width' | 'direction' | 'children'> {
    /** The error of a data entry: a number, or `[below, above]`. */
    dataKey: DataKey<any>; // eslint-disable-line @typescript-eslint/no-explicit-any
    /** Half of the width of the lines at the ends, in pixels. */
    width?: number;
    /** Only needed for points of a scatter chart, which can have errors in both directions. */
    direction?: ErrorBarDirection;
    /** `'auto'`: animate unless the user prefers reduced motion. */
    isAnimationActive?: boolean | 'auto';
    animationBegin?: number;
    animationDuration?: number;
    /** An easing of CSS. */
    animationEasing?: string;
    zIndex?: number;
  }
</script>

<script lang="ts">
  import { untrack } from 'svelte';
  import { prefersReducedMotion } from 'svelte/motion';
  import { getSeries } from '../component/labelContext.js';
  import { getValueByDataKey } from '../core/util/ChartUtils.js';
  import { isWellBehavedNumber } from '../core/util/isWellBehavedNumber.js';
  import { toStyleString } from '../core/util/style.js';
  import { toSvgAttributes } from '../core/util/svgAttributes.js';
  import { DefaultZIndexes } from '../core/zIndex/DefaultZIndexes.js';
  import { getLook } from '../theme/looks.js';
  import { getChart } from '../state/ChartState.svelte.js';
  import { MARKER } from '../state/documentOrder.js';
  import { useExtra, useView } from '../state/register.svelte.js';

  let {
    dataKey,
    width = 5,
    direction: ownDirection,
    isAnimationActive = 'auto',
    animationBegin = 0,
    animationDuration = 400,
    animationEasing = 'ease-in-out',
    stroke,
    strokeWidth,
    zIndex,
    class: className,
    style,
    ...others
  }: ErrorBarProps = $props();

  const chart = getChart('ErrorBar');
  const series = getSeries('ErrorBar');
  if (!series.errorPoints) throw new Error(`<ErrorBar> does not work inside <${series.name}>.`);

  const direction = $derived(ownDirection ?? (chart.layout === 'horizontal' ? 'y' : 'x'));
  // The axes make room for the errors.
  const extra = useExtra('errorBar', () => ({ itemId: series.id, direction, dataKey }));
  // Right below a line, whose own layer is the same, and above bars.
  useView(extra.id, () => zIndex ?? DefaultZIndexes.line - 1, bars);

  const look = $derived(
    getLook(chart.theme, 'errorBar', { ...others, stroke, strokeWidth }, { stroke: 'black', strokeWidth: 1.5 }),
  );
  const toNumber = (value: unknown) => (value == null ? NaN : Number(value));

  const shapes = $derived.by(() => {
    const isX = direction === 'x';
    const axis = isX ? chart.axis('xAxis', series.xAxisId ?? 0) : chart.axis('yAxis', series.yAxisId ?? 0);
    const { scale } = axis;
    if (!scale || (isX && axis.settings.type !== 'number')) return [];
    const offset = series.errorOffset?.() ?? 0;
    return (series.errorPoints!(direction) ?? []).flatMap(({ x, y, value, payload }) => {
      const error: unknown = getValueByDataKey(payload, dataKey);
      if (!error || !isWellBehavedNumber(x) || !isWellBehavedNumber(y)) return [];
      const [below, above] = (Array.isArray(error) ? error : [error, error]).map(toNumber) as [number, number];
      if (!Array.isArray(error) && below === 0) return [];
      const from = scale.map(toNumber(value) - below);
      const to = scale.map(toNumber(value) + above);
      if (!isWellBehavedNumber(from) || !isWellBehavedNumber(to)) return [];
      const middle = (isX ? y : x) + offset;
      const [a, b] = [middle - width, middle + width];
      /** From one place to another: first along the axis of the values, then across it. */
      const toLine = (v1: number, v2: number, w1: number, w2: number) =>
        isX ? { x1: v1, y1: w1, x2: v2, y2: w2 } : { x1: w1, y1: v1, x2: w2, y2: v2 };
      const [start, end] = isX ? [b, a] : [a, b];
      const lines = [toLine(to, to, start, end), toLine(from, to, middle, middle), toLine(from, from, start, end)];
      return [{ lines, origin: `${x + offset}px ${y + offset}px` }];
    });
  });

  const isAnimated = $derived(isAnimationActive === 'auto' ? !prefersReducedMotion.current : isAnimationActive);
  /** They grow out of their middle when they appear. The markup of the server is not animated again. */
  function grow(element: SVGGElement) {
    untrack(() => {
      if (!isAnimated || chart.isHydrating) return;
      element.animate([{ transform: direction === 'x' ? 'scaleX(0)' : 'scaleY(0)' }, { transform: 'none' }], {
        delay: animationBegin,
        duration: animationDuration,
        easing: animationEasing,
        fill: 'backwards',
      });
    });
  }
</script>

<g {...{ [MARKER]: extra.id }}></g>

{#snippet bars()}
  <g class="recharts-layer recharts-errorBars" clip-path={series.clip()?.path}>
    {#each shapes as { lines, origin }, i (i)}
      <g
        {...toSvgAttributes({ ...others, ...look })}
        class={['recharts-layer recharts-errorBar', className]}
        style="{toStyleString(style) ?? ''};transform-origin:{origin}"
        {@attach grow}
      >
        {#each lines as line, k (k)}<line {...line} />{/each}
      </g>
    {/each}
  </g>
{/snippet}
