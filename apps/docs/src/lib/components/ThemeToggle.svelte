<!-- Light or dark. The choice is kept, and app.html applies it before the page is drawn. -->
<script lang="ts">
  import { onMount } from 'svelte';
  import { prefersReducedMotion } from 'svelte/motion';

  let isDark = $state(false);
  onMount(() => (isDark = document.documentElement.classList.contains('dark')));

  function toggle() {
    isDark = !isDark;
    const change = () => void document.documentElement.classList.toggle('dark', isDark);
    if (document.startViewTransition && !prefersReducedMotion.current) document.startViewTransition(change);
    else change();
    try {
      localStorage.setItem('theme', isDark ? 'dark' : 'light');
    } catch {
      // Without storage the choice lasts until the page is closed.
    }
  }
</script>

<button type="button" aria-label="Dark mode" aria-pressed={isDark} title="Light or dark" onclick={toggle}>
  <svg class="moon" viewBox="0 0 20 20" width="18" height="18" fill="currentColor" aria-hidden="true">
    <path d="M17.3 12.4A7.6 7.6 0 0 1 7.6 2.7a.6.6 0 0 0-.8-.7 8.6 8.6 0 1 0 11.2 11.2.6.6 0 0 0-.7-.8z" />
  </svg>
  <svg
    class="sun"
    viewBox="0 0 20 20"
    width="19"
    height="19"
    fill="none"
    stroke="currentColor"
    stroke-width="1.7"
    stroke-linecap="round"
    aria-hidden="true"
  >
    <circle cx="10" cy="10" r="3.4" />
    <path
      d="M10 1.8v1.6M10 16.6v1.6M1.8 10h1.6M16.6 10h1.6M4.2 4.2l1.1 1.1M14.7 14.7l1.1 1.1M15.8 4.2l-1.1 1.1M5.3 14.7l-1.1 1.1"
    />
  </svg>
</button>

<style>
  button {
    display: grid;
    place-items: center;
    width: 2.25rem;
    height: 2.25rem;
    padding: 0;
    border: 0;
    border-radius: 8px;
    color: var(--text);
    background: none;
    cursor: pointer;
  }
  button:hover {
    color: var(--ink);
    background: var(--tint);
  }
  :global(:root.dark) .moon,
  :global(:root:not(.dark)) .sun {
    display: none;
  }
</style>
