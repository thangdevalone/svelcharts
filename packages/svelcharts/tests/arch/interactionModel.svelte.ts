import type { BrushRange, SyncMethod } from 'svelcharts-src/index.js';

type Row = { name: string; uv: number };
export const rows = (count: number, first = 0): Row[] =>
  Array.from({ length: count }, (_, i) => ({ name: String.fromCharCode(65 + first + i), uv: 100 * ((i % 5) + 1) }));

export interface InteractionProps {
  data: Row[];
  startIndex?: number;
  endIndex?: number;
  gap?: number;
  syncId?: string;
  syncMethod?: SyncMethod;
  second?: Row[];
  shared?: boolean;
  onChange?: (range: BrushRange) => void;
  onDragEnd?: (range: BrushRange) => void;
  ontouchmove?: (...args: unknown[]) => void;
}

/** Props of InteractionApp that a test can change while the charts are mounted. */
export class InteractionModel implements InteractionProps {
  data = $state.raw(rows(11));
  startIndex = $state<number | undefined>();
  endIndex = $state<number | undefined>();
  gap = $state(1);
  syncId = $state<string | undefined>();
  syncMethod = $state.raw<SyncMethod | undefined>();
  second = $state.raw<Row[] | undefined>();
  shared = $state(true);
  onChange = $state.raw<InteractionProps['onChange']>();
  onDragEnd = $state.raw<InteractionProps['onDragEnd']>();
  ontouchmove = $state.raw<InteractionProps['ontouchmove']>();
}
