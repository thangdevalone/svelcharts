<script lang="ts">
  import { page } from '$app/state';
  import { categories } from '#lib/blocks/index.js';
  import Palette from '#lib/components/Palette.svelte';

  let { children } = $props();

  const links = [
    { title: 'All', href: '/charts/' },
    ...categories.map(({ id, title }) => ({ title: title.replace(/ charts?$/, ''), href: `/charts/${id}/` })),
  ];
</script>

<div class="container">
  <Palette>
    {#snippet start()}
      <nav aria-label="Kinds of charts">
        {#each links as { title, href } (href)}
          <a {href} aria-current={page.url.pathname === href ? 'page' : undefined}>{title}</a>
        {/each}
      </nav>
    {/snippet}
    {@render children()}
  </Palette>
</div>

<style>
  .container {
    padding-top: 1.5rem;
  }
  nav {
    display: flex;
    flex-wrap: wrap;
    gap: 0.25rem;
  }
  a {
    padding: 0.3rem 0.7rem;
    border-radius: 8px;
    color: var(--muted);
    font-size: 0.95rem;
    font-weight: 500;
    text-decoration: none;
  }
  a:hover {
    color: var(--ink);
  }
  a[aria-current] {
    color: var(--ink);
    background: var(--tint);
  }
</style>
