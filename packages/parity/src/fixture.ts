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

/** The functions that make gradients and patterns. Both libraries have them, and each needs its own. */
export interface FillTools {
  pattern: (value: never) => unknown;
  linearGradient: (value: never) => unknown;
  patterns: Record<string, unknown>;
  gradients: Record<string, unknown>;
}

/** Writes `{ $fill: 'diagonal', color: 'red' }` as the fill of a library, anywhere in the props. */
export function withFills(value: unknown, tools: FillTools): unknown {
  if (Array.isArray(value)) return value.map((item) => withFills(item, tools));
  if (typeof value !== 'object' || value === null || Object.getPrototypeOf(value) !== Object.prototype) return value;
  if ('$fill' in value) {
    const { $fill, ...rest } = value;
    const name = String($fill);
    const definition =
      name in tools.gradients
        ? tools.linearGradient(tools.gradients[name] as never)
        : tools.pattern(tools.patterns[name] as never);
    return { ...rest, definition };
  }
  return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, withFills(item, tools)]));
}
