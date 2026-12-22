import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { expect, it } from 'vitest';

type Entry =
  | { status: 'ported' }
  | { status: 'rewritten'; where: string }
  | { status: 'dropped'; reason: string }
  | { status: 'planned'; phase: number };

const root = new URL('../../../../', import.meta.url);
const portMap = JSON.parse(readFileSync(new URL('packages/parity/port-map.json', root), 'utf8')) as Record<
  string,
  Entry
>;
const portedFolder = new URL('packages/svelcharts/tests/recharts/', root);
const toPorted = (spec: string) => spec.replace(/^test\//, '').replace(/\.tsx$/, '.ts');

it('accounts for every spec of Recharts 3.11.3', () => {
  expect(Object.keys(portMap)).toHaveLength(388);
  const unexplained = Object.entries(portMap).filter(([, entry]) => {
    if (entry.status === 'dropped') return !entry.reason;
    if (entry.status === 'planned') return !(entry.phase >= 2 && entry.phase <= 7);
    if (entry.status === 'rewritten')
      return !entry.where.split(' and ').every((path) => existsSync(new URL(path, root)));
    return entry.status !== 'ported';
  });
  expect(unexplained).toEqual([]);
});

it('marks exactly the specs that exist here as ported', () => {
  const listed = Object.keys(portMap).filter((spec) => portMap[spec]!.status === 'ported');
  const existing = readdirSync(portedFolder, { recursive: true, encoding: 'utf8' })
    .map((path) => path.replaceAll('\\', '/'))
    .filter((path) => path.endsWith('.spec.ts'));
  expect(listed.map(toPorted).sort()).toEqual(existing.sort());
});
