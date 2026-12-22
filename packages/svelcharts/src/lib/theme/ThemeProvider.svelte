<!-- Ported from Recharts 3.11.3 (MIT), commit c4491f1: src/theme/RechartsThemeContext.ts -->
<script lang="ts" module>
  import type { Snippet } from 'svelte';
  import type { ChartTheme } from './ChartTheme.js';

  export interface ThemeProviderProps {
    /** The look of all charts inside, for example `darkTheme`. A `theme` on a chart wins. */
    theme: ChartTheme | null | undefined;
    children?: Snippet;
  }
</script>

<script lang="ts">
  import { setTheme } from './context.js';

  let { theme, children }: ThemeProviderProps = $props();

  setTheme(() => theme);
</script>

{@render children?.()}
