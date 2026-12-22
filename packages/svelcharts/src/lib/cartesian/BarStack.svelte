<!-- Ported from Recharts 3.11.3 (MIT), commit c4491f1: src/cartesian/BarStack.tsx -->
<svelte:options namespace="svg" />

<script lang="ts" module>
  import type { Snippet } from 'svelte';
  import type { RectRadius } from '../core/shape/Rectangle.js';
  import type { StackId } from '../core/util/ChartUtils.js';

  export interface BarStackProps {
    /** Only needed to refer to the stack. Bars inside belong to it either way. */
    stackId?: StackId;
    /** Rounds the corners of the stack as a whole. One number, or four clockwise from the top left. */
    radius?: RectRadius;
    /** The bars. */
    children?: Snippet;
  }
</script>

<script lang="ts">
  import {
    combineMaxStrokeWidthOfStack,
    inflateRadius,
    inflateRectangle,
  } from '../core/state/selectors/barStackSelectors.js';
  import { getRectanglePath } from '../core/shape/Rectangle.js';
  import { DefaultZIndexes } from '../core/zIndex/DefaultZIndexes.js';
  import { getStackRectangles, isBar } from '../state/bars.js';
  import { getChart } from '../state/ChartState.svelte.js';
  import { useExtra, useView } from '../state/register.svelte.js';
  import { setBarStack } from './barStackContext.js';

  let { stackId: ownId, radius = 0, children }: BarStackProps = $props();

  const chart = getChart('BarStack');
  // Unlike an id from Svelte, this one is the same in both passes on the server.
  const { id: uid } = useExtra('barStack', () => undefined);
  const stackId = $derived(ownId === undefined ? uid : String(ownId));
  // In a view and not in place, because the bars are known only when the views are drawn.
  useView(uid, () => DefaultZIndexes.bar, outlines);
  const clipId = (index: number) => `${uid}-stack-${index}`;
  setBarStack({
    get stackId() {
      return stackId;
    },
    clipPath: (index) => `url(#${clipId(index)})`,
  });

  // Half of the stroke lies outside of a bar and has to stay visible.
  const inflation = $derived(
    combineMaxStrokeWidthOfStack(chart.itemSettings.filter(isBar).filter((bar) => bar.stackId === stackId)) / 2,
  );
  const rectangles = $derived(
    getStackRectangles(chart, stackId).map((rectangle) => rectangle && inflateRectangle(rectangle, inflation)),
  );
</script>

{@render children?.()}

{#snippet outlines()}
  <defs>
    {#each rectangles as rectangle, i (i)}
      {#if rectangle}
        <clipPath id={clipId(i)}>
          <path
            d={getRectanglePath(
              rectangle.x,
              rectangle.y,
              rectangle.width,
              rectangle.height,
              inflateRadius(radius, inflation),
            )}
          />
        </clipPath>
      {/if}
    {/each}
  </defs>
{/snippet}
