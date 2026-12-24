<!-- The pages of a section: a column beside the text, and on a phone a bar below the header that opens a list. -->
<script lang="ts">
  import { afterNavigate } from '$app/navigation';
  import { page } from '$app/state';

  interface Group {
    title: string;
    href?: string;
    links: ReadonlyArray<{ title: string; href: string }>;
  }
  let { label, groups, hint }: { label: string; groups: ReadonlyArray<Group>; hint: string } = $props();

  let details: HTMLDetailsElement;
  const close = () => (details.open = false);
  afterNavigate(close);

  /** The list opens where the reader is. */
  function showCurrent() {
    const list = details.querySelector('nav')!;
    const link = list.querySelector<HTMLElement>('[aria-current]');
    if (details.open && link) list.scrollTop = link.offsetTop - list.clientHeight / 2;
  }

  const isCurrent = (href: string) => page.url.pathname === href;
  const group = $derived(groups.find(({ links }) => links.some(({ href }) => isCurrent(href))));
  const current = $derived(group?.links.find(({ href }) => isCurrent(href)));
</script>

<svelte:window onkeydown={({ key }) => key === 'Escape' && close()} />

{#snippet list()}
  {#each groups as { title, href, links } (title)}
    <div>
      <p>
        {#if href}<a {href}>{title}</a>{:else}{title}{/if}
      </p>
      <ul>
        {#each links as link (link.href)}
          <li><a href={link.href} aria-current={isCurrent(link.href) ? 'page' : undefined}>{link.title}</a></li>
        {/each}
      </ul>
    </div>
  {/each}
{/snippet}

<nav class="side" aria-label={label}>{@render list()}</nav>

<!-- Works without JavaScript too. -->
<details class="small" bind:this={details} ontoggle={showCurrent}>
  <summary>
    {#if group && current}<span>{group.title}</span>{/if}
    <strong>{current?.title ?? hint}</strong>
    <svg viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" aria-hidden="true">
      <path d="M4 6l4 4 4-4" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" />
    </svg>
  </summary>
  <!-- A link to a place on the same page closes it as well. -->
  <!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_noninteractive_element_interactions -->
  <nav aria-label={label} onclick={({ target }) => (target as Element).closest('a') && close()}>
    {@render list()}
  </nav>
</details>

<style>
  .side {
    position: sticky;
    top: 4.5rem;
    align-self: start;
    max-height: calc(100vh - 5.5rem);
    overflow-y: auto;
    padding-right: 0.5rem;
    scrollbar-width: thin;
    scrollbar-color: var(--line) transparent;
  }
  p {
    margin: 0 0 0.25rem;
    color: var(--ink);
    font-size: 0.85rem;
    font-weight: 600;
  }
  ul {
    margin: 0 0 1.4rem;
    padding: 0;
    list-style: none;
  }
  a {
    display: block;
    color: var(--text);
    text-decoration: none;
  }
  p a {
    color: inherit;
  }
  li a {
    padding: 0.22rem 0;
    font-size: 0.92rem;
    line-height: 1.4;
  }
  a:hover {
    color: var(--ink);
  }
  a[aria-current] {
    color: var(--accent);
    font-weight: 600;
  }
  .small {
    display: none;
  }
  @media (max-width: 760px) {
    .side {
      display: none;
    }
    .small {
      display: block;
      position: sticky;
      z-index: 9;
      /* Below the header, from one edge of the screen to the other. */
      top: calc(3.25rem + 1px);
      margin-inline: -1.25rem;
      border-bottom: 1px solid var(--line);
      background: var(--page);
    }
    summary {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      height: 2.9rem;
      padding-inline: 1.25rem;
      color: var(--muted);
      font-size: 0.92rem;
      list-style: none;
      cursor: pointer;
    }
    summary::-webkit-details-marker {
      display: none;
    }
    summary span::after {
      content: '/' / '';
      margin-left: 0.5rem;
      color: var(--edge);
    }
    strong {
      overflow: hidden;
      color: var(--ink);
      font-weight: 600;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
    svg {
      flex: none;
      margin-left: auto;
      transition: rotate 0.2s;
    }
    [open] svg {
      rotate: 180deg;
    }
    /* The page behind it. As a part of the summary, a tap on it closes the list. */
    [open] > summary::after {
      content: '';
      position: fixed;
      z-index: -1;
      inset: calc(6.15rem + 2px) 0 0;
      background: #00000066;
    }
    .small nav {
      position: absolute;
      inset: 100% 0 auto;
      max-height: calc(100dvh - 8rem);
      overflow-y: auto;
      overscroll-behavior: contain;
      padding: 1.1rem 1.25rem 0.25rem;
      border-top: 1px solid var(--line);
      border-radius: 0 0 14px 14px;
      background: var(--page);
    }
    .small ul {
      columns: 2;
      column-gap: 1.25rem;
    }
    .small li {
      break-inside: avoid;
    }
    .small li a {
      padding-block: 0.38rem;
    }
  }
</style>
