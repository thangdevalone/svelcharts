<script lang="ts">
  import Code from '#lib/components/Code.svelte';
  import Install from '#lib/components/Install.svelte';
  import Compare from '#lib/landing/Compare.svelte';
  import Dino from '#lib/landing/Dino.svelte';
  import Mosaic from '#lib/landing/Mosaic.svelte';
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
  <section class="hero">
    <div class="container">
      <div class="intro">
        <h1>Charts for Svelte&nbsp;5</h1>
        <p>
          The components and props of Recharts, as native Svelte. Drawn on the server, driven by mouse, touch and keys.
        </p>
        <p class="actions">
          <a class="button primary" href="/docs/">Get started</a>
          <a class="button" href="/examples/">Examples</a>
        </p>
      </div>
      <Dino />
    </div>
  </section>

  <section class="play">
    <div class="container">
      <h2>Change it, and the code follows</h2>
      <Playground templates={data.templates} />
    </div>
  </section>

  <section class="flush">
    <div class="container"><h2>One set of parts, every chart</h2></div>
    <Mosaic />
  </section>

  <section class="container">
    <h2>One file, one chart</h2>
    <Install commands={data.install} />
    <div class="pair first">
      <Code {...data.orders} label="Source of the chart" />
      <div class="field" style:background="#00bfa5"><Orders /></div>
    </div>
  </section>

  <section class="container own">
    <h2>Make it yours</h2>
    <div class="pair">
      <div class="field" style:background="#ffc01f">
        <h3>Your own shape</h3>
        <OwnShape />
      </div>
      <Code {...data.shape} label="Code of the shape" />
    </div>
    <div class="pair">
      <Code {...data.tooltip} label="Code of the tooltip" />
      <div class="field" style:background="#c4ceff">
        <h3>Your own tooltip</h3>
        <OwnTooltip />
      </div>
    </div>
    <div class="pair">
      <div class="field" style:background="#ececf0">
        <h3>Your own theme, with CSS</h3>
        <OwnTheme />
      </div>
      <Code {...data.theme} label="Code of the theme" />
    </div>
    <p class="more">
      <a href="/docs/themes/">Ready-made themes</a>
      <a href="/docs/customising/">All ways to customise</a>
    </p>
  </section>

  <section class="speed">
    <div class="container">
      <h2>Ten times faster than Recharts with 10,000 points, at half the size</h2>
      <div class="sides">
        <div>
          <h3>Time to draw 10,000 points</h3>
          <Compare title="Main thread time" unit="ms" svelcharts={47} recharts={502} />
        </div>
        <div>
          <h3>Code of a typical line chart</h3>
          <Compare title="Size with gzip" unit="KB" svelcharts={59.7} recharts={117.7} />
        </div>
      </div>
      <p>
        Recharts 3.11.3, Chrome 159 on a desktop. Sizes are with gzip and without the framework.
        <a href="{github}/tree/main/packages/parity/bench">See the benchmark</a>
      </p>
      <p>758 drawings match Recharts to 0.01 px, in Chrome, Firefox and WebKit. Real phones are not tested yet.</p>
    </div>
  </section>

  <section class="container last">
    <h2>Coming from Recharts?</h2>
    <p class="lead">
      Components and props keep their names. Elements passed as props become snippets, and events are lowercase.
      <a href="/docs/migrate/">Read the migration guide</a>
    </p>
    <div class="pair">
      <div class="before">
        <h3>Recharts</h3>
        <Code {...data.recharts} label="Recharts code" />
      </div>
      <div class="after">
        <h3>svelcharts</h3>
        <Code {...data.svelcharts} label="svelcharts code" />
      </div>
    </div>
  </section>
</div>

<style>
  section {
    padding-block: 7rem 0;
  }
  h1,
  h2 {
    font-weight: 850;
    font-stretch: 120%;
    letter-spacing: -0.045em;
    margin: 0;
  }
  h2 {
    max-width: 24ch;
    margin-bottom: 2.5rem;
    font-size: clamp(2.1rem, 5vw, 3.9rem);
    line-height: 1;
  }
  h3 {
    margin: 0;
    font-size: 1.25rem;
  }

  .hero {
    padding-block: 0;
    background: #c4ceff;
  }
  /* The steps of the tail leave the upper left free for the words. */
  .hero .container {
    display: grid;
    width: min(1320px, 100% - 2.5rem);
  }
  .hero .container > :global(*) {
    grid-area: 1 / 1;
  }
  .hero :global(.dino) {
    height: clamp(30rem, 48vw, 40.5rem);
  }
  .intro {
    z-index: 1;
    justify-self: start;
    align-self: start;
    max-width: 48%;
    padding-top: clamp(1rem, 2.5vw, 2.5rem);
    pointer-events: none;
  }
  .intro > * {
    pointer-events: auto;
  }
  h1 {
    font-size: clamp(3rem, 7.1vw, 6.1rem);
    line-height: 0.9;
  }
  .intro p {
    max-width: 29rem;
    margin: 1.25rem 0 0;
    color: var(--ink);
    font-size: 1.1rem;
    font-weight: 500;
    line-height: 1.45;
  }
  .intro .actions {
    display: flex;
    flex-wrap: wrap;
    gap: 0.6rem;
  }
  .hero .button:not(.primary) {
    background: none;
  }

  .play {
    padding-block: 6rem;
    background: var(--ink);
  }
  .play h2 {
    color: #fff;
  }
  .play :global(.source) {
    background: #26262e;
  }

  .pair {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    overflow: hidden;
    border-radius: 12px;
  }
  .first {
    grid-template-columns: minmax(0, 13fr) minmax(0, 8fr);
  }
  .pair + .pair {
    margin-top: 1.25rem;
  }
  .pair :global(.code) {
    margin: 0;
    padding: 1.25rem 0.75rem;
    border: 0;
    border-radius: 0;
    background: var(--ink);
  }
  .pair :global(.code button),
  .play :global(.code button) {
    border-color: #55555f;
    color: #d4d4dc;
    background: var(--ink);
  }
  .field {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    align-content: center;
    gap: 1.5rem;
    min-width: 0;
    padding: 2rem;
    accent-color: var(--ink);
    --chart-text: var(--ink);
  }
  .landing :global(.install) {
    margin-bottom: 1.25rem;
  }
  .more {
    display: flex;
    flex-wrap: wrap;
    gap: 0.5rem 2rem;
    margin: 1.75rem 0 0;
    font-weight: 700;
  }
  a {
    color: var(--ink);
    text-underline-offset: 0.2em;
  }

  .speed {
    margin-top: 7rem;
    padding-block: 6rem;
    color: var(--ink);
    background: #ff4a1c;
  }
  .sides {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 2.5rem 4rem;
    margin-bottom: 2rem;
  }
  .speed p {
    margin: 0.5rem 0 0;
    font-weight: 500;
  }

  .lead {
    max-width: 42rem;
    margin: -1.25rem 0 2rem;
    font-size: 1.15rem;
  }
  .before,
  .after {
    min-width: 0;
    padding: 2rem 1.25rem 1rem;
  }
  .before {
    background: #ececf0;
  }
  .after {
    background: var(--ink);
  }
  .before h3,
  .after h3 {
    padding-left: 1.1rem;
  }
  .after h3 {
    color: #fff;
  }
  .before :global(.code),
  .after :global(.code) {
    padding: 0.5rem 0 1rem;
    background: none;
  }
  .before :global(.code button) {
    border-color: #c9c9d2;
    color: var(--muted);
    background: #fff;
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
  /* Grey would be hard to read on a colour. */
  .field :global(:is(.recharts-cartesian-axis-tick-label, .recharts-cartesian-axis-tick-value)) {
    fill: var(--chart-text) !important;
  }

  @media (max-width: 1100px) {
    .hero :global(.dino) {
      height: auto;
    }
    .hero :global(.stage) {
      height: 52vw;
    }
  }
  @media (max-width: 900px) {
    section {
      padding-block: 4.5rem 0;
    }
    .speed,
    .play {
      padding-block: 4rem;
    }
    .speed {
      margin-top: 4.5rem;
    }
    .hero {
      padding-block: 0;
    }
    .hero .container > :global(*) {
      grid-area: auto;
    }
    .intro {
      max-width: none;
      margin-bottom: 1.5rem;
    }
    .hero :global(.stage) {
      height: 68vw;
    }
    .pair,
    .first,
    .sides {
      grid-template-columns: minmax(0, 1fr);
    }
    /* The drawing first, then how it is made. */
    .own .field {
      order: -1;
    }
    .field {
      padding: 1.5rem 1.25rem;
    }
  }
</style>
