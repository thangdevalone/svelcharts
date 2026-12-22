<script lang="ts">
  import { resolve } from '$app/paths';
  import { page } from '$app/state';
  import type { Snippet } from 'svelte';

  let { children }: { children: Snippet } = $props();

  const pages = [
    ['Get started', '/docs'],
    ['Server rendering', '/docs/ssr'],
    ['Migrate from Recharts', '/docs/migrate'],
    ['API reference', '/docs/api'],
  ] as const;
  const trim = (path: string) => path.replace(/\/$/, '');
</script>

<div class="container docs">
  <nav aria-label="Documentation">
    {#each pages as [title, href] (href)}
      <a href={resolve(href)} aria-current={trim(page.url.pathname) === trim(resolve(href)) ? 'page' : undefined}>
        {title}
      </a>
    {/each}
  </nav>
  <article>{@render children()}</article>
</div>

<style>
  .docs {
    display: grid;
    grid-template-columns: 200px minmax(0, 1fr);
    gap: 3rem;
    padding-top: 3rem;
  }
  nav {
    position: sticky;
    top: 5.5rem;
    align-self: start;
    display: grid;
    gap: 0.15rem;
  }
  nav a {
    color: var(--text);
    text-decoration: none;
    padding: 0.35rem 0.7rem;
    border-radius: 6px;
  }
  nav a:hover {
    background: var(--soft);
  }
  nav a[aria-current] {
    background: var(--soft);
    color: var(--accent);
    font-weight: 600;
  }
  article :global(> p),
  article :global(> ul) {
    max-width: 68ch;
  }
  @media (max-width: 760px) {
    .docs {
      grid-template-columns: minmax(0, 1fr);
      gap: 1.5rem;
      padding-top: 1.5rem;
    }
    nav {
      position: static;
      grid-auto-flow: row;
      border-bottom: 1px solid var(--line);
      padding-bottom: 1rem;
    }
  }
</style>
