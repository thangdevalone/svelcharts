export interface Row {
  name: string;
  a: number;
  b: number;
}

/** What the test changes, and what the charts tell it. */
export class MemoryModel {
  rows: Row[] = $state.raw([]);
  /** Which half of the parts is there. */
  isFirst = $state(true);
}
