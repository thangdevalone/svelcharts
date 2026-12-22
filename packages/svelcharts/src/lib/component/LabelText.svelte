<!-- Ported from Recharts 3.11.3 (MIT), commit c4491f1: src/component/Label.tsx. Not public: Label and LabelList use it. -->
<svelte:options namespace="svg" />

<script lang="ts">
  import { getCartesianPosition } from '../core/cartesian/getCartesianPosition.js';
  import { isValidTextAnchor } from '../core/component/Text.js';
  import { isNullish } from '../core/util/DataUtils.js';
  import type { CartesianViewBoxRequired } from '../core/util/types.js';
  import type { LabelProps } from './Label.svelte';
  import { toTrapezoid } from './labelContext.js';
  import Text from './Text.svelte';

  interface Props extends Omit<LabelProps, 'zIndex' | 'viewBox'> {
    viewBox: CartesianViewBoxRequired | undefined;
    index?: number;
  }
  let {
    viewBox,
    parentViewBox,
    position = 'middle',
    offset = 5,
    value,
    formatter,
    content,
    index,
    textBreakAll = false,
    ref = $bindable(null),
    class: className,
    ...others
  }: Props = $props();

  const place = $derived(
    viewBox && getCartesianPosition({ viewBox: toTrapezoid(viewBox), position, offset, parentViewBox, clamp: true }),
  );
  const text = $derived(formatter ? formatter(value) : value);
  const textAnchor = $derived(others.textAnchor);
</script>

{#if viewBox && place && (content || !isNullish(value))}
  {#if content}
    {@render content({ x: place.x, y: place.y, ...others, value, position, offset, viewBox, parentViewBox, index })}
  {:else}
    <Text
      {...others}
      bind:ref
      class={['recharts-label', className]}
      x={place.x}
      y={place.y}
      width={place.width ?? others.width}
      textAnchor={isValidTextAnchor(textAnchor) ? textAnchor : place.horizontalAnchor}
      verticalAnchor={place.verticalAnchor}
      breakAll={textBreakAll}
      value={text}
    />
  {/if}
{/if}
