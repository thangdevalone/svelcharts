import type { SeriesAppProps, SeriesKind } from './SeriesApp.svelte';

/** Props of SeriesApp that a test can change while the chart is mounted. */
export class SeriesModel implements SeriesAppProps {
  kind = $state<SeriesKind>('bar');
  data = $state.raw<Record<string, unknown>[] | undefined>(undefined);
  animate = $state(false);
  shared = $state(true);
  hide = $state(false);
  activeBar = $state<boolean | { fill: string }>(false);
  shape = $state(false);
  onclick = $state.raw<((...args: unknown[]) => void) | undefined>(undefined);
  onmouseenter = $state.raw<((...args: unknown[]) => void) | undefined>(undefined);
}
