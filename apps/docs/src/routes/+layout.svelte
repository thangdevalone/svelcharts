<script lang="ts">
  import '../app.css';
  import { page } from '$app/state';
  import Logo from '#lib/components/Logo.svelte';
  import { github, npm } from '#lib/links.js';

  let { data, children } = $props();

  const path = $derived(page.url.pathname);
  const isApi = $derived(path.startsWith('/docs/api'));
  const isChangelog = $derived(path.startsWith('/docs/changelog'));
  const links = $derived([
    { title: 'Docs', href: '/docs/', isCurrent: path.startsWith('/docs') && !isApi && !isChangelog },
    { title: 'API', href: '/docs/api/', isCurrent: isApi },
    { title: 'Examples', href: '/examples/', isCurrent: path.startsWith('/examples') },
    { title: 'Changelog', href: '/docs/changelog/', isCurrent: isChangelog },
  ]);
</script>

<svelte:head>
  <link rel="canonical" href={data.canonical} />
  <meta property="og:site_name" content="svelcharts" />
  <meta property="og:type" content="website" />
  <meta property="og:url" content={data.canonical} />
  <meta property="og:image" content="{new URL(data.canonical).origin}/og.png" />
  <meta name="twitter:card" content="summary_large_image" />
</svelte:head>

<a class="skip" href="#content">Skip to content</a>
<header class={{ home: path === '/' }}>
  <div class="container">
    <a class="logo" href="/">
      <Logo />
      svelcharts
    </a>
    <nav aria-label="Main">
      {#each links as { title, href, isCurrent } (href)}
        <a {href} class={{ outside: title === 'Changelog' }} aria-current={isCurrent ? 'page' : undefined}>{title}</a>
      {/each}
      <a class="outside" href={github}>GitHub</a>
      <a class="outside" href={npm}>npm</a>
    </nav>
  </div>
</header>

<main id="content">{@render children()}</main>

<footer>
  <div class="container">
    <div class="about">
      <a class="logo" href="/"><Logo size={24} />svelcharts</a>
      <p>
        MIT licence. Contains code ported from <a href="https://github.com/recharts/recharts">Recharts</a>, also MIT.
        Not affiliated with or endorsed by the Recharts project.
      </p>
    </div>
    <nav aria-label="Footer">
      <a href="/docs/">Docs</a>
      <a href="/docs/api/">API</a>
      <a href="/examples/">Examples</a>
      <a href="/docs/roadmap/">Roadmap</a>
      <a href="/docs/changelog/">Changelog</a>
      <a href={github}>GitHub</a>
      <a href={npm}>npm</a>
      <a href="{github}/issues">Report a problem</a>
    </nav>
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
  .home {
    border-color: #ffffff1f;
    background: #0f1117;
  }
  .home :is(.logo, nav a) {
    color: #fff;
  }
  .home .container {
    width: min(1240px, 100% - 2.5rem);
  }
  .home nav a:hover {
    color: #ff9b78;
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
    display: flex;
    align-items: center;
    gap: 0.6rem;
    font-weight: 650;
    font-size: 1.2rem;
    letter-spacing: -0.03em;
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
    margin-top: 7rem;
    padding-block: 3rem;
    border-top: 1px solid var(--line);
  }
  footer .container {
    display: grid;
    grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
    gap: 2rem 4rem;
  }
  footer p {
    margin: 1rem 0 0;
    max-width: 28rem;
    font-size: 0.93rem;
  }
  footer nav a {
    font-size: 0.93rem;
  }
  footer nav {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    align-content: start;
    gap: 0.6rem 2rem;
  }
  @media (max-width: 640px) {
    header .container {
      gap: 0.25rem 0.75rem;
    }
    header .logo {
      gap: 0.4rem;
      font-size: 1.15rem;
    }
    header nav {
      gap: 0.25rem 0.8rem;
    }
    footer .container {
      grid-template-columns: minmax(0, 1fr);
    }
    /* They are in the footer too. */
    .outside {
      display: none;
    }
  }
</style>
