<script lang="ts">
  import Card from '#lib/components/Card.svelte';
  import Seo from '#lib/components/Seo.svelte';
  import SideMenu from '#lib/components/SideMenu.svelte';

  let { data } = $props();

  const menu = $derived(
    data.groups.map(({ id, title, examples }) => ({
      title,
      href: `#${id}`,
      links: examples.map((example) => ({ title: example.title, href: `#${example.name}` })),
    })),
  );
</script>

<Seo
  title="Svelte chart examples with source code | svelcharts"
  description="Complete chart components for Svelte: rounded bars, areas, bubbles, sparklines, custom tooltips and legends, dark mode, live data and maps, with code."
  trail={[['svelcharts', '/']]}
  name="Examples"
/>

<div class="container layout">
  <SideMenu label="Examples" groups={menu} hint="Find an example" />
  <div class="groups">
    <h1>Examples</h1>
    <p>
      Each one is a complete component. Open the code, copy it, change the data. The guide
      <a href="/docs/customising/">Customising</a> explains how the parts fit together.
    </p>

    {#each data.groups as { id, title, examples } (id)}
      <h2 {id}>{title}</h2>
      <div class="grid">
        {#each examples as example (example.name)}<Card {...example} />{/each}
      </div>
    {/each}
  </div>
</div>

<style>
  .layout {
    display: grid;
    grid-template-columns: 200px minmax(0, 1fr);
    gap: 2.5rem;
    padding-top: 1.75rem;
  }
  .groups {
    min-width: 0;
  }
  h2 {
    margin: 1.5rem 0 1rem;
  }
  .grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(min(100%, 380px), 1fr));
    column-gap: 1.5rem;
  }
  @media (max-width: 1000px) {
    .layout {
      grid-template-columns: 180px minmax(0, 1fr);
      gap: 2rem;
    }
  }
  @media (max-width: 760px) {
    .layout {
      display: block;
      padding-top: 0;
    }
    .groups {
      padding-top: 1.25rem;
    }
  }
</style>
