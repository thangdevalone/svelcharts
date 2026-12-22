import type { Primitive } from './extract.js';

/** In pixels. */
export const tolerance = 0.01;

const describe = ({ tag, text }: Primitive, index: number) => `#${index} <${tag}>${text && ` "${text}"`}`;

/** Returns one line per difference, so an empty array means the same picture. */
export function compare(expected: Primitive[], actual: Primitive[]): string[] {
  const differences: string[] = [];
  if (expected.length !== actual.length) {
    const count = (list: Primitive[]) => {
      const tags = new Map<string, number>();
      for (const { tag } of list) tags.set(tag, (tags.get(tag) ?? 0) + 1);
      return [...tags].map(([tag, n]) => `${n} ${tag}`).join(', ') || 'nothing';
    };
    differences.push(`painted elements: expected ${count(expected)}; got ${count(actual)}`);
  }

  for (let i = 0; i < Math.min(expected.length, actual.length); i++) {
    const [a, b] = [expected[i]!, actual[i]!];
    const at = describe(a, i);
    for (const key of ['tag', 'text', 'shape'] as const) {
      if (a[key] !== b[key]) differences.push(`${at} ${key}: expected ${a[key]}, got ${b[key]}`);
    }
    for (const property of Object.keys(a.paint)) {
      if (a.paint[property] !== b.paint[property]) {
        differences.push(`${at} ${property}: expected ${a.paint[property]}, got ${b.paint[property]}`);
      }
    }
    if (a.tag !== b.tag || a.shape !== b.shape) continue; // their numbers mean different things
    for (const name of Object.keys(a.numbers)) {
      const [from, to] = [a.numbers[name]!, b.numbers[name] ?? []];
      // Written so that NaN on either side counts as a difference.
      const index = from.findIndex((value, k) => !(Math.abs(value - (to[k] ?? NaN)) <= tolerance));
      if (index >= 0 || from.length !== to.length) {
        differences.push(`${at} ${name}[${index}]: expected ${from[index]}, got ${to[index]}`);
      }
    }
  }
  return differences;
}
