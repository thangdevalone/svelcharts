// Runs the checks with another version of Svelte: node scripts/use-svelte.mjs 5.58.1 && pnpm install --no-frozen-lockfile
import { execSync } from 'node:child_process';
import { readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

const wanted = process.argv[2] ?? 'latest';
if (!/^[\w.-]+$/.test(wanted)) throw new Error(`Not a version: ${wanted}`);
const version = execSync(`npm view svelte@${wanted} version`, { encoding: 'utf8' }).trim();
const file = fileURLToPath(new URL('../pnpm-workspace.yaml', import.meta.url));
const text = await readFile(file, 'utf8');
await writeFile(file, `${text.replace(/^( {2}svelte: ).*$/m, `$1${version}`)}\nminimumReleaseAge: 0\n`);
console.log(`Svelte ${version}`);
