import type { Component } from 'svelte';
import type { Category } from './types.js';

const metas = import.meta.glob<Category>('./*/meta.ts', { import: 'default', eager: true });
export const categories = Object.values(metas).sort((a, b) => a.order - b.order);

const files = import.meta.glob<Component>('./*/*.svelte', { import: 'default', eager: true });
const components = new Map(Object.entries(files).map(([path, file]) => [path.replace(/^.*\/|\.svelte$/g, ''), file]));

export function componentOf(name: string): Component {
  const component = components.get(name);
  if (!component) throw new Error(`There is no block called ${name}`);
  return component;
}
