<script lang="ts">
  import '../app.css';
  import 'virtual:dark.css';
  import { afterNavigate } from '$app/navigation';
  import { page } from '$app/state';
  import { ThemeProvider } from 'svelcharts';
  import ThemeToggle from '#lib/components/ThemeToggle.svelte';
  import { siteTheme } from '#lib/siteTheme.js';
  import Logo from '#lib/components/Logo.svelte';
  import { github, npm } from '#lib/links.js';

  let { data, children } = $props();

  const path = $derived(page.url.pathname);
  const isApi = $derived(path.startsWith('/docs/api'));
  const links = $derived([
    { title: 'Docs', href: '/docs/', isCurrent: path.startsWith('/docs') && !isApi },
    { title: 'API', href: '/docs/api/', isCurrent: isApi },
    { title: 'Charts', href: '/charts/', isCurrent: path.startsWith('/charts') },
    { title: 'Examples', href: '/examples/', isCurrent: path.startsWith('/examples') },
  ]);
  const file = (name: string) => `${github}/blob/main/${name}`;
  const columns = [
    {
      title: 'Learn',
      links: [
        ['Get started', '/docs/'],
        ['API reference', '/docs/api/'],
        ['Charts to copy', '/charts/'],
        ['Examples', '/examples/'],
        ['Move from Recharts', '/docs/migrate/'],
        ['For your AI (MCP)', '/docs/mcp/'],
      ],
    },
    {
      title: 'Project',
      links: [
        ['GitHub', github],
        ['npm', npm],
        ['Changelog', '/docs/changelog/'],
        ['Releases', `${github}/releases`],
        ['Roadmap', '/docs/roadmap/'],
      ],
    },
    {
      title: 'Community',
      links: [
        ['Contribute', file('CONTRIBUTING.md')],
        ['Report a bug', `${github}/issues/new?template=bug.yml`],
        ['Ask for a feature', `${github}/issues/new?template=feature.yml`],
        ['Code of conduct', file('CODE_OF_CONDUCT.md')],
      ],
    },
  ] as const;

  let isMenuOpen = $state(false);
  afterNavigate(() => (isMenuOpen = false));
</script>

<svelte:head>
  <link rel="canonical" href={data.canonical} />
  <meta property="og:site_name" content="svelcharts" />
  <meta property="og:type" content="website" />
  <meta property="og:url" content={data.canonical} />
  <meta property="og:image" content="{new URL(data.canonical).origin}/og.png" />
  <meta property="og:image:width" content="1200" />
  <meta property="og:image:height" content="630" />
  <meta property="og:image:alt" content="A globe in orange with routes from Hanoi, and the words Charts for Svelte" />
  <meta name="twitter:card" content="summary_large_image" />
</svelte:head>

<a class="skip" href="#content">Skip to content</a>
<header>
  <div class="container">
    <a class="logo" href="/"><Logo size={24} />svelcharts</a>
    <nav class="links" aria-label="Main">
      {#each links as { title, href, isCurrent } (href)}
        <a {href} aria-current={isCurrent ? 'page' : undefined}>{title}</a>
      {/each}
    </nav>
    <div class="tools">
      <a class="version" href="/docs/changelog/" aria-label="Version {data.version}, changelog">v{data.version}</a>
      <ThemeToggle />
      <a class="icon" href={github} aria-label="GitHub">
        <svg viewBox="0 0 16 16" width="19" height="19" fill="currentColor" aria-hidden="true">
          <path
            d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27s1.36.09 2 .27c1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.01 8.01 0 0 0 16 8c0-4.42-3.58-8-8-8z"
          />
        </svg>
      </a>
      <a class="icon npm" href={npm} aria-label="npm">
        <svg viewBox="0 0 16 16" width="17" height="17" fill="currentColor" aria-hidden="true">
          <path d="M0 0v16h16V0zm13 13h-2V5H8v8H3V3h10z" />
        </svg>
      </a>
      <button
        type="button"
        class="icon menu"
        aria-label="Menu"
        aria-expanded={isMenuOpen}
        aria-controls="menu"
        onclick={() => (isMenuOpen = !isMenuOpen)}
      >
        <svg
          viewBox="0 0 20 20"
          width="20"
          height="20"
          stroke="currentColor"
          stroke-width="1.8"
          stroke-linecap="round"
          aria-hidden="true"
        >
          <path d={isMenuOpen ? 'M5 5l10 10M15 5L5 15' : 'M3 6.5h14M3 13.5h14'} />
        </svg>
      </button>
    </div>
  </div>
  {#if isMenuOpen}
    <nav id="menu" class="container" aria-label="Main">
      {#each links as { title, href, isCurrent } (href)}
        <a {href} aria-current={isCurrent ? 'page' : undefined}>{title}</a>
      {/each}
      <a href="/docs/changelog/">Changelog</a>
    </nav>
  {/if}
</header>
<svelte:window onkeydown={({ key }) => key === 'Escape' && (isMenuOpen = false)} />

<main id="content"><ThemeProvider theme={siteTheme}>{@render children()}</ThemeProvider></main>

<footer>
  <div class="container">
    <div class="about">
      <a class="logo" href="/"><Logo size={24} />svelcharts</a>
      <p>Charts for Svelte with the API of Recharts. Free and open source.</p>
    </div>
    {#each columns as { title, links } (title)}
      <nav aria-label={title}>
        <h2>{title}</h2>
        <ul>
          {#each links as [name, href] (href)}<li><a {href}>{name}</a></li>{/each}
        </ul>
      </nav>
    {/each}
  </div>
  <div class="container legal">
    <p>
      Released under the <a href={file('LICENSE')}>MIT License</a>. Copyright © 2026-present
      <a href="{github}/graphs/contributors">svelcharts contributors</a>.
    </p>
    <p>
      Contains <a href={file('THIRD_PARTY_NOTICES.md')}>code ported from Recharts</a>, also MIT. Not affiliated with the
      Recharts project.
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
    background: var(--page);
    padding: 0.5rem 1rem;
  }
  header {
    position: sticky;
    top: 0;
    z-index: 10;
    background: color-mix(in srgb, var(--page) 95%, transparent);
    backdrop-filter: blur(10px);
    border-bottom: 1px solid var(--line);
  }
  header > .container:first-child {
    display: flex;
    align-items: center;
    gap: 2rem;
    height: 3.5rem;
  }
  .logo {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    font-weight: 650;
    font-size: 1.05rem;
    letter-spacing: -0.03em;
    color: var(--ink);
    text-decoration: none;
  }
  .links {
    display: flex;
    gap: 1.4rem;
  }
  header nav a {
    color: var(--muted);
    font-size: 0.9rem;
    font-weight: 500;
    text-decoration: none;
    transition: color 0.15s;
  }
  header nav a:hover,
  header nav a[aria-current] {
    color: var(--ink);
  }
  .tools {
    display: flex;
    align-items: center;
    gap: 0.15rem;
    margin-left: auto;
    margin-right: -0.5rem;
  }
  .version {
    margin-right: 0.5rem;
    padding: 0.1rem 0.55rem;
    border: 1px solid var(--line);
    border-radius: 99px;
    color: var(--muted);
    font-size: 0.78rem;
    font-weight: 500;
    font-variant-numeric: tabular-nums;
    text-decoration: none;
  }
  .version:hover {
    border-color: var(--edge);
    color: var(--ink);
  }
  .icon {
    display: grid;
    place-items: center;
    min-width: 2.25rem;
    height: 2.25rem;
    padding: 0;
    border: 0;
    border-radius: 8px;
    color: var(--text);
    background: none;
    cursor: pointer;
  }
  .icon:hover {
    color: var(--ink);
    background: var(--tint);
  }
  .menu,
  #menu {
    display: none;
  }
  main {
    min-height: 70vh;
  }
  footer {
    margin-top: 7rem;
    padding-block: 3.5rem 2rem;
    border-top: 1px solid var(--line);
    font-size: 0.9rem;
  }
  footer > .container:first-child {
    display: grid;
    grid-template-columns: minmax(0, 2fr) repeat(3, minmax(0, 1fr));
    gap: 2.5rem 2rem;
  }
  footer h2 {
    margin: 0 0 0.75rem;
    font-size: 0.9rem;
    font-weight: 600;
    letter-spacing: 0;
  }
  footer ul {
    display: grid;
    gap: 0.5rem;
    margin: 0;
    padding: 0;
    list-style: none;
  }
  footer ul a {
    color: var(--muted);
    text-decoration: none;
  }
  footer ul a:hover {
    color: var(--ink);
  }
  .about p {
    max-width: 17rem;
    margin: 0.75rem 0 0;
    color: var(--muted);
  }
  .legal {
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;
    gap: 0.35rem 2rem;
    margin-top: 3rem;
    padding-top: 1.5rem;
    border-top: 1px solid var(--line);
    color: var(--muted);
    font-size: 0.82rem;
  }
  .legal p {
    margin: 0;
  }
  .legal a {
    color: var(--text);
  }
  @media (max-width: 760px) {
    header > .container:first-child {
      height: 3.25rem;
    }
    .links,
    .npm {
      display: none;
    }
    .menu {
      display: grid;
    }
    #menu {
      display: grid;
      padding-block: 0.25rem 0.75rem;
    }
    #menu a {
      padding-block: 0.6rem;
      font-size: 1rem;
    }
    footer > .container:first-child {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }
    .about {
      grid-column: 1 / -1;
    }
  }
</style>
