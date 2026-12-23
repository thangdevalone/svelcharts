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
  import { github, npm } from '#lib/links.js';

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
  const links = [
    { title: 'Get started', text: 'Install it and draw the first chart.', href: '/docs/' },
    { title: 'Examples', text: 'Running charts with their code.', href: '/examples/' },
    { title: 'API reference', text: 'Every component, prop and type.', href: '/docs/api/' },
    { title: 'Server rendering', text: 'Use it with SvelteKit.', href: '/docs/ssr/' },
    { title: 'GitHub', text: 'Source code and issues.', href: github },
    { title: 'npm', text: 'The package and its versions.', href: npm },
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
    <div class="intro">
      <div>
        <h1>Charts for Svelte&nbsp;5, with the API of Recharts</h1>
        <p class="lead">
          Build a chart from components: an axis, a grid, a line. It renders on the server and works with mouse and
          keyboard.
        </p>
      </div>
      <div class="start">
        <Install commands={data.install} />
        <p class="actions">
          <a class="button primary" href="/docs/">Get started</a>
          <a class="button" href="/examples/">Examples</a>
        </p>
      </div>
    </div>
    <h2 class="try">Try it: change the chart, and the code follows</h2>
    <Playground templates={data.templates} />
  </section>

  <section class="container">
    <h2>Set up in three steps</h2>
    <p class="lead">There is no stylesheet to import and nothing to configure.</p>
    <ol class="steps">
      <li>
        <div>
          <h3>Install the package</h3>
          <p>It needs Svelte 5.63 or later.</p>
        </div>
        <Install commands={data.install} />
      </li>
      <li>
        <div>
          <h3>Write a chart</h3>
          <p>Save this as <code>src/lib/Orders.svelte</code>. Your data is a list of objects.</p>
          <p>The chart fills its container. <code>initialDimension</code> is the size drawn on the server.</p>
        </div>
        <Code {...data.orders} label="Source of the chart" />
      </li>
      <li>
        <div>
          <h3>Use it on a page</h3>
          <p>Hover the result, or focus it and press the arrow keys.</p>
        </div>
        <div class="result">
          <Code {...data.use} label="Source of the page" />
          <div class="panel"><Orders /></div>
        </div>
      </li>
    </ol>
  </section>

  <section class="band">
    <div class="container">
      <h2>One set of parts, many charts</h2>
      <p class="lead">
        Lines, bars, areas, points, pies, radars, rings, funnels, treemaps, sankeys and sunbursts. They share the same
        tooltip, legend and themes.
      </p>
      <div class="gallery">
        {#each gallery as { title, text, Chart, isWide } (title)}
          <article class={['panel', { wide: isWide }]}>
            <h3>{title}</h3>
            <p>{text}</p>
            <Chart />
          </article>
        {/each}
      </div>
      <p class="more"><a href="/examples/">See all examples with their code</a></p>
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
      <div class="panel"><OwnShape /></div>
    </div>
    <div class="custom">
      <div>
        <h3>Your own tooltip</h3>
        <p>Plain HTML and your own styles, with the values at the pointer.</p>
        <Code {...data.tooltip} label="Code of the tooltip" />
      </div>
      <div class="panel"><OwnTooltip /></div>
    </div>
    <div class="custom">
      <div>
        <h3>Your own theme</h3>
        <p>CSS variables work wherever a colour does, so dark mode is a matter of CSS.</p>
        <Code {...data.theme} label="Code of the theme" />
      </div>
      <div class="panel"><OwnTheme /></div>
    </div>
    <p class="more">
      <a href="/docs/themes/">Light, dark and rounded themes</a> ·
      <a href="/docs/customising/">All ways to customise</a>
    </p>
  </section>

  <section class="band">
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

  <section class="container">
    <h2>Measured against Recharts</h2>
    <p class="lead">758 drawings match Recharts 3.11.3 to 0.01 px.</p>
    <div class="sides">
      <div class="panel">
        <h3>Main thread time for 10,000 points</h3>
        <Compare title="Main thread time" unit="ms" svelcharts={47} recharts={502} />
      </div>
      <div class="panel">
        <h3>Size of a typical line chart</h3>
        <Compare title="Size with gzip" unit="KB" svelcharts={59.7} recharts={117.7} />
      </div>
    </div>
    <p class="note">
      Less is better. Measured in Chrome 159 on a desktop. Sizes are with gzip and without the framework.
      <a href="{github}/tree/main/packages/parity/bench">See the benchmark</a>. All drawings and tests also pass in
      Firefox and WebKit, the engine of Safari. Real phones are not tested yet.
    </p>
    <dl>
      <div>
        <dt>Rendered on the server</dt>
        <dd>The drawing is part of the HTML. Visitors see it before any script runs.</dd>
      </div>
      <div>
        <dt>Accessible</dt>
        <dd>Arrow keys move from point to point, and the values are announced to screen readers.</dd>
      </div>
      <div>
        <dt>Open source</dt>
        <dd>MIT licence. Use it in any project, also commercial ones.</dd>
      </div>
    </dl>
  </section>

  <section class="container last">
    <h2>Where to go next</h2>
    <ul class="links">
      {#each links as { title, text, href } (title)}
        <li><a {href}>{title}</a><span>{text}</span></li>
      {/each}
    </ul>
  </section>
</div>

<style>
  section {
    padding-block: 5rem;
  }
  h2 {
    font-size: clamp(1.6rem, 3.5vw, 2.1rem);
    letter-spacing: -0.025em;
    margin: 0 0 0.6rem;
  }
  h3 {
    margin: 0 0 0.25rem;
    font-size: 1.05rem;
  }
  p {
    margin: 0 0 0.75rem;
  }
  .lead {
    max-width: 44rem;
    font-size: 1.1rem;
    text-wrap: pretty;
  }
  .band {
    background: var(--soft);
    border-block: 1px solid var(--line);
  }
  .band :global(.code) {
    background: #fff;
  }

  .last {
    padding-block: 0.5rem 3rem;
  }

  .hero {
    padding-block: 2.75rem 1rem;
  }
  .intro {
    display: grid;
    grid-template-columns: minmax(0, 11fr) minmax(0, 9fr);
    gap: 1rem 3.5rem;
    align-items: end;
  }
  h1 {
    font-size: clamp(2rem, 5.2vw, 3.25rem);
    line-height: 1.08;
    letter-spacing: -0.035em;
  }
  .intro .lead {
    margin: 0;
  }
  .actions {
    display: flex;
    flex-wrap: wrap;
    gap: 0.75rem;
    margin: 0;
  }
  .try {
    margin: 2.5rem 0 0.75rem;
    font-size: 1rem;
    letter-spacing: 0;
  }

  .panel {
    min-width: 0;
    padding: 1.25rem;
    border: 1px solid var(--line);
    border-radius: 14px;
    background: #fff;
  }
  .more {
    margin: 2rem 0 0;
    font-weight: 600;
  }

  .steps {
    display: grid;
    gap: 2.5rem;
    margin: 2.5rem 0 0;
    padding: 0;
    list-style: none;
    counter-reset: step;
  }
  .steps li {
    display: grid;
    grid-template-columns: minmax(0, 1fr) minmax(0, 2fr);
    gap: 0.75rem 3rem;
    counter-increment: step;
  }
  .steps li > :first-child {
    position: relative;
    padding-left: 3rem;
  }
  .steps li > :first-child::before {
    content: counter(step);
    position: absolute;
    left: 0;
    top: -0.15rem;
    display: grid;
    place-items: center;
    width: 2rem;
    height: 2rem;
    border-radius: 50%;
    color: var(--accent);
    background: var(--tint);
    font-weight: 700;
  }
  .steps :global(.code) {
    margin-block: 0;
  }
  .result {
    display: grid;
    gap: 1rem;
    min-width: 0;
  }

  .gallery {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 1.25rem;
    margin-top: 2rem;
  }
  .gallery .wide {
    grid-column: span 2;
  }
  .gallery {
    grid-auto-flow: dense;
  }
  .gallery p {
    color: var(--muted);
    font-size: 0.93rem;
  }

  .custom {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 1rem 2.5rem;
    align-items: center;
    margin-top: 3rem;
  }
  .custom :global(.code) {
    margin-bottom: 0;
  }

  .sides {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 1.25rem;
    margin-top: 2rem;
  }
  .sides :global(.code) {
    margin: 0.5rem 0 0;
  }
  .sides .panel h3 {
    margin-bottom: 1rem;
  }
  .note {
    margin: 1rem 0 0;
    color: var(--muted);
    font-size: 0.93rem;
  }
  dl {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 1.5rem 2.5rem;
    margin: 2.5rem 0 0;
  }
  dt {
    color: var(--ink);
    font-weight: 600;
  }
  dd {
    margin: 0.25rem 0 0;
  }

  .links {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 1rem;
    margin: 2rem 0 0;
    padding: 0;
    list-style: none;
  }
  .links li {
    position: relative;
    padding: 1rem 1.25rem;
    border: 1px solid var(--line);
    border-radius: 12px;
  }
  .links li:hover {
    border-color: var(--accent);
  }
  .links a {
    display: block;
    font-weight: 600;
    text-decoration: none;
  }
  .links a::after {
    content: '';
    position: absolute;
    inset: 0;
    border-radius: 12px;
  }
  .links a:focus-visible {
    outline: none;
  }
  .links a:focus-visible::after {
    outline: 2px solid var(--accent);
    outline-offset: 2px;
  }
  .links span {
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
  .landing :global(.recharts-cartesian-axis-tick-value) {
    fill: var(--chart-text, var(--muted));
  }

  @media (max-width: 900px) {
    section {
      padding-block: 3.5rem;
    }
    .last {
      padding-block: 0.5rem 2rem;
    }
    .hero {
      padding-block: 2.25rem 0.5rem;
    }
    .intro,
    .custom,
    .steps li {
      grid-template-columns: minmax(0, 1fr);
    }
    .gallery,
    .links {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }
    .try {
      margin-top: 2rem;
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
    .links,
    dl {
      grid-template-columns: minmax(0, 1fr);
    }
    .gallery .wide {
      grid-column: auto;
    }
    .panel {
      padding: 1rem;
    }
  }
</style>
