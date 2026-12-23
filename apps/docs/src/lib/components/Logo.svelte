<!-- An S made of slices and bars. The same drawing is in static/favicon.svg. -->
<script lang="ts">
  let { size = 28 }: { size?: number } = $props();
</script>

<svg viewBox="3 3 42 42" width={size} height={size} aria-hidden="true">
  <path fill="#ff3e00" d="M24 3v21H3A21 21 0 0 1 24 3zM26 3h19v9H26z" />
  <path fill="currentColor" d="M24 45V26h21a21 21 0 0 1-21 19zM3 36h19v9H3z" />
</svg>
