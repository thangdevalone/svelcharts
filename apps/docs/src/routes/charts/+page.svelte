<script lang="ts">
  import { categories } from '#lib/blocks/index.js';
  import Block from '#lib/components/Block.svelte';
</script>

<svelte:head>
  <title>Charts to copy: svelcharts</title>
  <meta
    name="description"
    content="Finished charts for Svelte: bars, areas, lines, pies, radars and more. Choose a colour and copy the code."
  />
</svelte:head>

<h1>Charts to copy</h1>
<p>Choose a colour, open the code and paste it into your project.</p>

{#each categories as { id, title, blocks } (id)}
  <h2><a href="/charts/{id}/">{title}</a> <a class="more" href="/charts/{id}/">See all {blocks.length}</a></h2>
  <div class="blocks">
    {#each blocks.filter(({ isWide }) => !isWide).slice(0, 3) as block (block.name)}
      <Block {block} category={title} />
    {/each}
  </div>
{/each}

<style>
  h1 {
    margin: 2rem 0 0.5rem;
  }
  h2 {
    display: flex;
    align-items: baseline;
    justify-content: space-between;
    margin: 3.5rem 0 1.25rem;
  }
  h2 a:first-child {
    color: inherit;
    text-decoration: none;
  }
  .more {
    font-size: 0.95rem;
    font-weight: 500;
    letter-spacing: 0;
  }
</style>
