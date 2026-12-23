import { createElement, type ComponentType, type ReactNode } from 'react';
import { createRoot } from 'react-dom/client';
import * as Recharts from 'recharts';
import { withFills, type FixtureNode } from './fixture.js';

const components = Recharts as unknown as Record<string, ComponentType<Record<string, unknown>> | undefined>;

const toElement = ({ type, props, children = [] }: FixtureNode, key?: number): ReactNode => {
  const component = components[type];
  if (!component) throw new Error(`Recharts does not export ${type}`);
  return createElement(component, { ...props, key }, ...children.map(toElement));
};

export function renderRecharts(target: Element, root: FixtureNode): () => void {
  const reactRoot = createRoot(target);
  reactRoot.render(toElement(withFills(root, Recharts as never) as FixtureNode));
  return () => reactRoot.unmount();
}
