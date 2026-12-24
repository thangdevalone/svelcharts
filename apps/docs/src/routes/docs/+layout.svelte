<script lang="ts">
  import { page } from '$app/state';
  import SideMenu from '#lib/components/SideMenu.svelte';

  let { data, children } = $props();

  const links = $derived(data.menu.flatMap((group) => group.links));
  const index = $derived(links.findIndex((link) => link.href === page.url.pathname));
  const previous = $derived(links[index - 1]);
  const next = $derived(index < 0 ? undefined : links[index + 1]);
</script>

<div class="container docs">
  <SideMenu label="Documentation" groups={data.menu} hint="All pages" />
  <article>
    {@render children()}
    <nav class="steps" aria-label="Previous and next page">
      {#if previous}<a href={previous.href}><small>Previous</small>{previous.title}</a>{/if}
      {#if next}<a class="next" href={next.href}><small>Next</small>{next.title}</a>{/if}
    </nav>
  </article>
</div>

<style>
  .docs {
    display: grid;
    grid-template-columns: 210px minmax(0, 1fr);
    gap: 3rem;
    padding-top: 1.75rem;
  }
  article {
    max-width: 820px;
    min-width: 0;
  }
  .steps {
    display: flex;
    justify-content: space-between;
    gap: 1rem;
    margin-top: 4rem;
    padding-top: 1rem;
    border-top: 1px solid var(--line);
  }
  .steps a {
    font-weight: 600;
    text-decoration: none;
  }
  .steps small {
    display: block;
    color: var(--muted);
    font-weight: 400;
  }
  .next {
    margin-left: auto;
    text-align: right;
  }
  @media (max-width: 1000px) {
    .docs {
      grid-template-columns: 180px minmax(0, 1fr);
      gap: 2rem;
    }
  }
  @media (max-width: 760px) {
    .docs {
      display: block;
      padding-top: 0;
    }
    article {
      padding-top: 1.25rem;
    }
  }
</style>
