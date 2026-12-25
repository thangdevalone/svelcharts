<script lang="ts">
  import { categories } from '#lib/blocks/index.js';
  import Block from '#lib/components/Block.svelte';
  import Seo from '#lib/components/Seo.svelte';
</script>

<Seo
  title="Svelte charts to copy: bars, lines, pies, maps | svelcharts"
  description="Finished charts for Svelte: bars, areas, lines, pies, radars, maps and more. Choose a colour, copy the code, and paste it into your project."
  trail={[['svelcharts', '/']]}
  name="Charts"
/>

<h1>Charts to copy</h1>
<p>Choose a colour, open the code and paste it into your project.</p>

{#each categories as { id, title, blocks } (id)}
  <h2><a href="/charts/{id}/">{title}</a> <a class="more" href="/charts/{id}/">See all {blocks.length}</a></h2>
  <div class="blocks">
    {#each blocks.filter(({ isWide }) => !isWide).slice(0, 3) as block (block.name)}
      <Block {block} />
    {/each}
  </div>
{/each}

<style>
  h1 {
    margin: 1.25rem 0 0.5rem;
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
