<!-- What search engines and link previews read about a page. The address and the picture are in the layout. -->
<script lang="ts">
  import { page } from '$app/state';

  interface Props {
    title: string;
    description: string;
    /** Pages above this one, from the top. */
    trail?: Array<[name: string, path: string]>;
    /** Name of this page at the end of the trail. */
    name?: string;
    /** More entries of schema.org. */
    graph?: object[];
  }
  let { title, description, trail = [], name = title, graph = [] }: Props = $props();

  const canonical = $derived(page.data.canonical as string);
  const crumbs = $derived([...trail, [name, new URL(canonical).pathname]]);
  const data = $derived(
    JSON.stringify({
      '@context': 'https://schema.org',
      '@graph': [
        ...graph,
        ...(trail.length > 0
          ? [
              {
                '@type': 'BreadcrumbList',
                itemListElement: crumbs.map(([name, path], i) => ({
                  '@type': 'ListItem',
                  position: i + 1,
                  name,
                  item: new URL(path!, canonical).href,
                })),
              },
            ]
          : []),
      ],
      // So that no text can end the script.
    }).replaceAll('<', '\\u003c'),
  );
</script>

<svelte:head>
  <title>{title}</title>
  <meta name="description" content={description} />
  <meta property="og:title" content={title} />
  <meta property="og:description" content={description} />
  <!-- eslint-disable-next-line svelte/no-at-html-tags -->
  {@html `<script type="application/ld+json">${data}</` + 'script>'}
</svelte:head>
