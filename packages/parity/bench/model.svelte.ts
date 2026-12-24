import type { BenchProps } from './page.js';

/** Props whose data can be replaced. */
export class BenchModel {
  readonly kind: BenchProps['kind'];
  readonly dot: boolean;
  readonly animate: boolean;
  data = $state.raw<BenchProps['data']>([]);

  constructor({ kind, dot, animate, data }: BenchProps) {
    this.kind = kind;
    this.dot = dot;
    this.animate = animate;
    this.data = data;
  }
}
