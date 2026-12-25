<script lang="ts">
  import Block from '#lib/components/Block.svelte';
  import Seo from '#lib/components/Seo.svelte';

  let { data } = $props();
</script>

<Seo
  title="{data.category.title} for Svelte, with code | svelcharts"
  description="{data.category.description} {data.category.blocks
    .length} finished examples for Svelte, each with code that you can copy into your project."
  trail={[
    ['svelcharts', '/'],
    ['Charts', '/charts/'],
  ]}
  name={data.category.title}
/>

<h1>{data.category.title}</h1>
<p>{data.category.description}</p>

<div class="blocks">
  {#each data.category.blocks as block (block.name)}
    <Block {block} level={2} />
  {/each}
</div>

<style>
  h1 {
    margin: 1.25rem 0 0.5rem;
  }
  p {
    margin: 0 0 2rem;
  }
</style>
