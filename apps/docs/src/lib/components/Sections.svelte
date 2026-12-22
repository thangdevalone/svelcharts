<script lang="ts">
  import type { Section } from '#lib/server.js';
  import Code from './Code.svelte';
  import Example from './Example.svelte';

  let { sections }: { sections: Section[] } = $props();
</script>

{#each sections as section, i (i)}
  {#if section.type === 'example'}
    <Example name={section.name} html={section.html} code={section.code} />
  {:else if section.type === 'code'}
    <Code html={section.html} code={section.code} />
  {:else}
    <!-- Our own markdown, rendered while the site is built. -->
    <!-- eslint-disable-next-line svelte/no-at-html-tags -->
    <div class="text">{@html section.html}</div>
  {/if}
{/each}

<style>
  .text :global(p),
  .text :global(ul),
  .text :global(ol) {
    max-width: 68ch;
  }
  .text :global(li) {
    margin-block: 0.35rem;
  }
  .text {
    overflow-x: auto;
  }
</style>
