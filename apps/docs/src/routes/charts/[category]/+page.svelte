<script lang="ts">
  import Block from '#lib/components/Block.svelte';

  let { data } = $props();
</script>

<svelte:head>
  <title>{data.category.title} for Svelte: svelcharts</title>
  <meta name="description" content="{data.category.title} to copy. {data.category.description}" />
</svelte:head>

<h1>{data.category.title}</h1>
<p>{data.category.description}</p>

<div class="blocks">
  {#each data.category.blocks as block (block.name)}
    <Block {block} category={data.category.title} />
  {/each}
</div>

<style>
  h1 {
    margin: 2rem 0 0.5rem;
  }
  p {
    margin: 0 0 2rem;
  }
</style>
