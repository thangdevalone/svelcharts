<!-- Shows a colour of the theme of the chart, as text. -->
<svelte:options namespace="svg" />

<script lang="ts">
  import { useTheme } from 'svelcharts-src/index.js';

  const theme = useTheme();
</script>

<text class="theme">{theme.current?.graphicalItems?.[0]?.stroke ?? 'none'}</text>
