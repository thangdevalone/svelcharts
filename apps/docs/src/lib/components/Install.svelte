<script lang="ts">
  import Code from './Code.svelte';
  import type { Snippet } from '#lib/server.js';

  let { commands }: { commands: Array<{ name: string } & Snippet> } = $props();

  let selected = $state(0);
  const command = $derived(commands[selected]!);
</script>

<div class="install">
  <div class="managers" role="group" aria-label="Package manager">
    {#each commands as { name }, i (name)}
      <button type="button" aria-pressed={selected === i} onclick={() => (selected = i)}>{name}</button>
    {/each}
  </div>
  <Code html={command.html} code={command.code} label="Install command" />
</div>

<style>
  .managers {
    display: flex;
    gap: 0.25rem;
  }
  button {
    border: 0;
    border-bottom: 2px solid transparent;
    background: none;
    color: var(--muted);
    font: inherit;
    font-size: 0.9rem;
    font-weight: 600;
    padding: 0.3rem 0.65rem;
    cursor: pointer;
  }
  button[aria-pressed='true'] {
    border-color: var(--accent);
    color: var(--ink);
  }
  .install :global(.code) {
    margin-top: 0.4rem;
  }
</style>
