<script lang="ts">
  import type { Snippet } from '#lib/server.js';
  import Code from './Code.svelte';
  import { components } from './Example.svelte';

  /** An example in the gallery. Its three rows line up with those of its neighbour. */
  interface Props {
    name: string;
    title: string;
    description: string;
    files: Array<{ name: string } & Snippet>;
  }
  let { name, title, description, files }: Props = $props();

  const Chart = $derived(components[`../examples/${name}.svelte`]!);
</script>

<section id={name} aria-labelledby="{name}-title">
  <header>
    <h3 id="{name}-title"><a href="#{name}">{title}</a></h3>
    <p>{description}</p>
  </header>
  <div class="chart"><div><Chart /></div></div>
  <details>
    <summary>Code <span class="hidden">of {title}</span></summary>
    {#each files as { name: file, html, code } (file)}
      {#if files.length > 1}<p class="file">{file}.svelte</p>{/if}
      <Code {html} {code} label="Source of {file}.svelte" />
    {/each}
  </details>
</section>

<style>
  section {
    display: grid;
    grid-row: span 3;
    grid-template-rows: subgrid;
    grid-template-columns: minmax(0, 1fr);
    min-width: 0;
    padding-bottom: 2rem;
    scroll-margin-top: 5rem;
  }
  h3 {
    margin: 0 0 0.2rem;
  }
  h3 a {
    color: inherit;
    text-decoration: none;
  }
  h3 a:hover {
    text-decoration: underline;
  }
  h3 a::after {
    content: '#' / '';
    margin-left: 0.4rem;
    color: var(--muted);
    font-weight: 400;
    opacity: 0;
  }
  h3 a:hover::after,
  h3 a:focus-visible::after,
  section:target h3 a::after {
    opacity: 1;
  }
  p {
    margin: 0 0 0.75rem;
    font-size: 0.95rem;
  }
  .chart {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    align-content: center;
    min-width: 0;
    padding: 1rem;
    border: 1px solid var(--line);
    border-radius: 12px;
    accent-color: var(--accent);
  }
  section:target .chart {
    border-color: var(--accent);
  }
  summary {
    width: fit-content;
    padding: 0.5rem 0.25rem;
    color: var(--accent);
    font-size: 0.95rem;
    font-weight: 600;
    cursor: pointer;
  }
  details {
    min-width: 0;
  }
  details :global(.code) {
    margin: 0 0 0.75rem;
  }
  details :global(pre) {
    max-height: 28rem;
    overflow: auto;
  }
  .file {
    margin: 0.25rem 0;
    font: var(--code);
  }
  .hidden {
    position: absolute;
    overflow: hidden;
    width: 1px;
    height: 1px;
    clip-path: inset(50%);
    white-space: nowrap;
  }
</style>
