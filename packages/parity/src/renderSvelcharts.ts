import { mount, unmount } from 'svelte';
import * as svelcharts from 'svelcharts';
import { typesOf, type FixtureNode } from './fixture.js';
import Tree from './Tree.svelte';

export const missingComponents = (root: FixtureNode) => typesOf(root).filter((type) => !(type in svelcharts));

export function renderSvelcharts(target: Element, root: FixtureNode): () => void {
  const tree = mount(Tree, { target, props: { node: root } });
  return () => void unmount(tree);
}
