<script lang="ts">
  import Contents from '#lib/components/Contents.svelte';
  import Sections from '#lib/components/Sections.svelte';

  let { data } = $props();
</script>

<svelte:head>
  <title>{data.title}: svelcharts</title>
  <meta name="description" content={data.description} />
</svelte:head>

<h1>{data.title}</h1>
<Contents headings={data.headings} />
{#key data.title}<Sections sections={data.sections} />{/key}
