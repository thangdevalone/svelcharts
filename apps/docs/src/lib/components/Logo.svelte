<!-- A dinosaur whose tail is a bar chart. The same drawing is in static/favicon.svg. -->
<script lang="ts">
  let { size = 34 }: { size?: number } = $props();
</script>

<svg viewBox="0 0 57 51" width={(size * 57) / 51} height={size} aria-hidden="true">
  <path fill="#00bfa5" d="M0 38a2 2 0 0 1 2-2h7v10H2a2 2 0 0 1-2-2zM27 9h9v37h-9z" />
  <path fill="#ff4a1c" d="M9 27h9v19H9zM36 2a2 2 0 0 1 2-2h11a8 8 0 0 1 8 8v8a2 2 0 0 1-2 2h-9v28H36z" />
  <path fill="#ffc01f" d="M18 18h9v28h-9z" />
  <path
    fill="currentColor"
    d="M18 46h6.5a2.5 2.5 0 0 1 2.5 2.5v1.5a1 1 0 0 1-1 1h-7a1 1 0 0 1-1-1zM36 46h7.5a2.5 2.5 0 0 1 2.5 2.5v1.5a1 1 0 0 1-1 1h-8a1 1 0 0 1-1-1z"
  />
  <g fill="#fff"><circle cx="43.5" cy="8.5" r="3.2" /><circle cx="51.5" cy="8.5" r="3.2" /></g><g fill="#17171c">
    <circle cx="44.3" cy="8.7" r="1.7" /><circle cx="52.3" cy="8.7" r="1.7" />
  </g>
</svg>
