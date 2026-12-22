<!-- Ported from Recharts 3.11.3 (MIT), commit c4491f1: src/zIndex/ZIndexLayer.tsx -->
<svelte:options namespace="svg" />

<script lang="ts" module>
  import type { Snippet } from 'svelte';

  export interface ZIndexLayerProps {
    /** Which layer to draw in. `DefaultZIndexes` lists those of the chart. */
    zIndex: number;
    children: Snippet;
  }
</script>

<script lang="ts">
  import { MARKER } from '../state/documentOrder.js';
  import { useView } from '../state/register.svelte.js';

  let { zIndex, children }: ZIndexLayerProps = $props();

  const uid = $props.id();
  useView(uid, () => zIndex, content);
</script>

<g {...{ [MARKER]: uid }}></g>

{#snippet content()}{@render children()}{/snippet}
