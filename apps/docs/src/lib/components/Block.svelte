<!-- A chart in a card, with its code. -->
<script lang="ts">
  import { componentOf } from '#lib/blocks/index.js';
  import type { BlockInfo } from '#lib/blocks/types.js';
  import type { Snippet as Source } from '#lib/server.js';
  import InView from '#lib/landing/InView.svelte';
  import Code from './Code.svelte';

  let { block }: { block: BlockInfo } = $props();

  const Chart = $derived(componentOf(block.name));

  type File = { name: string } & Source;
  let files = $state.raw<File[]>([]);
  let isCopied = $state(false);
  let isOpen = $state(false);
  let dialog: HTMLDialogElement;
  let loading: Promise<File[]> | undefined;

  const load = () => (loading ??= fetch(`/charts/code/${block.name}.json`).then((response) => response.json()));

  async function copy() {
    const [main] = await load();
    await navigator.clipboard.writeText(main!.code);
    isCopied = true;
    setTimeout(() => (isCopied = false), 1500);
  }
  async function open() {
    files = await load();
    isOpen = true;
    dialog.showModal();
  }
</script>

<article id={block.name} class={{ wide: block.isWide, own: block.hasOwnHeader }}>
  <!-- The code is fetched before the click, because a browser may forbid copying after a wait. -->
  <div class="bar" onpointerenter={load} role="group" aria-label="Code of {block.title}">
    <h3>{block.title}</h3>
    <button type="button" onclick={copy} onfocus={load}>{isCopied ? 'Copied' : 'Copy'}</button>
    <button type="button" onclick={open}>View code</button>
  </div>
  {#if block.trend && !block.hasOwnHeader}<p class="finding">{block.trend}</p>{/if}
  <div class="chart"><InView><Chart /></InView></div>
  {#if !block.hasOwnHeader}
    <p class="about">{block.description}{block.note ? `. ${block.note}` : ''}</p>
  {/if}
</article>

<dialog bind:this={dialog} aria-label="Code of {block.title}" onclose={() => (isOpen = false)} closedby="any">
  <header>
    <h2>{block.title}</h2>
    <button type="button" onclick={() => dialog.close()}>Close</button>
  </header>
  {#if isOpen}
    {#each files as { name, html, code } (name)}
      <h3>{name}</h3>
      <Code {html} {code} label="Source of {name}" />
    {/each}
  {/if}
</dialog>

<style>
  article {
    display: flex;
    flex-direction: column;
    min-width: 0;
    padding: 1.35rem 1.75rem 1.6rem;
    /* Neighbours share their line, and a place without a chart has none. */
    box-shadow: 0 0 0 1px var(--line);
    scroll-margin-top: 5rem;
  }
  .wide {
    grid-column: 1 / -1;
  }
  .bar {
    display: flex;
    align-items: center;
    gap: 0.15rem;
    margin-right: -0.55rem;
  }
  .bar h3 {
    flex: 1;
    min-width: 0;
    margin: 0;
    color: var(--muted);
    font-size: 0.85rem;
    font-weight: 500;
    letter-spacing: 0;
  }
  button {
    padding: 0.2rem 0.55rem;
    border: 0;
    border-radius: 6px;
    color: var(--muted);
    background: none;
    font: inherit;
    font-size: 0.8rem;
    font-weight: 500;
    white-space: nowrap;
    cursor: pointer;
  }
  button:hover {
    color: var(--ink);
    text-decoration: underline;
    text-underline-offset: 3px;
  }
  /* With a mouse, the buttons come when they are wanted. */
  @media (hover: hover) {
    .bar button {
      opacity: 0;
      transition: opacity 0.15s;
    }
    article:is(:hover, :focus-within) .bar button {
      opacity: 1;
    }
  }
  .finding {
    margin: 0.55rem 0 0;
    color: var(--ink);
    font-size: 1.3rem;
    font-weight: 600;
    line-height: 1.25;
    letter-spacing: -0.02em;
    text-wrap: balance;
  }
  .about {
    margin: 0;
    color: var(--muted);
    font-size: 0.85rem;
    line-height: 1.45;
  }
  .chart {
    min-width: 0;
    margin-block: auto;
    padding-block: 1.4rem 1.1rem;
  }
  .own .chart {
    padding-block: 0.6rem 0;
  }
  .chart :global(.recharts-wrapper) {
    font-size: 12px;
  }
  dialog {
    width: min(52rem, 100% - 2rem);
    max-height: 85vh;
    padding: 1.25rem 1.5rem 1.5rem;
    border: 1px solid var(--line);
    border-radius: 14px;
    color: var(--text);
  }
  dialog::backdrop {
    background: #0f111780;
  }
  dialog header {
    display: flex;
    align-items: center;
    justify-content: space-between;
  }
  dialog h2 {
    margin: 0;
    font-size: 1.15rem;
  }
  dialog h3 {
    margin: 1rem 0 0;
    font: var(--code);
  }
  dialog :global(.code) {
    margin: 0.4rem 0 0;
  }
</style>
