<script lang="ts">
  import Contents from '#lib/components/Contents.svelte';
  import Seo from '#lib/components/Seo.svelte';
  import Sections from '#lib/components/Sections.svelte';

  let { data } = $props();
</script>

<Seo
  title="{data.search} | svelcharts"
  description={data.description}
  trail={[
    ['svelcharts', '/'],
    ['Docs', '/docs/'],
  ]}
  name={data.title}
/>

<h1>{data.title}</h1>
<Contents headings={data.headings} />
{#key data.title}<Sections sections={data.sections} />{/key}
