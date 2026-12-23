<!-- A bar chart in the orange of Svelte. The same drawing is in static/favicon.svg. -->
<script lang="ts">
  let { size = 32 }: { size?: number } = $props();
</script>

<svg viewBox="0 0 48 48" width={size} height={size} aria-hidden="true">
  <rect width="48" height="48" rx="11" fill="#ff3e00" /><path
    fill="#fff"
    d="M9.5 24.5h4.6a2.5 2.5 0 0 1 2.5 2.5v11.5a2.5 2.5 0 0 1-2.5 2.5H9.5A2.5 2.5 0 0 1 7 38.5V27a2.5 2.5 0 0 1 2.5-2.5zM21.7 16h4.6a2.5 2.5 0 0 1 2.5 2.5v20a2.5 2.5 0 0 1-2.5 2.5h-4.6a2.5 2.5 0 0 1-2.5-2.5v-20a2.5 2.5 0 0 1 2.5-2.5zM33.9 7h4.6A2.5 2.5 0 0 1 41 9.5v29a2.5 2.5 0 0 1-2.5 2.5h-4.6a2.5 2.5 0 0 1-2.5-2.5v-29A2.5 2.5 0 0 1 33.9 7z"
  />
</svg>
