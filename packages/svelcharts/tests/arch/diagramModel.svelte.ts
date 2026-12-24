import type { SankeyData } from 'svelcharts-src/index.js';
import type { DiagramAppProps, DiagramKind } from './DiagramApp.svelte';

type Handler = (...args: unknown[]) => void;

/** Props of DiagramApp that a test can change while the chart is mounted. */
export class DiagramModel implements DiagramAppProps {
  kind = $state<DiagramKind>('funnel');
  data = $state.raw<Record<string, unknown>[] | undefined>(undefined);
  flows = $state.raw<SankeyData | undefined>(undefined);
  animate = $state(false);
  active = $state<boolean | { fill: string }>(false);
  shape = $state(false);
  ownData = $state(false);
  onclick = $state.raw<Handler | undefined>(undefined);
  onmouseenter = $state.raw<Handler | undefined>(undefined);
}
