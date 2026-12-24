<script lang="ts" module>
  import type { Component } from 'svelte';

  export const components = import.meta.glob('../examples/*.svelte', { import: 'default', eager: true }) as Record<
    string,
    Component
  >;
</script>

<script lang="ts">
  import Code from './Code.svelte';

  let { name, html, code, open = false }: { name: string; html: string; code: string; open?: boolean } = $props();

  const Chart = $derived(components[`../examples/${name}.svelte`]!);
</script>

<div class="example">
  <div class="chart"><Chart /></div>
  <details {open}>
    <summary>Code</summary>
    <Code {html} {code} label="Source of the example {name}" />
  </details>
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
  details {
    border-top: 1px solid var(--line);
    padding: 0.6rem 1rem;
  }
  summary {
    display: inline-flex;
    align-items: center;
    gap: 0.4rem;
    width: fit-content;
    color: var(--muted);
    font-size: 0.875rem;
    font-weight: 500;
    list-style: none;
    cursor: pointer;
  }
  summary::-webkit-details-marker {
    display: none;
  }
  summary::before {
    content: '';
    width: 0.4rem;
    height: 0.4rem;
    border: solid currentColor;
    border-width: 0 1.5px 1.5px 0;
    transform: rotate(-45deg);
    transition: transform 0.15s;
  }
  details[open] > summary::before {
    transform: translateY(-0.1rem) rotate(45deg);
  }
  summary:hover,
  details[open] > summary {
    color: var(--ink);
  }
</style>
