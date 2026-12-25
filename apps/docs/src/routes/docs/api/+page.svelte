<script lang="ts">
  import Seo from '#lib/components/Seo.svelte';

  let { data } = $props();
</script>

<Seo
  title="API reference: components, props and types | svelcharts"
  description="All components of svelcharts, a chart library for Svelte: charts, axes, tooltips, legends, maps and shapes. With every prop, its type and its default."
  trail={[
    ['svelcharts', '/'],
    ['Docs', '/docs/'],
  ]}
  name="API reference"
/>

<h1>API reference</h1>
<p>Import everything from <code>svelcharts</code>. This reference is generated from the source code of the library.</p>

<p>
  In an app with Svelte 3 or 4, import the same components from <code>svelcharts/legacy</code>.
  <a href="/docs/older-svelte/">What is different there</a>
</p>
<p>What is new in which version is in the <a href="/docs/changelog/">changelog</a>.</p>

<h2>Components</h2>
<table>
  <tbody>
    {#each data.components as { name, summary } (name)}
      <tr><td><a href="/docs/api/{name}/">{name}</a></td><td>{summary}</td></tr>
    {/each}
    <tr><td>DefaultTooltipContent</td><td>The box that Tooltip shows, to use inside your own content.</td></tr>
    <tr><td>DefaultLegendContent</td><td>The list that Legend shows, to use inside your own content.</td></tr>
  </tbody>
</table>

<h2>Everything else</h2>
<table>
  <tbody>
    <tr>
      <td><a href="/docs/api/functions/">Functions</a></td>
      <td>Register scales, choose how points are paired in animations, and read from the chart in your own parts.</td>
    </tr>
    <tr><td><a href="/docs/api/types/">Types</a></td><td>Types used in the tables of props.</td></tr>
  </tbody>
</table>
