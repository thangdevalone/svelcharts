<!-- Paints the layers on one side of the children, which themselves count as layer 0. -->
<svelte:options namespace="svg" />

<script lang="ts">
  import Bridge from './Bridge.svelte';
  import type { Registry } from './Registry.svelte.js';

  let { registry, side }: { registry: Registry; side: 'below' | 'above' } = $props();

  const layers = $derived(
    side === 'above'
      ? registry.layers.filter((layer) => layer.zIndex > 0)
      : registry.degraded
        ? []
        : registry.layers.filter((layer) => layer.zIndex < 0),
  );
</script>

{#each layers as layer (layer.zIndex)}
  <g class="recharts-zIndex-layer_{layer.zIndex}">
    {#each layer.views as view (view.id)}<Bridge {view} />{/each}
  </g>
{/each}
