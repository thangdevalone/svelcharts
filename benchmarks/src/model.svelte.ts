type Data = Array<{ x: number; y: number }>;

/** Data that changes from outside of the chart. */
export class Model {
  data: Data = $state.raw([]);
  constructor(data: Data) {
    this.data = data;
  }
}
