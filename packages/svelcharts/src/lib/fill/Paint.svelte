<!--
  Ported from Recharts 3.11.3 (MIT), commit c4491f1: src/fill/fillDefinitions.tsx (`FillObjectPaint`). Not public. Gives
  its children what to paint with: a colour, or the url of the gradient or pattern that it defines for them.
-->
<svelte:options namespace="svg" />

<script lang="ts">
  import type { Component, Snippet } from 'svelte';
  import type { FillDefinitionProps } from './fills.js';
  import { toFillObject } from './paints.js';

  interface Props {
    fill: unknown;
    /** The plain colour, also of a gradient or pattern. */
    color: string | undefined;
    /** Size of the shape, if patterns should shrink to fit into it. */
    bounds?: FillDefinitionProps['bounds'];
    children: Snippet<[paint: string | undefined]>;
  }
  let { fill, color, bounds, children }: Props = $props();

  const uid = $props.id();
  const Definition = $derived(toFillObject(fill)?.definition as Component<FillDefinitionProps> | undefined);
</script>

{#if Definition}<defs><Definition id="{uid}-fill" {color} {bounds} /></defs>{/if}
{@render children(Definition ? `url(#${uid}-fill)` : color)}
