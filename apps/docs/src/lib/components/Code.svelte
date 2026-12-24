<script lang="ts">
  /** `html` comes from our own files, highlighted while the site is built. */
  let {
    html,
    code,
    label = 'Code',
    hasCopy = true,
  }: { html: string; code: string; label?: string; hasCopy?: boolean } = $props();

  let copied = $state(false);
  async function copy() {
    await navigator.clipboard.writeText(code);
    copied = true;
    setTimeout(() => (copied = false), 1500);
  }
</script>

<div class="code" role="group" aria-label={label}>
  {#if hasCopy}<button type="button" onclick={copy}>{copied ? 'Copied' : 'Copy'}</button>{/if}
  <!-- eslint-disable-next-line svelte/no-at-html-tags -->
  {@html html}
</div>

<style>
  .code {
    position: relative;
    border: 1px solid var(--line);
    border-radius: 10px;
    background: var(--soft);
    margin: 1rem 0;
    min-width: 0;
  }
  .code :global(pre) {
    margin: 0;
    padding: 1rem 1.1rem;
    overflow-x: auto;
    background: none !important;
    font: var(--code);
    font-variant-ligatures: none;
  }
  button {
    position: absolute;
    top: 0.5rem;
    right: 0.5rem;
    border: 1px solid var(--line);
    border-radius: 6px;
    background: var(--page);
    color: var(--muted);
    font-family: inherit;
    font-size: 12px;
    font-weight: 600;
    line-height: 1;
    padding: 0.45rem 0.6rem;
    cursor: pointer;
  }
  button:hover {
    color: var(--ink);
  }
  /* On a phone the lines are long and the button would cover them. */
  @media (max-width: 600px) {
    .code {
      display: grid;
      grid-template-columns: minmax(0, 1fr) auto;
    }
    button {
      position: static;
      grid-area: 1 / 2;
      align-self: start;
      margin: 0.6rem 0.5rem 0 0;
    }
  }
</style>
