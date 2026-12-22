<svelte:options namespace="svg" />

<script lang="ts">
  import { useCartesianScale, ZIndexLayer } from 'svelcharts';

  let { x, y }: { x: string; y: number } = $props();

  const place = useCartesianScale(() => ({ x, y }));
</script>

{#if place.current}
  <ZIndexLayer zIndex={700}>
    <g transform="translate({place.current.x}, {place.current.y})" fill="#c2410c">
      <path d="M0,-4l-6,-9h12z" />
      <text y="-18" text-anchor="middle" font-weight="600">Best day</text>
    </g>
  </ZIndexLayer>
{/if}
