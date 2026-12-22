<script lang="ts">
  import Code from '#lib/components/Code.svelte';

  let { data } = $props();
</script>

<svelte:head>
  <title>Server rendering: svelcharts</title>
  <meta name="description" content="How svelcharts renders on the server with SvelteKit." />
</svelte:head>

<h1>Server rendering</h1>
<p>
  A chart with a <code>width</code> and a <code>height</code> is complete in the HTML that the server sends: axes, labels,
  lines and legend. It works in SvelteKit without any setting, prerendered pages included.
</p>

<h2>Responsive charts</h2>
<p>
  The server does not know how wide the page will be. By default it leaves an empty space of the right height, and the
  chart appears once the browser has measured it. Give it a size to start with, and the chart is in the HTML as well. It
  then adjusts to the real width.
</p>
<Code {...data.size} label="Responsive chart with an initial size" />

<h2>Keep in mind</h2>
<ul>
  <li>
    The components inside a chart run twice on the server: once to find out what the chart contains, and once to draw
    it. Do not count, log or write in their scripts.
  </li>
  <li>
    The server estimates how wide text is. When the browser measures it, a label may move by a pixel or two. For an axis
    with long labels, set <code>width</code> or <code>height</code>.
  </li>
  <li>Random numbers and the current time differ between server and browser. Load such data in <code>load</code>.</li>
  <li>The entrance animation is skipped for charts that came from the server, because they are visible already.</li>
</ul>
