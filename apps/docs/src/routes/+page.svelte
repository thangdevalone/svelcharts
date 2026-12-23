<script lang="ts">
  import { categories } from '#lib/blocks/index.js';
  import Block from '#lib/components/Block.svelte';
  import Code from '#lib/components/Code.svelte';
  import Install from '#lib/components/Install.svelte';
  import Palette from '#lib/components/Palette.svelte';
  import Compare from '#lib/landing/Compare.svelte';
  import InView from '#lib/landing/InView.svelte';
  import Orders from '#lib/landing/Orders.svelte';
  import Playground from '#lib/landing/Playground.svelte';
  import { github } from '#lib/links.js';

  let { data } = $props();

  let isOld = $state(false);

  const all = categories.flatMap(({ blocks }) => blocks);
  const count = all.length;
  const names = [
    'BarInteractive',
    'MapDotsRoutes',
    'PieDonutText',
    'LineMultiple',
    'TreemapStorage',
    'HeatmapWeek',
    'BoxDefault',
    'CandleVolume',
    'SankeyMoney',
    'BarStacked',
  ];
  const featured = names.flatMap((name) => all.find((block) => block.name === name) ?? []);
</script>

<svelte:head>
  <title>svelcharts: charts for Svelte with the Recharts API</title>
  <meta
    name="description"
    content="Composable SVG charts and maps for Svelte 3, 4 and 5. The components and props of Recharts, rendered on the server, with keyboard control built in."
  />
</svelte:head>

<div class="landing">
  <section class="container hero">
    <h1>Charts for Svelte</h1>
    <div>
      <p>They look good from the start, and you can change every part. The API is the one of Recharts.</p>
      <p class="actions">
        <a class="button primary" href="/docs/">Get started</a>
        <a class="button" href="/charts/">Browse charts</a>
      </p>
    </div>
  </section>

  <section class="examples" aria-label="Examples">
    <div class="container">
      <Palette>
        <div class="board">
          {#each featured as block (block.name)}<Block {block} />{/each}
        </div>
      </Palette>
      <p class="all"><a class="button" href="/charts/">See all {count} charts</a></p>
    </div>
  </section>

  <section class="container">
    <h2>Start in a minute</h2>
    <p class="lead">Install the package and paste this into a component. There is no stylesheet and no setup.</p>
    <div class="pair">
      <div>
        <Install commands={data.install} />
        <div class="versions" role="group" aria-label="Your version of Svelte">
          <button type="button" aria-pressed={!isOld} onclick={() => (isOld = false)}>Svelte 5</button>
          <button type="button" aria-pressed={isOld} onclick={() => (isOld = true)}>Svelte 3 and 4</button>
        </div>
        <Code {...isOld ? data.ordersOld : data.orders} label="Source of the chart" />
      </div>
      <InView><Orders /></InView>
    </div>
  </section>

  <section class="container">
    <h2>Change it, then copy the code</h2>
    <p class="lead">
      Shapes, tooltips and whole themes can be your own as well.
      <a href="/docs/customising/">Learn how to customise</a>
    </p>
    <Playground templates={data.templates} />
  </section>

  <section class="container">
    <h2>Smaller and faster than Recharts</h2>
    <p class="lead">
      The names of components and props are the same, so your charts move over with few changes.
      <a href="/docs/migrate/">Read the migration guide</a>
    </p>
    <div class="sides">
      <div>
        <h3>Drawing 10,000 points</h3>
        <Compare title="Main thread time" unit="ms" svelcharts={47} recharts={502} />
      </div>
      <div>
        <h3>Download size of a line chart</h3>
        <Compare title="Size with gzip" unit="KB" svelcharts={61.5} recharts={117.7} />
      </div>
    </div>
    <p class="note">
      Recharts 3.11.3 in Chrome 159 on a desktop, svelcharts with Svelte 5. Sizes are with gzip, without the framework.
      <a href="{github}/tree/main/packages/parity/bench">See the benchmark</a>
    </p>
  </section>
</div>

<style>
  section {
    padding-top: 6.5rem;
  }
  .hero {
    display: grid;
    grid-template-columns: minmax(0, 7fr) minmax(0, 5fr);
    align-items: end;
    gap: 1.25rem 3rem;
    padding-top: 4.5rem;
  }
  h1 {
    margin: 0;
    font-size: clamp(2.9rem, 7vw, 5.25rem);
    line-height: 0.98;
    letter-spacing: -0.05em;
  }
  .hero p {
    margin: 0;
    font-size: 1.15rem;
  }
  .hero .actions {
    display: flex;
    flex-wrap: wrap;
    gap: 0.6rem;
    margin-top: 1.1rem;
    font-size: 1rem;
  }
  .all {
    margin: 2rem 0 0;
    text-align: center;
  }
  .examples {
    margin-top: 3rem;
    padding-block: 1.5rem 3rem;
    background: var(--board);
  }
  .board {
    display: grid;
    grid-template-columns: repeat(6, minmax(0, 1fr));
    gap: 1rem;
  }
  .board > :global(*) {
    grid-column: span 2;
  }
  .board > :global(#BarInteractive) {
    grid-column: 1 / -1;
  }
  .board > :global(:is(#SankeyMoney, #MapDotsRoutes, #CandleVolume)) {
    grid-column: span 4;
  }
  h2 {
    margin: 0 0 0.6rem;
    font-size: clamp(1.6rem, 3vw, 2.1rem);
    letter-spacing: -0.03em;
  }
  h3 {
    margin: 0 0 1rem;
    font-size: 1.05rem;
  }
  .lead {
    max-width: 46rem;
    margin: 0 0 2.25rem;
    font-size: 1.1rem;
  }
  .pair,
  .sides {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 2rem 3.5rem;
  }
  .pair {
    grid-template-columns: minmax(0, 13fr) minmax(0, 9fr);
    align-items: center;
    gap: 2rem 2.5rem;
  }
  .versions {
    display: inline-flex;
    margin-top: 0.5rem;
    padding: 3px;
    border-radius: 9px;
    background: var(--tint);
  }
  .versions button {
    padding: 0.3rem 0.8rem;
    border: 0;
    border-radius: 7px;
    color: var(--text);
    background: none;
    font: inherit;
    font-size: 0.9rem;
    font-weight: 600;
    cursor: pointer;
  }
  .versions button[aria-pressed='true'] {
    color: var(--ink);
    background: #fff;
    box-shadow: 0 1px 2px #14213d33;
  }
  .versions + :global(.code) {
    margin-block: 0.5rem 0;
  }
  .note {
    margin: 1.25rem 0 0;
    color: var(--muted);
    font-size: 0.93rem;
  }

  /* Until the page runs, a chart has the size drawn on the server. It shrinks on narrow screens. */
  .landing :global(.recharts-responsive-container) {
    container-type: inline-size;
  }
  .landing :global(.recharts-responsive-container :is(.recharts-wrapper, .recharts-legend-wrapper)) {
    max-width: 100cqw;
  }
  /* The colours of the series are too light for text. The mark beside it tells which one it is. */
  .landing :global(:is(.recharts-legend-item-text, .recharts-tooltip-item)) {
    color: var(--text) !important;
  }

  @media (max-width: 900px) {
    section {
      padding-top: 4.5rem;
    }
    .hero {
      grid-template-columns: minmax(0, 1fr);
      padding-top: 2.5rem;
    }
    .examples {
      margin-top: 2rem;
      padding-block: 1.25rem 2rem;
    }
    .board > :global(*) {
      grid-column: span 3;
    }
    .board > :global(:is(#SankeyMoney, #MapDotsRoutes, #CandleVolume)) {
      grid-column: 1 / -1;
    }
    .pair,
    .sides {
      grid-template-columns: minmax(0, 1fr);
    }
  }
  @media (max-width: 680px) {
    .board > :global(*) {
      grid-column: 1 / -1;
    }
  }
</style>
