<!-- Copies the code of a chart, or shows it in a window above the page. -->
<script lang="ts">
  import type { Snippet as Source } from '#lib/server.js';
  import Code from './Code.svelte';

  type File = { name: string } & Source;
  let { title, load: fetchFiles }: { title: string; load: () => File[] | Promise<File[]> } = $props();

  let files = $state.raw<File[]>([]);
  let isCopied = $state(false);
  let isOpen = $state(false);
  let dialog: HTMLDialogElement;
  let loading: File[] | Promise<File[]> | undefined;

  const load = () => (loading ??= fetchFiles());

  async function copy() {
    const [main] = await load();
    await navigator.clipboard.writeText(main!.code);
    isCopied = true;
    setTimeout(() => (isCopied = false), 1500);
  }
  async function open() {
    files = await load();
    isOpen = true;
    dialog.showModal();
  }
</script>

<!-- The code is fetched before the click, because a browser may forbid copying after a wait. -->
<div class="code-buttons" onpointerenter={load} role="group" aria-label="Code of {title}">
  <button type="button" onclick={copy} onfocus={load}>{isCopied ? 'Copied' : 'Copy'}</button>
  <button type="button" onclick={open}>View code</button>
</div>

<dialog bind:this={dialog} aria-label="Code of {title}" onclose={() => (isOpen = false)} closedby="any">
  <header>
    <!-- Not a heading of the page while the window is closed. -->
    {#if isOpen}<h2>{title}</h2>{/if}
    {#if files.length === 1}<button type="button" onclick={copy}>{isCopied ? 'Copied' : 'Copy'}</button>{/if}
    <button type="button" onclick={() => dialog.close()}>Close</button>
  </header>
  <!-- Only this part scrolls, so that the buttons stay. -->
  <div class="files">
    {#if isOpen}
      {#each files as { name, html, code } (name)}
        {#if files.length > 1}<h3>{name}</h3>{/if}
        <Code {html} {code} label="Source of {name}" hasCopy={files.length > 1} />
      {/each}
    {/if}
  </div>
</dialog>

<style>
  .code-buttons {
    display: flex;
    flex: none;
    gap: 0.15rem;
    margin-right: -0.55rem;
  }
  button {
    padding: 0.2rem 0.55rem;
    border: 0;
    border-radius: 6px;
    color: var(--muted);
    background: none;
    font: inherit;
    font-size: 0.8rem;
    font-weight: 500;
    white-space: nowrap;
    cursor: pointer;
  }
  button:hover {
    color: var(--ink);
    text-decoration: underline;
    text-underline-offset: 3px;
  }
  dialog {
    width: min(52rem, 100% - 2rem);
    max-height: 85vh;
    overflow: hidden;
    padding: 0;
    border: 1px solid var(--line);
    border-radius: 14px;
    color: var(--text);
    background: var(--page);
  }
  dialog[open] {
    display: flex;
    flex-direction: column;
  }
  .files {
    overflow: auto;
    overscroll-behavior: contain;
    padding: 0.35rem 1.5rem 1.5rem;
  }
  dialog::backdrop {
    background: #0f111780;
  }
  dialog header {
    display: flex;
    align-items: center;
    gap: 0.25rem;
    padding: 1rem 1.1rem 0.6rem 1.5rem;
  }
  dialog h2 {
    flex: 1;
    margin: 0;
    font-size: 1.15rem;
  }
  dialog h3 {
    margin: 1rem 0 0;
    font: var(--code);
  }
  dialog :global(.code) {
    margin: 0.4rem 0 0;
  }
</style>
