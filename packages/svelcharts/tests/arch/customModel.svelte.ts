export class CustomModel {
  animate = $state(false);
  /** Snippets draw with LineDrawShape and AreaRevealShape. */
  keepsEntrance = $state(false);
  dashes = $state<string | undefined>(undefined);
  colors = $state.raw<string[]>(['red', 'green', 'blue']);
}
