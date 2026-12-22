<script lang="ts">
  import type { Heading } from '#lib/server.js';

  let { headings }: { headings: Heading[] } = $props();
</script>

{#if headings.length > 2}
  <nav aria-label="On this page">
    {#each headings as { id, text } (id)}<a href="#{id}">{text}</a>{/each}
  </nav>
{/if}

<style>
  nav {
    display: flex;
    flex-wrap: wrap;
    gap: 0.2rem 1.1rem;
    margin-bottom: 1.5rem;
    font-size: 0.93rem;
  }
</style>
