export class CustomModel {
  animate = $state(false);
  colors = $state.raw<string[]>(['red', 'green', 'blue']);
}
