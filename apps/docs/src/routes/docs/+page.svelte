<script lang="ts">
  import { resolve } from '$app/paths';
  import Code from '#lib/components/Code.svelte';
  import First from '#lib/examples/First.svelte';

  let { data } = $props();
</script>

<svelte:head>
  <title>Get started: svelcharts</title>
  <meta name="description" content="Install svelcharts and draw your first chart in Svelte 5." />
</svelte:head>

<h1>Get started</h1>

<h2>1. Install</h2>
<p>You need Svelte 5.63 or later. There is nothing to configure and no stylesheet to import.</p>
<Code {...data.install} label="Install command" />

<h2>2. Draw a chart</h2>
<p>
  Pass your data to the chart as a list of objects. Each part takes a <code>dataKey</code>: the name of the field it
  shows.
</p>
<Code {...data.first} label="First chart" />
<div class="panel"><First /></div>

<h2>3. Add what you need</h2>
<p>
  Every part is a component, and the order does not matter: grids are drawn behind lines, and tooltips on top. Leave a
  part out and it is gone.
</p>
<Code {...data.parts} label="Chart with grid, legend and two lines" />

<h2>4. Let it fill its space</h2>
<p>
  Put the chart in a <code>ResponsiveContainer</code> and leave out its size. If you set the height to
  <code>"100%"</code>, the element around it needs a height of its own, or there is no room to draw in.
</p>
<Code {...data.responsive} label="Responsive chart" />

<h2>Good to know</h2>
<h3>Large data</h3>
<p>
  From about a thousand points, keep the data in <code>$state.raw</code>. Plain <code>$state</code> works as well, but
  wraps every point, which costs time and memory. Use <code>dot={'{false}'}</code>, because a thousand circles are
  slower to draw than one line. Beyond that the animation switches itself off.
</p>
<Code {...data.raw} label="Raw state" />
<h3>Accessibility</h3>
<p>
  Give the chart a <code>title</code>, which screen readers announce. The chart can be focused; the arrow keys move from
  point to point, Enter closes and opens the tooltip, and Escape dismisses it.
</p>
<p>Next: <a href={resolve('/examples')}>examples to copy</a>, or <a href={resolve('/docs/api')}>all props</a>.</p>

<style>
  .panel {
    border: 1px solid var(--line);
    border-radius: 12px;
    padding: 1rem;
    overflow-x: auto;
  }
</style>
