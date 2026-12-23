<!-- A leaning pill in the orange of Svelte with a bar chart in it. The same drawing is in static/favicon.svg. -->
<script lang="ts">
  let { size = 32 }: { size?: number } = $props();
</script>

<svg viewBox="4 1 40 46" width={(size * 40) / 46} height={size} aria-hidden="true">
  <rect x="9" y="1" width="30" height="46" rx="15" transform="rotate(30 24 24)" fill="#ff3e00" />
  <path
    fill="#fff"
    d="M14 24.8h2.4a1.5 1.5 0 0 1 1.5 1.5v7h-5.4v-7a1.5 1.5 0 0 1 1.5-1.5zM21.4 19.3h2.4a1.5 1.5 0 0 1 1.5 1.5v12.5h-5.4V20.8a1.5 1.5 0 0 1 1.5-1.5zM28.8 13.8h2.4a1.5 1.5 0 0 1 1.5 1.5v18h-5.4V15.3a1.5 1.5 0 0 1 1.5-1.5z"
  />
</svg>
