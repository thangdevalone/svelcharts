<!-- Lets the reader choose the colour of all charts inside. -->
<script lang="ts">
  import type { Snippet } from 'svelte';
  import { palettes, toCss } from '#lib/blocks/palettes.js';

  let { children, start }: { children: Snippet; start?: Snippet } = $props();

  let selected = $state(0);
</script>

<div style={toCss(palettes[selected]!.colours).join('')}>
  <div class="top">
    {@render start?.()}
    <div class="choices" role="group" aria-label="Colour of the charts">
      {#each palettes as { name, colours }, i (name)}
        <button type="button" aria-pressed={selected === i} onclick={() => (selected = i)}>
          <i style:background={colours[0]}></i>{name}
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
    background: #fff;
  }
  i {
    width: 0.8rem;
    height: 0.8rem;
    border-radius: 50%;
  }
  @media (max-width: 640px) {
    .choices {
      margin-left: 0;
    }
  }
</style>
