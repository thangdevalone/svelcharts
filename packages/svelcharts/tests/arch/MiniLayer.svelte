<svelte:options namespace="svg" />

<script lang="ts">
  import type { Snippet } from 'svelte';
  import { useView } from 'svelcharts-src/state/register.svelte.js';

  let { zIndex, children }: { zIndex: number; children: Snippet } = $props();

  // svelte-ignore state_referenced_locally
  useView('layer', () => zIndex, children);
</script>
