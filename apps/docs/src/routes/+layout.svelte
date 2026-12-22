<script lang="ts">
  import '../app.css';
  import { page } from '$app/state';
  import { github, npm } from '#lib/links.js';

  let { data, children } = $props();

  const path = $derived(page.url.pathname);
  const isApi = $derived(path.startsWith('/docs/api'));
  const links = $derived([
    { title: 'Docs', href: '/docs/', isCurrent: path.startsWith('/docs') && !isApi },
    { title: 'API', href: '/docs/api/', isCurrent: isApi },
    { title: 'Examples', href: '/examples/', isCurrent: path.startsWith('/examples') },
  ]);
</script>

<svelte:head>
  <link rel="canonical" href={data.canonical} />
  <meta property="og:site_name" content="svelcharts" />
  <meta property="og:type" content="website" />
  <meta property="og:url" content={data.canonical} />
</svelte:head>

<a class="skip" href="#content">Skip to content</a>
<header>
  <div class="container">
    <a class="logo" href="/">svelcharts</a>
    <nav aria-label="Main">
      {#each links as { title, href, isCurrent } (href)}
        <a {href} aria-current={isCurrent ? 'page' : undefined}>{title}</a>
      {/each}
      <a href={github}>GitHub</a>
      <a href={npm}>npm</a>
    </nav>
  </div>
</header>

<main id="content">{@render children()}</main>

<footer>
  <div class="container">
    <nav aria-label="Footer">
      <a href="/docs/">Docs</a>
      <a href="/docs/roadmap/">Roadmap</a>
      <a href="/docs/changelog/">Changelog</a>
      <a href="{github}/issues">Report a problem</a>
      <a href={github}>GitHub</a>
      <a href={npm}>npm</a>
    </nav>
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
    flex-wrap: wrap;
    gap: 0.25rem 1.25rem;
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
