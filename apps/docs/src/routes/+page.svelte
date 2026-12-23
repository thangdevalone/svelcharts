<script lang="ts">
  import Code from '#lib/components/Code.svelte';
  import Install from '#lib/components/Install.svelte';
  import Builder from '#lib/landing/Builder.svelte';
  import Compare from '#lib/landing/Compare.svelte';
  import Gallery from '#lib/landing/Gallery.svelte';
  import InView from '#lib/landing/InView.svelte';
  import Live from '#lib/landing/Live.svelte';
  import Orders from '#lib/landing/Orders.svelte';
  import OwnShape from '#lib/landing/OwnShape.svelte';
  import OwnTheme from '#lib/landing/OwnTheme.svelte';
  import OwnTooltip from '#lib/landing/OwnTooltip.svelte';
  import Playground from '#lib/landing/Playground.svelte';
  import { github } from '#lib/links.js';

  let { data } = $props();

  let isOld = $state(false);
  let isCopied = $state(false);
  async function copyInstall() {
    await navigator.clipboard.writeText('npm install svelcharts');
    isCopied = true;
    setTimeout(() => (isCopied = false), 1500);
  }
</script>

<svelte:head>
  <title>svelcharts: charts for Svelte with the Recharts API</title>
  <meta
    name="description"
    content="Composable SVG charts for Svelte 3, 4 and 5. The components and props of Recharts, rendered on the server, with keyboard control built in."
  />
</svelte:head>

<div class="landing">
  <section class="hero">
    <div class="container">
      <div class="start">
        <h1>Write Svelte.<br />Get a chart.</h1>
        <div>
          <p>Every part of a chart is a component: lines, bars, axes, tooltips. The names are those of Recharts.</p>
          <p class="actions">
            <a class="button primary" href="/docs/">Get started</a>
            <button type="button" class="button command" onclick={copyInstall}>
              <code>npm install svelcharts</code>
              <span aria-live="polite">{isCopied ? 'Copied' : 'Copy'}</span>
            </button>
          </p>
        </div>
      </div>
      <Builder />
    </div>
  </section>

  <section class="container">
    <h2>All the charts of Recharts</h2>
    <p class="lead">Also scatter, sunburst and mixtures of them. <a href="/examples/">See them all</a></p>
    <Gallery />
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
      <div class="result"><InView><Orders /></InView></div>
    </div>
  </section>

  <section class="container">
    <h2>Change it, then copy the code</h2>
    <p class="lead">Choose the kind of chart, the corners and the colours.</p>
    <Playground templates={data.templates} />
  </section>

  <section class="container">
    <h2>Or draw it your way</h2>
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

  <section class="speed">
    <div class="container">
      <h2>Fast enough to move</h2>
      <p class="lead">Ten times faster than Recharts with a lot of data, and half the download.</p>
      <Live />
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
    </div>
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
    color: #fff;
    font-size: clamp(3rem, 7.4vw, 6rem);
    line-height: 0.95;
    letter-spacing: -0.055em;
  }
  h2 {
    margin: 0 0 0.6rem;
    font-size: clamp(1.9rem, 3.8vw, 2.9rem);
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

  .hero,
  .speed {
    color: #b4b8c4;
    background: #0f1117;
  }
  .hero {
    overflow: clip;
    padding-block: 3.75rem 5.5rem;
    background: radial-gradient(60rem 34rem at 78% 58%, #ff3e0038, transparent 70%), #0f1117;
  }
  .hero .container {
    width: min(1240px, 100% - 2.5rem);
  }
  .start {
    display: grid;
    grid-template-columns: minmax(0, 1fr) minmax(0, 28rem);
    align-items: end;
    gap: 1.5rem 3rem;
    margin-bottom: 2.75rem;
  }
  .start p {
    margin: 0;
    font-size: 1.15rem;
  }
  .start .actions {
    display: flex;
    flex-wrap: wrap;
    gap: 0.6rem;
    margin-top: 1.25rem;
    font-size: 1rem;
  }
  .command {
    display: flex;
    align-items: center;
    gap: 0.9rem;
  }
  .command code {
    padding: 0;
    border: 0;
    background: none;
  }
  .command span {
    min-width: 3.4rem;
    color: #ff9b78;
    text-align: left;
  }
  .hero .button {
    color: #fff;
    background: none;
    border-color: #ffffff40;
  }
  .hero .button:hover {
    background: #ffffff14;
  }
  .hero .button.primary {
    color: #14161f;
    background: #fff;
    border-color: #fff;
  }
  .hero .button.primary:hover {
    background: #ffe3d9;
  }
  .speed {
    margin-top: 7rem;
    padding-block: 5.5rem;
  }
  .speed h2,
  .speed h3 {
    color: #fff;
  }
  .speed .note {
    color: #a2a7b5;
  }
  .speed a {
    color: #ff9b78;
  }
  .versions {
    display: inline-flex;
    margin-top: 1rem;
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
    margin-top: 0.5rem;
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
      padding-block: 3rem 3.5rem;
    }
    .speed {
      margin-top: 5rem;
      padding-block: 4rem;
    }
    .start,
    .pair,
    .sides,
    .own {
      grid-template-columns: minmax(0, 1fr);
    }
  }
</style>
