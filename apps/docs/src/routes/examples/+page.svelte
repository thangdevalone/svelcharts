<script lang="ts">
  import type { Component } from 'svelte';
  import Code from '#lib/components/Code.svelte';

  let { data } = $props();

  const components = import.meta.glob('../../lib/examples/*.svelte', { import: 'default', eager: true }) as Record<
    string,
    Component
  >;
  const examples = $derived(
    data.examples.map((example) => ({
      ...example,
      Example: Object.entries(components).find(([path]) => path.endsWith(`/${example.name}.svelte`))![1],
    })),
  );
</script>

<svelte:head>
  <title>Examples: svelcharts</title>
  <meta name="description" content="Line charts to copy: several axes, custom tooltips and dots, gaps, live data." />
</svelte:head>

<div class="container">
  <h1>Examples</h1>
  <p>Each one is a complete component. Open the code, copy it, change the data.</p>

  {#each examples as { name, title, description, html, code, Example } (name)}
    <section id={name}>
      <h2>{title}</h2>
      <p>{description}</p>
      <div class="panel"><Example /></div>
      <details>
        <summary>Show code</summary>
        <Code {html} {code} label="Source of {title}" />
      </details>
    </section>
  {/each}
</div>

<style>
  h1 {
    margin-top: 3rem;
  }
  section {
    max-width: 820px;
  }
  .panel {
    border: 1px solid var(--line);
    border-radius: 12px;
    padding: 1rem;
  }
  summary {
    margin-top: 0.75rem;
    color: var(--accent);
    font-weight: 600;
    cursor: pointer;
  }
</style>
