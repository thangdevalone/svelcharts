<svelte:options namespace="svg" />

<script lang="ts">
  import { useCartesianScale } from 'svelcharts-src/index.js';

  let { x, y }: { x: string; y: number } = $props();
  const place = useCartesianScale(() => ({ x, y }));
</script>

<text class="place">{JSON.stringify(place.current)}</text>
