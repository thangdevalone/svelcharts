<script lang="ts">
  import { getContext } from 'svelte';

  export let x = 0;
  export let y = 0;
  export let width = 0;
  export let height = 0;

  const colour = getContext<string>('unused') ?? 'teal';
</script>

<path class="peg" d="M{x + width / 2},{y + height}V{y}" stroke={colour} stroke-width="4" />
