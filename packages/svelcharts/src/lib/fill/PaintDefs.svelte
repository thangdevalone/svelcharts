<svelte:options namespace="svg" />

<script lang="ts">
  import type { Paints } from './paints.js';

  let { paints }: { paints: Paints | undefined } = $props();
</script>

{#if paints}
  <defs>
    {#each paints.list as { id, definition: Definition, color } (id)}<Definition {id} {color} />{/each}
  </defs>
{/if}
