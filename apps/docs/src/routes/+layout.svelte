<script lang="ts">
  import '../app.css';
  import { resolve } from '$app/paths';
  import { page } from '$app/state';
  import type { Snippet } from 'svelte';

  let { children }: { children: Snippet } = $props();

  const links = [
    ['Docs', '/docs'],
    ['Examples', '/examples'],
    ['API', '/docs/api'],
  ] as const;
  const isCurrent = (href: string) =>
    page.url.pathname.replace(/\/$/, '') === resolve(href as '/docs').replace(/\/$/, '');
</script>

<a class="skip" href="#content">Skip to content</a>
<header>
  <div class="container">
    <a class="logo" href={resolve('/')}>svelcharts</a>
    <nav aria-label="Main">
      {#each links as [title, href] (href)}
        <a href={resolve(href)} aria-current={isCurrent(href) ? 'page' : undefined}>{title}</a>
      {/each}
      <a href="https://github.com/thangdevalone/svelcharts">GitHub</a>
    </nav>
  </div>
</header>

<main id="content">{@render children()}</main>

<footer>
  <div class="container">
    <p>
      MIT licence. Contains code ported from <a href="https://github.com/recharts/recharts">Recharts</a>, also MIT. Not
      affiliated with or endorsed by the Recharts project.
    </p>
  </div>
</footer>

<style>
  .skip {
    position: absolute;
    left: -999px;
  }
  .skip:focus {
    left: 1rem;
    top: 0.5rem;
    z-index: 20;
    background: #fff;
    padding: 0.5rem 1rem;
  }
  header {
    position: sticky;
    top: 0;
    z-index: 10;
    background: #fff;
    border-bottom: 1px solid var(--line);
  }
  header .container {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 0.25rem 1.5rem;
    flex-wrap: wrap;
    padding-block: 0.8rem;
  }
  .logo {
    font-weight: 700;
    font-size: 1.15rem;
    letter-spacing: -0.02em;
    color: var(--ink);
    text-decoration: none;
  }
  nav {
    display: flex;
    gap: 1.25rem;
  }
  nav a {
    color: var(--text);
    text-decoration: none;
    font-weight: 500;
  }
  nav a:hover,
  nav a[aria-current] {
    color: var(--accent);
  }
  main {
    min-height: 70vh;
  }
  footer {
    margin-top: 5rem;
    border-top: 1px solid var(--line);
    color: var(--muted);
    font-size: 0.9rem;
    padding-block: 1.25rem;
  }
</style>
