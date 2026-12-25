<script lang="ts">
  import { categories } from '#lib/blocks/index.js';
  import { palettes, toPageCss } from '#lib/blocks/palettes.js';
  import Block from '#lib/components/Block.svelte';
  import Code from '#lib/components/Code.svelte';
  import Install from '#lib/components/Install.svelte';
  import Palette from '#lib/components/Palette.svelte';
  import Seo from '#lib/components/Seo.svelte';
  import { github, npm } from '#lib/links.js';
  import Compare from '#lib/landing/Compare.svelte';
  import HeroGlobe from '#lib/landing/HeroGlobe.svelte';
  import InView from '#lib/landing/InView.svelte';
  import Orders from '#lib/landing/Orders.svelte';
  import Playground from '#lib/landing/Playground.svelte';

  let { data } = $props();

  let isOld = $state(false);
  /** The globe has the colours that the reader chooses for the charts. */
  let palette = $state(0);

  const all = categories.flatMap(({ blocks }) => blocks);
  const count = all.length;
  const names = [
    'BarInteractive',
    'MapDotsRoutes',
    'AreaGradient',
    'LineMultiple',
    'TreemapStorage',
    'HeatmapWeek',
    'PieDonutText',
    'CandleVolume',
    'SankeyMoney',
    'BarStacked',
  ];
  const description =
    'A chart library for Svelte 3, 4 and 5 with the components and props of Recharts. Lines, bars, pies, maps, a globe and more, as SVG that renders on the server.';
  /** What svelcharts is, for search engines. Only facts that can be read on the page or in the repository. */
  const graph = $derived([
    { '@type': 'WebSite', '@id': `${data.canonical}#site`, name: 'svelcharts', url: data.canonical },
    {
      '@type': 'SoftwareSourceCode',
      '@id': `${data.canonical}#library`,
      name: 'svelcharts',
      description,
      url: data.canonical,
      image: `${data.canonical}og.png`,
      codeRepository: github,
      programmingLanguage: ['Svelte', 'TypeScript'],
      runtimePlatform: 'Svelte 3, 4 and 5',
      license: 'https://opensource.org/license/mit',
      version: data.version,
      isAccessibleForFree: true,
      sameAs: [github, npm],
    },
  ]);
  const featured = names.flatMap((name) => all.find((block) => block.name === name) ?? []);
</script>

<Seo title="Svelte charts and maps with the Recharts API | svelcharts" {description} {graph} />

<div class="landing" style={toPageCss(palettes[palette]!.colours).join('')}>
  <section class="hero">
    <div class="container">
      <div>
        <h1>Charts for Svelte</h1>
        <p>
          svelcharts is a chart library that looks good from the start. You can change every part, and the API is the
          one of Recharts.
        </p>
        <p class="actions">
          <a class="button primary" href="/docs/">Get started</a>
          <a class="button" href="/charts/">Browse charts</a>
        </p>
      </div>
      <InView component={HeroGlobe} id="HeroGlobe" />
    </div>
  </section>

  <section class="examples" aria-labelledby="examples">
    <div class="container">
      <h2 id="examples" class="hidden">Svelte charts to copy</h2>
      <Palette bind:selected={palette}>
        <div class="board">
          {#each featured as block (block.name)}<Block {block} />{/each}
        </div>
      </Palette>
      <p class="all"><a class="button" href="/charts/">See all {count} charts</a></p>
    </div>
  </section>

  <section>
    <div class="container">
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
        <InView component={Orders} id="Orders" />
      </div>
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
        <Compare title="Main thread time" unit="ms" svelcharts={28} recharts={208} />
      </div>
      <div>
        <h3>Download size of a line chart</h3>
        <Compare title="Size with gzip" unit="KB" svelcharts={62.3} recharts={117.7} />
      </div>
    </div>
    <p class="note">
      Recharts 3.11.3 in Chrome 159 on a desktop, svelcharts with Svelte 5. Sizes are with gzip, without the framework.
      <a href="/docs/performance/#compared-with-recharts">See all measurements</a>
    </p>
  </section>
</div>

<style>
  section {
    padding-top: 6.5rem;
  }
  .hero {
    padding: 0;
  }
  .hero > div {
    display: grid;
    grid-template-columns: minmax(0, 1fr) minmax(0, min(32rem, 44vw));
    align-items: center;
    gap: 2rem 4rem;
    padding-top: 0.75rem;
  }
  h1 {
    margin: 0 0 1.5rem;
    font-size: clamp(3.1rem, 6.4vw, 5.75rem);
    line-height: 0.94;
    letter-spacing: -0.055em;
  }
  .hero p {
    max-width: 30rem;
    margin: 0;
    font-size: 1.2rem;
  }
  .hero .actions {
    display: flex;
    flex-wrap: wrap;
    gap: 0.6rem;
    margin-top: 1.75rem;
    font-size: 1.05rem;
  }
  .hero .button {
    padding: 0.8rem 1.4rem;
    border-radius: 10px;
  }
  .all {
    margin: 2rem 0 0;
    text-align: center;
  }
  .examples {
    margin-top: 1rem;
    padding: 0;
  }
  /* Seen by screen readers and search engines. The charts speak for themselves. */
  .hidden {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip-path: inset(50%);
  }
  .board {
    display: grid;
    grid-template-columns: repeat(6, minmax(0, 1fr));
    /* A narrow chart fills the place beside a wide one. */
    grid-auto-flow: dense;
    gap: 1.25rem;
  }
  /* White like the page. The colour is in the charts. */
  .board > :global(article) {
    border-radius: 18px;
    background: var(--page);
    box-shadow: inset 0 0 0 1px var(--line);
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
    border: 1px solid var(--line);
    border-radius: 9px;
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
    color: var(--page);
    background: var(--ink);
  }
  .versions + :global(.code) {
    margin-block: 0.5rem 0;
  }
  .note {
    margin: 1.25rem 0 0;
    color: var(--muted);
    font-size: 0.93rem;
  }

  /* The colours of the series are too light for text. The mark beside it tells which one it is. */
  .landing :global(:is(.recharts-legend-item-text, .recharts-tooltip-item)) {
    color: var(--text) !important;
  }

  @media (max-width: 900px) {
    section {
      padding-top: 4.5rem;
    }
    .examples {
      margin-top: 1.5rem;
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
    .hero > div {
      grid-template-columns: minmax(0, 1fr);
      padding: 1.5rem 0 0;
    }
    .hero :global(.globe) {
      width: min(100%, 26rem);
      margin-inline: auto;
    }
    .board > :global(*) {
      grid-column: 1 / -1;
    }
  }
</style>
