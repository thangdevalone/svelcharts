<script lang="ts">
  import InView from '#lib/landing/InView.svelte';
  import CodeButtons from './CodeButtons.svelte';
  import { components } from './Example.svelte';

  /** An example in the gallery. Its two rows line up with those of its neighbour. */
  interface Props {
    name: string;
    title: string;
    description: string;
  }
  let { name, title, description }: Props = $props();

  const Chart = $derived(components[`../examples/${name}.svelte`]!);
</script>

<section id={name} aria-labelledby="{name}-title">
  <header>
    <div class="title">
      <h3 id="{name}-title"><a href="#{name}">{title}</a></h3>
      <CodeButtons {title} load={() => fetch(`/examples/code/${name}.json`).then((response) => response.json())} />
    </div>
    <p>{description}</p>
  </header>
  <div class="chart"><InView component={Chart} id={name} /></div>
</section>

<style>
  section {
    display: grid;
    grid-row: span 2;
    grid-template-rows: subgrid;
    grid-template-columns: minmax(0, 1fr);
    min-width: 0;
    padding-bottom: 2rem;
    scroll-margin-top: var(--above);
  }
  .title {
    display: flex;
    align-items: baseline;
    justify-content: space-between;
    gap: 1rem;
    margin-bottom: 0.2rem;
  }
  h3 {
    margin: 0;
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
</style>
