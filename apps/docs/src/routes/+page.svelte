<script lang="ts">
  import Code from '#lib/components/Code.svelte';
  import Install from '#lib/components/Install.svelte';
  import Bars from '#lib/examples/Bars.svelte';
  import Bubbles from '#lib/examples/Bubbles.svelte';
  import Composed from '#lib/examples/Composed.svelte';
  import CustomTooltip from '#lib/examples/CustomTooltip.svelte';
  import Dark from '#lib/examples/Dark.svelte';
  import StackedAreas from '#lib/examples/StackedAreas.svelte';
  import { github, npm } from '#lib/links.js';
  import First from '#lib/examples/First.svelte';
  import Simple from '#lib/examples/Simple.svelte';

  let { data } = $props();
</script>

<svelte:head>
  <title>svelcharts: charts for Svelte 5 with the Recharts API</title>
  <meta
    name="description"
    content="Composable SVG charts for Svelte 5. The components and props of Recharts, rendered on the server, with keyboard control built in."
  />
</svelte:head>

<div class="container">
  <section class="hero">
    <div class="intro">
      <h1>Charts for Svelte 5, with the API you know from Recharts</h1>
      <p>
        Build a chart from components: an axis, a grid, a line. It renders on the server, answers to mouse and keyboard,
        and needs no configuration to look right.
      </p>
      <Install commands={data.install} />
      <p class="actions">
        <a class="button primary" href="/docs/">Get started</a>
        <a class="button" href="/examples/">See examples</a>
      </p>
      <p class="status">
        Early release, version {data.version}: lines, bars, areas, scatter and combined charts are ready. Pie and radar
        charts are on the <a href="/docs/roadmap/">roadmap</a>.
      </p>
    </div>
    <div class="demo"><Simple /></div>
  </section>

  <section>
    <h2>Copy this, and you have a chart</h2>
    <p>Hover it, or focus it and use the arrow keys.</p>
    <div class="split">
      <Code {...data.first} label="Source of the chart" />
      <div class="panel"><First /></div>
    </div>
  </section>

  <section>
    <h2>Lines, bars, areas, points</h2>
    <p>And any mixture of them in one chart. <a href="/examples/">See all examples with their code</a></p>
    <div class="gallery">
      <div class="panel"><Bars /></div>
      <div class="panel"><StackedAreas /></div>
      <div class="panel"><Composed /></div>
      <div class="panel"><Bubbles /></div>
    </div>
  </section>

  <section>
    <h2>Coming from Recharts?</h2>
    <p>
      Component names and props are the same. Elements passed as props become snippets, and events are lowercase, as
      everywhere in Svelte. <a href="/docs/migrate/">What changes, in detail</a>
    </p>
    <div class="split">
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

  <section>
    <h2>What you get</h2>
    <dl>
      <div>
        <dt>The same picture as Recharts</dt>
        <dd>Every change is compared with Recharts 3.11.3: 160 charts, drawn by both, equal to 0.01 pixels.</dd>
      </div>
      <div>
        <dt>Charts in the HTML</dt>
        <dd>
          The server sends the finished drawing. Visitors see it before any script runs, and it does not flicker after.
        </dd>
      </div>
      <div>
        <dt>Room for a lot of data</dt>
        <dd>10,000 points appear about ten times as fast as in Recharts, in a bundle 40% smaller.</dd>
      </div>
      <div>
        <dt>Works without a mouse</dt>
        <dd>Arrow keys move from point to point, and screen readers hear the values. Reduced motion is respected.</dd>
      </div>
    </dl>
    <p class="note">
      Measured with production builds in Chrome 159 on a desktop: main thread time to show the chart 44 and 503 ms, gzip
      size 69.8 and 117.7 KB without the framework.
      <a href="https://github.com/thangdevalone/svelcharts/tree/main/packages/parity/bench">Run it yourself</a>
    </p>
  </section>

  <section>
    <h2>Make it yours</h2>
    <p>
      Replace any part with your own markup, and use CSS variables as colours. <a href="/examples/">All examples</a>
    </p>
    <div class="split">
      <div class="panel"><CustomTooltip /></div>
      <div class="panel"><Dark /></div>
    </div>
  </section>

  <section>
    <h2>Documentation</h2>
    <ul class="links">
      <li><a href="/docs/">Get started</a>Install it and draw the first chart</li>
      <li><a href="/docs/axes/">Guides</a>Every kind of chart, axes, tooltip, styling, events</li>
      <li><a href="/docs/ssr/">Server rendering</a>Use it with SvelteKit</li>
      <li><a href="/docs/migrate/">Migrate from Recharts</a>What to change, side by side</li>
      <li><a href="/docs/api/">API reference</a>Every component, prop and type</li>
      <li><a href="/docs/troubleshooting/">Troubleshooting</a>When a chart does not show up</li>
      <li><a href={github}>GitHub</a>Source code, issues and development</li>
      <li><a href={npm}>npm</a>The package and its versions</li>
    </ul>
  </section>
</div>

<style>
  .hero {
    display: grid;
    grid-template-columns: minmax(0, 5fr) minmax(0, 6fr);
    gap: 3rem;
    align-items: center;
    padding-block: 4rem 2rem;
  }
  .hero p {
    font-size: 1.1rem;
  }
  .hero .status {
    font-size: 0.95rem;
    color: var(--muted);
  }
  .actions {
    display: flex;
    flex-wrap: wrap;
    gap: 0.75rem;
  }
  .demo,
  .panel {
    border: 1px solid var(--line);
    border-radius: 12px;
    padding: 1rem;
    min-width: 0;
  }
  .panel {
    overflow-x: auto;
    align-self: start;
    margin-top: 1rem;
  }
  .split,
  .gallery {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 1.5rem;
  }
  .split h3 {
    margin-top: 0.5rem;
  }
  dl {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 1.5rem 3rem;
    margin: 1.5rem 0;
  }
  dt {
    font-weight: 600;
    color: var(--ink);
  }
  dd {
    margin: 0.25rem 0 0;
  }
  .note {
    font-size: 0.9rem;
    color: var(--muted);
  }
  .links {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(230px, 1fr));
    gap: 1.25rem 2rem;
    list-style: none;
    padding: 0;
  }
  .links a {
    display: block;
    font-weight: 600;
  }
  @media (max-width: 860px) {
    .hero,
    .split,
    .gallery,
    dl {
      grid-template-columns: minmax(0, 1fr);
    }
    .hero {
      padding-top: 2rem;
      gap: 1.5rem;
    }
  }
</style>
