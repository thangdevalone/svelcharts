<!-- Lets the reader choose the colour of all charts inside. -->
<script lang="ts">
  import type { Snippet } from 'svelte';
  import { palettes, toPageCss } from '#lib/blocks/palettes.js';

  let {
    children,
    start,
    selected = $bindable(0),
  }: {
    children: Snippet;
    start?: Snippet;
    /** Number of the palette, for what is outside and should have the same colours. */
    selected?: number;
  } = $props();
</script>

<div style={toPageCss(palettes[selected]!.colours).join('')}>
  <div class="top">
    {@render start?.()}
    <div class="choices" role="group" aria-label="Colour of the charts">
      {#each palettes as { name, colours }, i (name)}
        <button
          type="button"
          aria-pressed={selected === i}
          aria-label={name}
          title={name}
          onclick={() => (selected = i)}
        >
          <span>
            {#each [0, 2, 3] as c (c)}<i style:background="var(--c-{colours[c]!.slice(1)}, {colours[c]})"></i>{/each}
          </span>
        </button>
      {/each}
    </div>
  </div>
  {@render children()}
</div>

<style>
  .top {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 0.75rem 2rem;
    margin-bottom: 1.5rem;
  }
  .choices {
    display: flex;
    flex-wrap: wrap;
    gap: 0.25rem;
    margin-left: auto;
  }
  button {
    display: flex;
    align-items: center;
    gap: 0.4rem;
    padding: 0.3rem 0.6rem;
    border: 1px solid transparent;
    border-radius: 8px;
    color: var(--muted);
    background: none;
    font: inherit;
    font-size: 0.85rem;
    font-weight: 500;
    cursor: pointer;
  }
  button:hover {
    color: var(--ink);
  }
  button[aria-pressed='true'] {
    border-color: var(--line);
    color: var(--ink);
    background: var(--page);
  }
  span {
    display: flex;
  }
  i {
    width: 0.7rem;
    height: 0.7rem;
    border-radius: 50%;
  }
  i + i {
    margin-left: -0.25rem;
  }
  @media (max-width: 640px) {
    .choices {
      margin-left: 0;
    }
  }
</style>
