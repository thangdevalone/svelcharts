<script lang="ts">
  import Code from '#lib/components/Code.svelte';
  import Install from '#lib/components/Install.svelte';
  import Compare from '#lib/landing/Compare.svelte';
  import Gallery from '#lib/landing/Gallery.svelte';
  import Orders from '#lib/landing/Orders.svelte';
  import OwnShape from '#lib/landing/OwnShape.svelte';
  import OwnTheme from '#lib/landing/OwnTheme.svelte';
  import OwnTooltip from '#lib/landing/OwnTooltip.svelte';
  import Playground from '#lib/landing/Playground.svelte';
  import { github } from '#lib/links.js';

  let { data } = $props();
</script>

<svelte:head>
  <title>svelcharts: charts for Svelte 5 with the Recharts API</title>
  <meta
    name="description"
    content="Composable SVG charts for Svelte 5. The components and props of Recharts, rendered on the server, with keyboard control built in."
  />
</svelte:head>

<div class="landing">
  <section class="container hero">
    <div>
      <h1>Charts for Svelte&nbsp;5</h1>
      <p class="lead">Build charts from components, with the API you know from Recharts.</p>
      <p class="actions">
        <a class="button primary" href="/docs/">Get started</a>
        <a class="button" href="/examples/">See examples</a>
      </p>
    </div>
    <Install commands={data.install} />
  </section>

  <section class="container play" aria-label="Try it">
    <Playground templates={data.templates} />
  </section>

  <section class="container">
    <h2>All the charts of Recharts</h2>
    <p class="lead">Also scatter, funnel, radial bar, sankey and sunburst. <a href="/examples/">See them all</a></p>
    <Gallery />
  </section>

  <section class="container">
    <h2>Your first chart</h2>
    <p class="lead">Install the package and paste this into a component. There is no stylesheet and no setup.</p>
    <div class="pair">
      <Code {...data.orders} label="Source of the chart" />
      <div class="result"><Orders /></div>
    </div>
  </section>

  <section class="container">
    <h2>Change any part of it</h2>
    <p class="lead">
      Replace shapes and tooltips with your own markup, or set colours with CSS.
      <a href="/docs/customising/">Learn how to customise</a>
    </p>
    <div class="own">
      <article>
        <h3>Shapes</h3>
        <OwnShape />
      </article>
      <article>
        <h3>Tooltips</h3>
        <OwnTooltip />
      </article>
      <article>
        <h3>Themes</h3>
        <OwnTheme />
      </article>
    </div>
  </section>

  <section class="container">
    <h2>Smaller and faster than Recharts</h2>
    <p class="lead">Ten times faster with a lot of data, and half the download.</p>
    <div class="sides">
      <div>
        <h3>Drawing 10,000 points</h3>
        <Compare title="Main thread time" unit="ms" svelcharts={47} recharts={502} />
      </div>
      <div>
        <h3>Download size of a line chart</h3>
        <Compare title="Size with gzip" unit="KB" svelcharts={59.7} recharts={117.7} />
      </div>
    </div>
    <p class="note">
      Recharts 3.11.3 in Chrome 159 on a desktop. Sizes are with gzip, without the framework.
      <a href="{github}/tree/main/packages/parity/bench">See the benchmark</a>
    </p>
  </section>

  <section class="container">
    <h2>Coming from Recharts?</h2>
    <p class="lead">
      Components and props keep their names. Elements passed as props become snippets, and events are lowercase.
      <a href="/docs/migrate/">Read the migration guide</a>
    </p>
    <div class="sides">
      <div>
        <h3>Recharts</h3>
        <Code {...data.recharts} label="Recharts code" />
      </div>
      <div>
        <h3>svelcharts</h3>
        <Code {...data.svelcharts} label="svelcharts code" />
      </div>
    </div>
  </section>
</div>

<style>
  section {
    padding-top: 7rem;
  }
  h1 {
    margin: 0;
    font-size: clamp(2.5rem, 5.2vw, 3.75rem);
    line-height: 1.05;
    letter-spacing: -0.04em;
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
    max-width: 44rem;
    text-wrap: balance;
    margin: 0 0 2.5rem;
    font-size: 1.1rem;
  }

  .hero {
    display: grid;
    grid-template-columns: minmax(0, 1fr) minmax(0, 24rem);
    align-items: end;
    gap: 2rem 4rem;
    padding-top: 5rem;
  }
  .hero .lead {
    margin: 1rem 0 1.75rem;
    font-size: 1.2rem;
  }
  .hero :global(.code) {
    margin-bottom: 0;
  }
  .actions {
    display: flex;
    flex-wrap: wrap;
    gap: 0.6rem;
    margin: 0;
  }
  .play {
    padding-top: 3rem;
  }

  .pair,
  .sides {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 2rem 3.5rem;
  }
  .pair {
    grid-template-columns: minmax(0, 13fr) minmax(0, 8fr);
    gap: 2rem 2.5rem;
    align-items: center;
  }
  .pair :global(.code),
  .sides :global(.code) {
    margin: 0;
  }
  .result {
    min-width: 0;
  }
  .own {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 2.5rem 3.5rem;
  }
  .own article {
    position: relative;
    min-width: 0;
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
      padding-top: 5rem;
    }
    .hero {
      padding-top: 3rem;
    }
    .play {
      padding-top: 2rem;
    }
    .hero,
    .pair,
    .sides,
    .own {
      grid-template-columns: minmax(0, 1fr);
    }
  }
</style>
