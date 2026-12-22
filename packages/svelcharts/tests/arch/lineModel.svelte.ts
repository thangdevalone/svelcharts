import type { LineAppProps } from './LineApp.svelte';

export class LineModel implements LineAppProps {
  data = $state.raw<Record<string, unknown>[] | undefined>(undefined);
  width = $state.raw(500);
  middle = $state.raw(false);
  animate = $state.raw(false);
  stroke = $state.raw('red');
  yWidth = $state.raw<number | 'auto' | undefined>(undefined);
  customTooltip = $state.raw(false);
  onclick = $state.raw<LineAppProps['onclick']>(undefined);
  onAnimationStart = $state.raw<(() => void) | undefined>(undefined);
  onAnimationEnd = $state.raw<(() => void) | undefined>(undefined);
}
