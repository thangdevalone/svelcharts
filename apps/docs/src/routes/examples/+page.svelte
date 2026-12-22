<script lang="ts">
  import Example from '#lib/components/Example.svelte';

  let { data } = $props();
</script>

<svelte:head>
  <title>Examples: svelcharts</title>
  <meta
    name="description"
    content="Charts to copy: bars, areas, bubbles, lines, custom tooltips, dates, dark mode, live data."
  />
</svelte:head>

<div class="container">
  <h1>Examples</h1>
  <p>Each one is a complete component. Open the code, copy it, change the data.</p>

  <div class="grid">
    {#each data.examples as { name, title, description, html, code } (name)}
      <section id={name}>
        <h2>{title}</h2>
        <p>{description}</p>
        <Example {name} {html} {code} />
      </section>
    {/each}
  </div>
</div>

<style>
  h1 {
    margin-top: 3rem;
  }
  .grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(min(100%, 460px), 1fr));
    gap: 0 2rem;
    align-items: start;
  }
  section {
    min-width: 0;
  }
  h2 {
    font-size: 1.25rem;
    margin: 2rem 0 0.25rem;
  }
  p {
    margin: 0 0 0.75rem;
  }
</style>
