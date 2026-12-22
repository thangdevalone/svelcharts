<!-- Ported from Recharts 3.11.3 (MIT), commit c4491f1: src/component/ResponsiveContainer.tsx -->
<script lang="ts" module>
  import type { Snippet } from 'svelte';
  import type { HTMLAttributes } from 'svelte/elements';
  import type { StyleObject } from '../core/util/style.js';
  import type { Percent } from '../core/util/types.js';

  export interface ResponsiveContainerProps extends Omit<HTMLAttributes<HTMLDivElement>, 'style'> {
    /** Width divided by height. Replaces a missing height. */
    aspect?: number;
    width?: number | Percent;
    height?: number | Percent;
    minWidth?: number | string;
    minHeight?: number | string;
    maxHeight?: number;
    /** Size to draw before the container is measured. Set it to have the chart in the HTML of the server. */
    initialDimension?: { width: number; height: number };
    /** Milliseconds to wait after a change of size. */
    debounce?: number;
    onResize?: (width: number, height: number) => void;
    style?: StyleObject;
    ref?: HTMLDivElement | null;
    children: Snippet;
  }
</script>

<script lang="ts">
  import { DEV } from 'esm-env';
  import {
    calculateChartDimensions,
    getDefaultWidthAndHeight,
    getInnerDivStyle,
  } from '../core/component/responsiveContainerUtils.js';
  import { isPositiveNumber } from '../core/util/isWellBehavedNumber.js';
  import { toStyleString } from '../core/util/style.js';
  import type { Size } from '../core/util/types.js';
  import { watchElementSize } from '../state/elementSize.js';
  import { findContainerSize, setContainerSize } from './containerSize.js';

  let {
    aspect,
    width: widthProp,
    height: heightProp,
    minWidth = 0,
    minHeight,
    maxHeight,
    initialDimension,
    debounce = 0,
    onResize,
    class: className,
    style,
    ref = $bindable(null),
    children,
    ...others
  }: ResponsiveContainerProps = $props();

  // Inside another container there is nothing left to do.
  const outer = findContainerSize();

  let measured = $state.raw<Size | undefined>(undefined);
  const { width, height } = $derived(getDefaultWidthAndHeight({ width: widthProp, height: heightProp, aspect }));
  const size = $derived.by(() => {
    if (outer?.()) return outer();
    const { width: w, height: h } = measured ?? initialDimension ?? { width: -1, height: -1 };
    const { calculatedWidth, calculatedHeight } = calculateChartDimensions(w, h, { width, height, aspect, maxHeight });
    return isPositiveNumber(calculatedWidth) && isPositiveNumber(calculatedHeight)
      ? { width: calculatedWidth, height: calculatedHeight }
      : undefined;
  });
  setContainerSize(() => size);

  const watchSize = (element: HTMLElement) =>
    watchElementSize(
      element,
      'content-box',
      (next) => {
        if (measured?.width === next.width && measured.height === next.height) return;
        if (measured) onResize?.(next.width, next.height);
        measured = next;
        if (DEV && next.width > 0 && next.height === 0 && !size) {
          console.warn(
            '[svelcharts] ResponsiveContainer has no height, so there is no room for the chart. ' +
              'Give its parent a height, or set `height`, `minHeight` or `aspect`.',
          );
        }
      },
      debounce,
    );
</script>

{#if outer?.()}
  {@render children()}
{:else}
  <div
    {...others}
    bind:this={ref}
    class={['recharts-responsive-container', className]}
    style={toStyleString({ ...style, width, height, minWidth, minHeight, maxHeight })}
    {@attach watchSize}
  >
    <div style={toStyleString(getInnerDivStyle({ width, height }))}>
      {#if size}{@render children()}{/if}
    </div>
  </div>
{/if}
