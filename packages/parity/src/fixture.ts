/** A drawing described without a framework, so that Recharts and svelcharts can both render it. */
export interface FixtureNode {
  /** Name of a component that Recharts exports. */
  type: string;
  /** Props in Recharts' spelling. The Svelte adapter renames the few that differ. */
  props?: Record<string, unknown>;
  children?: FixtureNode[];
}

export interface Fixture {
  name: string;
  root: FixtureNode;
  /** svelcharts does not have all the components yet. The suite fails if this is still set once it does. */
  pending?: boolean;
}

export const node = (type: string, props?: Record<string, unknown>, ...children: FixtureNode[]): FixtureNode => ({
  type,
  props,
  children,
});

/** The few components with another name in svelcharts. */
export const nameOf = (type: string) => (type === 'RechartsThemeProvider' ? 'ThemeProvider' : type);

export const typesOf = (root: FixtureNode): string[] => [
  ...new Set([root.type, ...(root.children ?? []).flatMap(typesOf)]),
];
