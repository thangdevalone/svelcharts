<script lang="ts">
  import { afterNavigate } from '$app/navigation';
  import { page } from '$app/state';

  let { data, children } = $props();

  let isOpen = $state(false);
  afterNavigate(() => (isOpen = false));

  const links = $derived(data.menu.flatMap((group) => group.links));
  const index = $derived(links.findIndex((link) => link.href === page.url.pathname));
  const previous = $derived(links[index - 1]);
  const next = $derived(index < 0 ? undefined : links[index + 1]);
</script>

{#snippet menu()}
  {#each data.menu as group (group.title)}
    <h2>{group.title}</h2>
    <ul>
      {#each group.links as { title, href } (href)}
        <li><a {href} aria-current={page.url.pathname === href ? 'page' : undefined}>{title}</a></li>
      {/each}
    </ul>
  {/each}
{/snippet}

<div class="container docs">
  <nav class="side" aria-label="Documentation">{@render menu()}</nav>
  <details class="small" bind:open={isOpen}>
    <summary>Menu: {links[index]?.title ?? 'Docs'}</summary>
    <nav aria-label="Documentation">{@render menu()}</nav>
  </details>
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
    padding-top: 2.5rem;
  }
  article {
    max-width: 820px;
    min-width: 0;
  }
  .side {
    position: sticky;
    top: 4.5rem;
    align-self: start;
    max-height: calc(100vh - 5.5rem);
    overflow-y: auto;
    padding-right: 0.5rem;
  }
  h2 {
    margin: 0 0 0.3rem;
    padding-left: 0.7rem;
    font-size: 0.85rem;
    letter-spacing: 0;
  }
  ul {
    list-style: none;
    margin: 0 0 1.5rem;
    padding: 0;
  }
  li a {
    display: block;
    color: var(--text);
    text-decoration: none;
    padding: 0.25rem 0.7rem;
    border-radius: 6px;
    font-size: 0.95rem;
  }
  li a:hover {
    background: var(--soft);
  }
  li a[aria-current] {
    background: var(--soft);
    color: var(--accent);
    font-weight: 600;
  }
  .small {
    display: none;
    border: 1px solid var(--line);
    border-radius: 8px;
    padding: 0.6rem 0.9rem;
  }
  .small summary {
    font-weight: 600;
    color: var(--ink);
    cursor: pointer;
  }
  .small nav {
    margin-top: 1rem;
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
  @media (max-width: 860px) {
    .docs {
      grid-template-columns: minmax(0, 1fr);
      gap: 1.5rem;
      padding-top: 1.25rem;
    }
    .side {
      display: none;
    }
    .small {
      display: block;
    }
  }
</style>
