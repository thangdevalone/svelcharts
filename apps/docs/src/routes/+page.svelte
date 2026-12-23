<script lang="ts">
  import Code from '#lib/components/Code.svelte';
  import Install from '#lib/components/Install.svelte';
  import Donut from '#lib/examples/Donut.svelte';
  import RadarCompare from '#lib/examples/RadarCompare.svelte';
  import RadialGoals from '#lib/examples/RadialGoals.svelte';
  import SankeyBudget from '#lib/examples/SankeyBudget.svelte';
  import TreemapDisk from '#lib/examples/TreemapDisk.svelte';
  import Compare from '#lib/landing/Compare.svelte';
  import Growth from '#lib/landing/Growth.svelte';
  import Homes from '#lib/landing/Homes.svelte';
  import Orders from '#lib/landing/Orders.svelte';
  import OwnShape from '#lib/landing/OwnShape.svelte';
  import OwnTheme from '#lib/landing/OwnTheme.svelte';
  import OwnTooltip from '#lib/landing/OwnTooltip.svelte';
  import Playground from '#lib/landing/Playground.svelte';
  import Profit from '#lib/landing/Profit.svelte';
  import Server from '#lib/landing/Server.svelte';
  import Tasks from '#lib/landing/Tasks.svelte';
  import Temperature from '#lib/landing/Temperature.svelte';
  import Visitors from '#lib/landing/Visitors.svelte';
  import { github } from '#lib/links.js';

  let { data } = $props();

  const gallery = [
    { title: 'Area with a brush', text: 'Drag the handles to choose the days.', Chart: Visitors, isWide: true },
    { title: 'Stacked bars', text: 'With rounded ends of the stack.', Chart: Tasks },
    { title: 'Donut', text: 'With gaps and the total in the middle.', Chart: Donut },
    { title: 'Radar', text: 'Two series around the same axes.', Chart: RadarCompare },
    { title: 'Treemap', text: 'Tiles drawn by a snippet.', Chart: TreemapDisk },
    { title: 'Range and line', text: 'Combined in one chart, with a limit.', Chart: Temperature },
    { title: 'Scatter', text: 'Size as a third value.', Chart: Homes },
    { title: 'Bars with labels', text: 'Coloured by the data.', Chart: Profit },
    { title: 'Sankey', text: 'Flows from the left to the right.', Chart: SankeyBudget, isWide: true },
    { title: 'Rings', text: 'Round bars that show shares.', Chart: RadialGoals },
    { title: 'Error bars', text: 'The same on both sides, or not.', Chart: Growth },
    { title: 'Synchronised charts', text: 'Hover one, and both show the same hour.', Chart: Server, isWide: true },
  ];
</script>

<svelte:head>
  <title>svelcharts: charts for Svelte 5 with the Recharts API</title>
  <meta
    name="description"
    content="Composable SVG charts for Svelte 5. The components and props of Recharts, rendered on the server, with keyboard control built in."
  />
</svelte:head>

<div class="landing">
  <section class="hero container">
    <h1>Charts for Svelte&nbsp;5, <span>with the API of Recharts</span></h1>
    <div class="intro">
      <p class="lead">
        Build a chart from components: an axis, a grid, a line. It renders on the server and works with mouse, touch and
        keyboard.
      </p>
      <p class="actions">
        <a class="button primary" href="/docs/">Get started</a>
        <a class="button" href="/examples/">Examples</a>
      </p>
    </div>
    <Playground templates={data.templates} />
  </section>

  <section class="container">
    <div>
      <h2>One set of parts, many charts</h2>
      <p class="lead">
        Lines, bars, areas, points, pies, radars, rings, funnels, treemaps, sankeys and sunbursts. They share the same
        tooltip, legend and themes.
      </p>
      <div class="gallery">
        {#each gallery as { title, text, Chart, isWide } (title)}
          <article class={{ wide: isWide }}>
            <h3>{title}</h3>
            <p>{text}</p>
            <Chart />
          </article>
        {/each}
      </div>
      <p class="more"><a href="/examples/">See all examples with their code</a></p>
    </div>
  </section>

  <section class="field">
    <div class="container">
      <h2>A chart in one file</h2>
      <p class="lead">
        No stylesheet to import, nothing to configure. Your data is a list of objects, and the chart fills its
        container.
      </p>
      <div class="custom first">
        <div>
          <Install commands={data.install} />
          <Code {...data.orders} label="Source of the chart" />
        </div>
        <div class="stage result"><Orders /></div>
      </div>
    </div>
  </section>

  <section class="container">
    <h2>Make it yours</h2>
    <p class="lead">Set a prop, or replace a part with your own markup.</p>
    <div class="custom">
      <div>
        <h3>Your own shape</h3>
        <p>A snippet receives the place and size of each bar. Draw any SVG there.</p>
        <Code {...data.shape} label="Code of the shape" />
      </div>
      <div class="stage"><OwnShape /></div>
    </div>
    <div class="custom">
      <div>
        <h3>Your own tooltip</h3>
        <p>Plain HTML and your own styles, with the values at the pointer.</p>
        <Code {...data.tooltip} label="Code of the tooltip" />
      </div>
      <div class="stage"><OwnTooltip /></div>
    </div>
    <div class="custom">
      <div>
        <h3>Your own theme</h3>
        <p>CSS variables work wherever a colour does, so dark mode is a matter of CSS.</p>
        <Code {...data.theme} label="Code of the theme" />
      </div>
      <div class="stage"><OwnTheme /></div>
    </div>
    <p class="more">
      <a href="/docs/themes/">Light, dark and rounded themes</a> ·
      <a href="/docs/customising/">All ways to customise</a>
    </p>
  </section>

  <section class="field">
    <div class="container">
      <h2>Coming from Recharts?</h2>
      <p class="lead">
        Components and props keep their names. Elements passed as props become snippets, and events are lowercase.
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
      <p class="more"><a href="/docs/migrate/">Read the migration guide</a></p>
    </div>
  </section>

  <section class="measured">
    <div class="container">
      <h2>Ten times faster with 10,000 points, and half the size</h2>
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
      <p class="note">
        Compared with Recharts 3.11.3 in Chrome 159 on a desktop. Sizes are with gzip and without the framework.
        <a href="{github}/tree/main/packages/parity/bench">See the benchmark</a>
      </p>
      <dl>
        <div>
          <dt>The same picture</dt>
          <dd>
            758 drawings match Recharts to 0.01 px, in Chrome, Firefox and WebKit. Real phones are not tested yet.
          </dd>
        </div>
        <div>
          <dt>Rendered on the server</dt>
          <dd>The drawing is part of the HTML. Visitors see it before any script runs.</dd>
        </div>
        <div>
          <dt>Accessible</dt>
          <dd>Arrow keys move from point to point, and the values are announced to screen readers.</dd>
        </div>
      </dl>
    </div>
  </section>
</div>

<style>
  section {
    padding-block: 6rem;
  }
  h2 {
    max-width: 28ch;
    font-size: clamp(1.9rem, 4vw, 2.75rem);
    line-height: 1.08;
    letter-spacing: -0.035em;
    margin: 0 0 1rem;
  }
  h3 {
    margin: 0 0 0.25rem;
    font-size: 1.1rem;
  }
  p {
    margin: 0 0 0.75rem;
  }
  .lead {
    max-width: 40rem;
    font-size: 1.15rem;
    text-wrap: pretty;
  }
  .field {
    background: var(--soft);
  }
  .field :global(.code) {
    background: #fff;
  }
  .more {
    margin: 2.5rem 0 0;
    font-weight: 600;
  }

  .hero {
    padding-block: 4.5rem 0;
  }
  h1 {
    font-size: clamp(2.6rem, 6.6vw, 4.6rem);
    line-height: 1.02;
    letter-spacing: -0.045em;
    overflow-wrap: normal;
    margin: 0 0 1.75rem;
  }
  h1 span {
    display: block;
  }
  .intro {
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;
    align-items: end;
    gap: 1.25rem 3rem;
    margin-bottom: 3rem;
  }
  .intro .lead {
    flex: 1 1 24rem;
    margin: 0;
  }
  .actions {
    display: flex;
    flex-wrap: wrap;
    gap: 0.75rem;
    margin: 0;
  }

  /* One sheet with hairlines instead of a box around every chart. */
  .gallery {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    grid-auto-flow: dense;
    gap: 1px;
    margin-top: 3rem;
    background: var(--line);
    border-block: 1px solid var(--line);
  }
  .gallery article {
    min-width: 0;
    padding: 1.75rem;
    background: #fff;
  }
  .gallery .wide {
    grid-column: span 2;
  }
  .gallery p {
    margin-bottom: 1.25rem;
    color: var(--muted);
    font-size: 0.95rem;
  }

  .custom {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 1.5rem 4rem;
    align-items: center;
    margin-top: 3rem;
  }
  .custom + .custom {
    padding-top: 3rem;
    border-top: 1px solid var(--line);
  }
  .custom :global(.code) {
    margin-bottom: 0;
  }
  .first {
    grid-template-columns: minmax(0, 7fr) minmax(0, 4fr);
    gap: 1rem;
    align-items: end;
  }
  .stage {
    min-width: 0;
    accent-color: var(--ink);
  }
  .result {
    padding: 1.5rem 1.25rem 1rem 0;
    border: 1px solid var(--line);
    border-radius: 10px;
    background: #fff;
  }

  .sides {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 2rem 4rem;
    margin-top: 2.5rem;
  }
  .sides :global(.code) {
    margin: 0.75rem 0 0;
  }

  .measured {
    --chart-text: #c9d0e0;
    color: #c9d0e0;
    background: var(--ink);
  }
  .measured :is(h2, h3, dt, a) {
    color: #fff;
  }
  .measured h3 {
    margin-bottom: 1.25rem;
    font-weight: 600;
  }
  .note {
    margin: 2rem 0 0;
    font-size: 0.95rem;
  }
  dl {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 1.5rem 4rem;
    margin: 4rem 0 0;
    padding-top: 2.5rem;
    border-top: 1px solid #38476b;
  }
  dt {
    font-size: 1.1rem;
    font-weight: 600;
  }
  dd {
    margin: 0.35rem 0 0;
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
  .landing :global(.recharts-cartesian-axis-tick-value) {
    fill: var(--chart-text, var(--muted));
  }

  @media (max-width: 900px) {
    section {
      padding-block: 4rem;
    }
    .hero {
      padding-block: 3rem 0;
    }
    .custom,
    .first {
      grid-template-columns: minmax(0, 1fr);
    }
    .gallery {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }
  }
  @media (min-width: 641px) and (max-width: 900px) {
    .gallery > :last-child {
      grid-column: span 2;
    }
  }
  @media (max-width: 640px) {
    .gallery,
    .sides,
    dl {
      grid-template-columns: minmax(0, 1fr);
    }
    .gallery .wide {
      grid-column: auto;
    }
    .gallery article {
      padding: 1.5rem 0;
    }
  }
</style>
