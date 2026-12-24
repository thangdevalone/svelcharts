// Runs every check at the same time and prints the output of those that fail.
import { exec } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const checks = {
  format: 'pnpm run format:check',
  lint: 'pnpm run lint',
  'types: library': 'pnpm --filter svelcharts run check',
  'types: parity': 'pnpm --filter @svelcharts/parity run check',
  'tests: library': 'pnpm --filter svelcharts run test',
  'tests: parity': 'pnpm --filter @svelcharts/parity run test',
  'consumer app': 'pnpm run test:consumer',
};

const cwd = fileURLToPath(new URL('..', import.meta.url));

const run = ([name, command]) =>
  new Promise((resolve) => {
    const start = performance.now();
    exec(command, { cwd, maxBuffer: 5e7 }, (error, stdout, stderr) => {
      const seconds = ((performance.now() - start) / 1000).toFixed(1);
      console.log(`${error ? 'FAIL' : 'ok  '}  ${name} (${seconds}s)`);
      resolve(error ? `\n===== ${name} =====\n${stdout}${stderr}` : '');
    });
  });

// These use the built library, which the consumer app check has just written.
const afterwards = {
  'Svelte 3 and 4': 'node -e "process.env.SKIP_BUILD=1;import(\'./scripts/test-legacy.mjs\')"',
  'MCP server': 'pnpm --filter svelcharts-mcp run check && pnpm --filter svelcharts-mcp run test',
  'types: website': 'pnpm --filter @svelcharts/docs run check',
  'website builds and works':
    'pnpm --filter @svelcharts/docs run build && pnpm --filter @svelcharts/docs run test:site',
};

const runAll = (group) => Promise.all(Object.entries(group).map(run));
const results = [...(await runAll(checks)), ...(await runAll(afterwards))];
const failures = results.filter(Boolean);
if (failures.length > 0) {
  console.error(failures.join('\n'));
  process.exitCode = 1;
}
