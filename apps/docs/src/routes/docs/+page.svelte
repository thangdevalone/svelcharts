<script lang="ts">
  import Code from '#lib/components/Code.svelte';
  import Install from '#lib/components/Install.svelte';
  import Seo from '#lib/components/Seo.svelte';
  import First from '#lib/examples/First.svelte';

  let { data } = $props();
</script>

<Seo
  title="Get started with charts in Svelte | svelcharts"
  description="Install svelcharts and draw your first chart in Svelte: a line chart with axes, grid, legend and tooltip that fills its space. No stylesheet and no setup."
  trail={[['svelcharts', '/']]}
  name="Docs"
/>

<h1>Get started</h1>

<h2>1. Install</h2>
<p>There is nothing to configure and no stylesheet to import. You need Svelte 5.58.1 or later.</p>
<Install commands={data.install} />
<p>
  Still on Svelte 3 or 4? Import from <code>svelcharts/legacy</code> instead.
  <a href="/docs/older-svelte/">Read more</a>
</p>

<h2>2. Draw a chart</h2>
<p>
  Pass your data to the chart as a list of objects. Each part takes a <code>dataKey</code>: the name of the field it
  shows.
</p>
<Code {...data.first} label="First chart" />
<div class="panel"><First /></div>

<h2>3. Add what you need</h2>
<p>
  Every part is a component. Grids are always behind lines, and tooltips on top, wherever you write them. Several lines
  are drawn in the order you write them. Leave a part out and it is gone.
</p>
<Code {...data.parts} label="Chart with grid, legend and two lines" />

<h2>4. Let it fill its space</h2>
<p>
  Put the chart in a <code>ResponsiveContainer</code> and leave out its size. If you set the height to
  <code>"100%"</code>, the element around it needs a height of its own, or there is no room to draw in.
</p>
<Code {...data.responsive} label="Responsive chart" />

<h2>Where to go from here</h2>
<ul>
  <li><a href="/examples/">Examples</a> to copy</li>
  <li>
    Guides for <a href="/docs/axes/">axes</a>, the <a href="/docs/tooltip/">tooltip</a> and
    <a href="/docs/styling/">styling</a>
  </li>
  <li><a href="/docs/customising/">Customising</a>, from a colour to your own components</li>
  <li><a href="/docs/ssr/">Server rendering</a> with SvelteKit</li>
  <li><a href="/docs/migrate/">Moving over from Recharts</a></li>
  <li><a href="/docs/api/">All components and props</a></li>
</ul>

<style>
  .panel {
    border: 1px solid var(--line);
    border-radius: 12px;
    padding: 1rem;
    overflow-x: auto;
  }
</style>
