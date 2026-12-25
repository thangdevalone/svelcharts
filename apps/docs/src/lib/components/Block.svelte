<!-- A chart in a card, with its code. -->
<script lang="ts">
  import { componentOf } from '#lib/blocks/index.js';
  import type { BlockInfo } from '#lib/blocks/types.js';
  import InView from '#lib/landing/InView.svelte';
  import CodeButtons from './CodeButtons.svelte';

  /** The title is a heading below the one of the page or of its section. */
  let { block, level = 3 }: { block: BlockInfo; level?: 2 | 3 } = $props();

  const Chart = $derived(componentOf(block.name));
</script>

<article id={block.name} class={{ wide: block.isWide, own: block.hasOwnHeader }}>
  <div class="bar">
    <svelte:element this={`h${level}`} class="title">{block.title}</svelte:element>
    <CodeButtons
      title={block.title}
      load={() => fetch(`/charts/code/${block.name}.json`).then((response) => response.json())}
    />
  </div>
  {#if block.trend && !block.hasOwnHeader}<p class="finding">{block.trend}</p>{/if}
  <div class="chart"><InView component={Chart} id={block.name} /></div>
  {#if !block.hasOwnHeader}
    <p class="about">{block.description}{block.note ? `. ${block.note}` : ''}</p>
  {/if}
</article>

<style>
  article {
    display: flex;
    flex-direction: column;
    min-width: 0;
    padding: 1.35rem 1.75rem 1.6rem;
    /* Neighbours share their line, and a place without a chart has none. */
    box-shadow: 0 0 0 1px var(--line);
    scroll-margin-top: var(--above);
  }
  .wide {
    grid-column: 1 / -1;
  }
  .bar {
    display: flex;
    align-items: center;
  }
  .bar .title {
    flex: 1;
    min-width: 0;
    margin: 0;
    color: var(--muted);
    font-size: 0.85rem;
    font-weight: 500;
    letter-spacing: 0;
  }
  /* With a mouse, the buttons come when they are wanted. */
  @media (hover: hover) {
    .bar :global(.code-buttons) {
      opacity: 0;
      transition: opacity 0.15s;
    }
    article:is(:hover, :focus-within) .bar :global(.code-buttons) {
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
</style>
