<script lang="ts">
  import type { Part } from './parts.svelte.js';
  import Tree from './Tree.svelte';

  let { part }: { part: Part } = $props();
</script>

{#snippet children()}
  {#each part.parts as child (child.id)}
    <Tree part={child} />
  {/each}
{/snippet}

<part.component {...part.props} children={part.parts.length > 0 ? children : undefined} />
