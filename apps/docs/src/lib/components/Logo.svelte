<!-- A leaning pill in the orange of Svelte with a bar chart in it. The same drawing is in static/favicon.svg. -->
<script lang="ts">
  let { size = 32 }: { size?: number } = $props();
</script>

<svg viewBox="4 1 40 46" width={(size * 40) / 46} height={size} aria-hidden="true">
  <rect x="9" y="1" width="30" height="46" rx="15" transform="rotate(30 24 24)" fill="#ff3e00" />
  <path
    fill="#fff"
    d="M12.8 24.5h2.4a1.5 1.5 0 0 1 1.5 1.5v7h-5.4v-7a1.5 1.5 0 0 1 1.5-1.5zM20.2 19h2.4a1.5 1.5 0 0 1 1.5 1.5V33h-5.4V20.5a1.5 1.5 0 0 1 1.5-1.5zM27.6 13.5H30a1.5 1.5 0 0 1 1.5 1.5v18h-5.4V15a1.5 1.5 0 0 1 1.5-1.5z"
  />
</svg>
