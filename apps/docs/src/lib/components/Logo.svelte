<!-- An S made of the parts of charts: slices, bars and a point. The same drawing is in static/favicon.svg. -->
<script lang="ts">
  let { size = 28 }: { size?: number } = $props();
</script>

<svg viewBox="5.75 2 20.5 28" width={(size * 20.5) / 28} height={size} aria-hidden="true">
  <g fill="currentColor">
    <path d="M5.75 11.5A9.5 9.5 0 0 1 15.25 2v9.5zM16.75 20.5h9.5a9.5 9.5 0 0 1-9.5 9.5z" />
    <rect x="5.75" y="13" width="20.5" height="6" rx="3" />
    <rect x="5.75" y="24" width="9.5" height="6" rx="3" />
  </g>
  <circle fill="#ff4d1f" cx="21.5" cy="6.75" r="4.75" />
</svg>
