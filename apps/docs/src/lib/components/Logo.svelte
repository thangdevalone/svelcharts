<!-- Leaning columns that rise. The same drawing is in static/favicon.svg. -->
<script lang="ts">
  let { size = 32 }: { size?: number } = $props();

  const id = $props.id();
</script>

<svg class="mark" viewBox="0 0 48 48" width={size} height={size} aria-hidden="true">
  <linearGradient {id} x1="0" y1="0" x2="1" y2="1">
    <stop stop-color="#ff7a18" />
    <stop offset="1" stop-color="#ff2d00" />
  </linearGradient>
  <rect width="48" height="48" rx="13" fill="url(#{id})" />
  <g transform="skewX(-12) translate(6.4 0)" fill="#fff">
    <rect x="7" y="25" width="8.5" height="16" rx="4.25" />
    <rect x="18.5" y="16" width="8.5" height="25" rx="4.25" />
    <rect x="30" y="7" width="8.5" height="34" rx="4.25" fill="#ffd23f" />
  </g>
</svg>

<style>
  g rect {
    transform-origin: 0 41px;
  }
  @media (prefers-reduced-motion: no-preference) {
    :global(a:hover) > .mark g rect {
      animation: rise 0.55s cubic-bezier(0.3, 1.5, 0.5, 1) backwards;
    }
    g rect:nth-child(2) {
      animation-delay: 0.07s !important;
    }
    g rect:nth-child(3) {
      animation-delay: 0.14s !important;
    }
  }
  @keyframes rise {
    from {
      transform: scaleY(0.3);
    }
  }
</style>
