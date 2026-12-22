<!-- Uses the same generated id where it is declared and where it is painted. -->
<svelte:options namespace="svg" />

<script lang="ts">
  import { useView } from 'svelcharts-src/state/register.svelte.js';

  const id = $props.id();
  useView('id', () => 600, view);
</script>

<g class="declared" data-id={id}></g>

{#snippet view()}<g class="painted" data-id={id}></g>{/snippet}
