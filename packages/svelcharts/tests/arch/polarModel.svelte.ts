import type { PolarAppProps, PolarKind } from './PolarApp.svelte';

type Handler = (...args: unknown[]) => void;

/** Props of PolarApp that a test can change while the chart is mounted. */
export class PolarModel implements PolarAppProps {
  kind = $state<PolarKind>('pie');
  data = $state.raw<Record<string, unknown>[] | undefined>(undefined);
  animate = $state(false);
  shared = $state(true);
  hide = $state(false);
  active = $state<boolean | { fill: string }>(false);
  shape = $state(false);
  extra = $state(false);
  onclick = $state.raw<Handler | undefined>(undefined);
  onmouseenter = $state.raw<Handler | undefined>(undefined);
  onAnimationEnd = $state.raw<(() => void) | undefined>(undefined);
}
