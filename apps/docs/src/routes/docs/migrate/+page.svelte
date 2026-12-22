<script lang="ts">
  import Code from '#lib/components/Code.svelte';

  let { data } = $props();
</script>

<svelte:head>
  <title>Migrate from Recharts: svelcharts</title>
  <meta name="description" content="What to change when moving a chart from Recharts to svelcharts." />
</svelte:head>

<h1>Migrate from Recharts</h1>
<p>
  svelcharts follows Recharts 3.11.3. Components, props and defaults have the same names and meaning, so most charts
  need only the changes below.
</p>

<h2>What is there</h2>
<p>
  This release has <code>LineChart</code> with <code>Line</code>, <code>XAxis</code>, <code>YAxis</code>,
  <code>CartesianGrid</code>, <code>Tooltip</code>, <code>Legend</code>, <code>ResponsiveContainer</code>,
  <code>Text</code> and the basic shapes. Not there yet: the other chart types, the <code>label</code> prop of axes and
  lines,
  <code>Brush</code>, reference lines, <code>syncId</code>, themes, hooks and touch gestures.
</p>

<h2>What to change</h2>
{#each data.pairs as { title, text, recharts, svelcharts } (title)}
  <h3>{title}</h3>
  <p>{text}</p>
  <div class="split">
    <div><strong>Recharts</strong><Code {...recharts} label="Recharts" /></div>
    <div><strong>svelcharts</strong><Code {...svelcharts} label="svelcharts" /></div>
  </div>
{/each}

<h2>What behaves differently</h2>
<ul>
  <li>
    A line that appears later, through an <code>{'{#if}'}</code>, takes the place it has in the markup. Recharts puts it
    last.
  </li>
  <li>When the chart is resized, lines follow at once instead of animating.</li>
  <li>
    An unknown <code>animationEasing</code> falls back to <code>ease</code>. In Recharts the line stays invisible.
  </li>
  <li>
    <code>horizontal</code> and <code>vertical</code> of <code>CartesianGrid</code> accept attributes for the lines.
  </li>
  <li>The server renders the chart, not an empty box.</li>
</ul>

<style>
  .split {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(min(100%, 340px), 1fr));
    gap: 1rem;
  }
  li {
    margin-block: 0.4rem;
  }
</style>
