/** A function of a chart: its source for the Svelte code, and itself for drawing the SVG. */
export class Func {
  readonly code: string;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  readonly call: (...args: any[]) => unknown;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  constructor(code: string, call: (...args: any[]) => unknown) {
    this.code = code;
    this.call = call;
  }
}
/** A constant of the script, such as the data. */
export class Constant {
  readonly name: string;
  readonly value: unknown;
  constructor(name: string, value: unknown) {
    this.name = name;
    this.value = value;
  }
}

export interface Part {
  name: string;
  props: Record<string, unknown>;
  /** Props that hold for this data only. A component, whose data can change, does without. */
  picture?: Record<string, unknown>;
  children: Part[];
}
type Child = Part | false | undefined | readonly Child[];

/** Describes a component. Props that are `undefined` are left out. */
export function part(name: string, props: Record<string, unknown> = {}, ...children: Child[]): Part {
  return {
    name,
    props: Object.fromEntries(Object.entries(props).filter(([, value]) => value !== undefined)),
    children: (children.flat(5) as (Part | false | undefined)[]).filter((child): child is Part => Boolean(child)),
  };
}

export interface LegendEntry {
  name: string;
  color: string;
  isLine?: boolean;
}

/** A finished design, from which both outputs are made. */
export interface Design {
  chart: Part;
  /** Constants of the script in their order. */
  constants: Constant[];
  /** Functions of the script, by name. */
  functions: Record<string, Func>;
  height: number;
  legend: LegendEntry[];
  /** What was decided, for the model to pass on. */
  notes: string[];
}

/** JavaScript for a value, in the style of the examples: single quotes and no quotes around simple keys. */
export function toCode(value: unknown): string {
  if (value instanceof Func) return value.code;
  if (value instanceof Constant) return value.name;
  if (typeof value === 'string') {
    const text = JSON.stringify(value)
      .slice(1, -1)
      .replaceAll('\\"', '"')
      .replaceAll("'", "\\'")
      // The end of a script would end it inside of a string too.
      .replaceAll('</', '<\\/')
      .replaceAll('<!--', '<\\!--');
    return `'${text}'`;
  }
  if (Array.isArray(value)) return `[${value.map(toCode).join(', ')}]`;
  if (value instanceof Date) return toCode(value.toISOString());
  if (typeof value === 'object' && value !== null) {
    const entries = Object.entries(value).filter(([, entry]) => entry !== undefined);
    if (entries.length === 0) return '{}';
    return `{ ${entries.map(([name, entry]) => `${/^[A-Za-z_$][\w$]*$/.test(name) ? name : toCode(name)}: ${toCode(entry)}`).join(', ')} }`;
  }
  return String(value);
}
