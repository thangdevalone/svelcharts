<script lang="ts" module>
  import type { Component } from 'svelte';

  export const components = import.meta.glob('../examples/*.svelte', { import: 'default', eager: true }) as Record<
    string,
    Component
  >;
</script>

<script lang="ts">
  import CodeButtons from './CodeButtons.svelte';

  let { name, html, code }: { name: string; html: string; code: string } = $props();

  const Chart = $derived(components[`../examples/${name}.svelte`]!);
</script>

<div class="example">
  <div class="chart"><Chart /></div>
  <div class="bar"><CodeButtons title="Code of this example" load={() => [{ name, html, code }]} /></div>
</div>

<style>
  .example {
    border: 1px solid var(--line);
    border-radius: 12px;
    margin: 1rem 0 1.5rem;
  }
  .chart {
    padding: 1rem;
    overflow-x: auto;
  }
  .bar {
    display: flex;
    justify-content: flex-end;
    padding: 0.35rem 1rem;
    border-top: 1px solid var(--line);
  }
</style>
