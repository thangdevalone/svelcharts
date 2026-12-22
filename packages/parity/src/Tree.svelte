<script lang="ts">
  import type { Component, Snippet } from 'svelte';
  import * as svelcharts from 'svelcharts';
  import { nameOf, type FixtureNode } from './fixture.js';
  import Self from './Tree.svelte';

  let { node }: { node: FixtureNode } = $props();

  type AnyComponent = Component<Record<string, unknown> & { children?: Snippet }>;
  const Current = $derived((svelcharts as unknown as Record<string, AnyComponent>)[nameOf(node.type)]!);
  const attributes = $derived.by(() => {
    const { className, ...rest } = node.props ?? {};
    if (node.type === 'RechartsThemeProvider') return { theme: rest.value };
    return className === undefined ? rest : { ...rest, class: className };
  });
</script>

{#if node.children?.length}
  <Current {...attributes}>
    {#each node.children as child, index (index)}<Self node={child} />{/each}
  </Current>
{:else}
  <Current {...attributes} />
{/if}
