<script lang="ts">
  import Card from '#lib/components/Card.svelte';

  let { data } = $props();

  let isOpen = $state(false);
</script>

<svelte:head>
  <title>Examples: svelcharts</title>
  <meta
    name="description"
    content="Charts to copy: rounded bars, areas, bubbles, sparklines, custom tooltips and legends, dark mode, live data."
  />
</svelte:head>

{#snippet menu()}
  {#each data.groups as { id, title, examples } (id)}
    <p><a href="#{id}">{title}</a></p>
    <ul>
      {#each examples as { name, title } (name)}<li><a href="#{name}">{title}</a></li>{/each}
    </ul>
  {/each}
{/snippet}

<div class="container">
  <h1>Examples</h1>
  <p>
    Each one is a complete component. Open the code, copy it, change the data. The guide
    <a href="/docs/customising/">Customising</a> explains how the parts fit together.
  </p>

  <div class="layout">
    <nav class="side" aria-label="Examples">{@render menu()}</nav>
    <details class="small" bind:open={isOpen}>
      <summary>Find an example</summary>
      <!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_noninteractive_element_interactions -->
      <nav aria-label="Examples" onclick={({ target }) => (isOpen = !(target as Element).closest('a'))}>
        {@render menu()}
      </nav>
    </details>
    <div class="groups">
      {#each data.groups as { id, title, examples } (id)}
        <h2 {id}>{title}</h2>
        <div class="grid">
          {#each examples as example (example.name)}<Card {...example} />{/each}
        </div>
      {/each}
    </div>
  </div>
</div>

<style>
  h1 {
    margin-top: 3rem;
  }
  .layout {
    display: grid;
    grid-template-columns: 200px minmax(0, 1fr);
    gap: 2.5rem;
    margin-top: 2rem;
  }
  .groups {
    min-width: 0;
  }
  h2 {
    margin: 1.5rem 0 1rem;
  }
  h2:first-child {
    margin-top: 0;
  }
  .grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(min(100%, 380px), 1fr));
    column-gap: 1.5rem;
  }
  .side {
    position: sticky;
    top: 4.5rem;
    align-self: start;
    max-height: calc(100vh - 5.5rem);
    overflow-y: auto;
    padding-right: 0.5rem;
  }
  nav p {
    margin: 0 0 0.2rem;
    font-weight: 600;
  }
  nav ul {
    margin: 0 0 1.25rem;
    padding: 0;
    list-style: none;
  }
  nav a {
    display: block;
    padding: 0.2rem 0.6rem;
    border-radius: 6px;
    color: var(--text);
    font-size: 0.9rem;
    line-height: 1.4;
    text-decoration: none;
  }
  nav p a {
    color: var(--ink);
  }
  nav a:hover {
    background: var(--soft);
    color: var(--accent);
  }
  .small {
    display: none;
    padding: 0.6rem 0.9rem;
    border: 1px solid var(--line);
    border-radius: 8px;
  }
  .small summary {
    color: var(--ink);
    font-weight: 600;
    cursor: pointer;
  }
  .small nav {
    margin-top: 0.75rem;
  }
  @media (max-width: 860px) {
    .layout {
      grid-template-columns: minmax(0, 1fr);
      gap: 1.5rem;
    }
    .side {
      display: none;
    }
    .small {
      display: block;
    }
    .small a {
      padding-block: 0.35rem;
    }
  }
</style>
