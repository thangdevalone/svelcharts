<!-- A chart in a card, with its code. -->
<script lang="ts">
  import { componentOf } from '#lib/blocks/index.js';
  import type { BlockInfo } from '#lib/blocks/types.js';
  import type { Snippet as Source } from '#lib/server.js';
  import InView from '#lib/landing/InView.svelte';
  import Code from './Code.svelte';

  let { block, category }: { block: BlockInfo; category: string } = $props();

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

<article id={block.name} class={{ wide: block.isWide }}>
  <!-- The code is fetched before the click, because a browser may forbid copying after a wait. -->
  <div class="bar" onpointerenter={load} role="group" aria-label="Code of {block.title}">
    <span>{category}</span>
    <button type="button" onclick={copy} onfocus={load}>{isCopied ? 'Copied' : 'Copy'}</button>
    <button type="button" class="view" onclick={open}>View code</button>
  </div>
  <div class={['card', { own: block.hasOwnHeader }]}>
    {#if !block.hasOwnHeader}
      <h3>{block.title}</h3>
      <p>{block.description}</p>
    {/if}
    <div class="chart"><InView><Chart /></InView></div>
    {#if block.trend}<strong>{block.trend}</strong>{/if}
    {#if block.note}<p>{block.note}</p>{/if}
  </div>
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
    scroll-margin-top: 5rem;
  }
  .wide {
    grid-column: 1 / -1;
  }
  .bar {
    display: flex;
    align-items: center;
    gap: 0.4rem;
    padding: 0 0.25rem 0.5rem 0.25rem;
    color: var(--muted);
    font-size: 0.85rem;
  }
  .bar span {
    flex: 1;
  }
  button {
    padding: 0.2rem 0.55rem;
    border: 1px solid transparent;
    border-radius: 6px;
    color: var(--muted);
    background: none;
    font: inherit;
    font-size: 0.8rem;
    font-weight: 500;
    cursor: pointer;
  }
  button:hover {
    color: var(--ink);
    background: var(--soft);
  }
  .view,
  dialog header button {
    border-color: var(--line);
    color: var(--ink);
  }
  .card {
    display: flex;
    flex: 1;
    flex-direction: column;
    padding: 1.5rem;
    border: 1px solid var(--line);
    border-radius: 14px;
    background: #fff;
  }
  .own {
    padding: 0;
    overflow: clip;
  }
  .card > h3 {
    margin: 0;
    font-size: 1rem;
    font-weight: 600;
    letter-spacing: -0.01em;
  }
  .card > p {
    margin: 0.2rem 0 0;
    color: var(--muted);
    font-size: 0.875rem;
  }
  .card > strong {
    color: var(--ink);
    font-size: 0.875rem;
    font-weight: 550;
  }
  .chart {
    min-width: 0;
    margin-bottom: auto;
  }
  .own .chart {
    margin-block: 0;
  }
  .card:not(.own) .chart {
    padding-block: 1.5rem 1.25rem;
  }
  /* Until the page runs, a chart has the size drawn on the server. It shrinks on narrow screens. */
  .chart :global(.recharts-responsive-container) {
    container-type: inline-size;
  }
  .chart :global(.recharts-responsive-container :is(.recharts-wrapper, .recharts-legend-wrapper)) {
    max-width: 100cqw;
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
