// Writes dist/legacy, the charts for Svelte 3 and 4: the library compiled together with Svelte 5, once for browsers and
// once for servers, and a component in the old syntax for each of its components.
import { copyFile, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { svelte } from '@sveltejs/vite-plugin-svelte';
import { build } from 'vite';

const root = fileURLToPath(new URL('..', import.meta.url));
const out = `${root}dist/legacy`;
await rm(out, { recursive: true, force: true });
await mkdir(`${out}/map`, { recursive: true });

const { dependencies } = JSON.parse(await readFile(`${root}package.json`, 'utf8'));
// esm-env depends on how the app is bundled, but this code is already made for one side.
const external = Object.keys(dependencies).filter((name) => name !== 'esm-env');

/** npm leaves folders called node_modules out of a package. */
const place = (name) =>
  name
    .replaceAll('\\', '/')
    .replace(/^.*node_modules\//, 'modules/')
    .replace(/^.*packages\/svelcharts\/(legacy|src\/lib)\//, '')
    .replace(/\0/g, '')
    // Svelte 5 would compile a file called `*.svelte.js` once more.
    .replace(/\.svelte/g, '-svelte');

const engine = (side) =>
  build({
    root,
    configFile: false,
    logLevel: 'warn',
    mode: 'production',
    plugins: [svelte({ configFile: false, compilerOptions: { dev: false } })],
    resolve: {
      alias: {
        '#collect': `${root}src/lib/state/collect.${side}.ts`,
        '#render': `${root}legacy/render.${side}.ts`,
      },
      conditions: side === 'server' ? ['svelte', 'node', 'production'] : ['svelte', 'browser', 'production'],
    },
    ssr: { noExternal: true, external },
    build: {
      ssr: side === 'server',
      outDir: `${out}/${side}`,
      minify: false,
      target: 'es2022',
      lib: { entry: `${root}legacy/engine.ts`, formats: ['es'] },
      rolldownOptions: {
        external: (id) => external.some((name) => id === name || id.startsWith(`${name}/`)),
        // Separate files let the bundler of the app leave out the charts that it does not use.
        output: { preserveModules: true, entryFileNames: ({ name }) => `${place(name)}.js`, comments: false },
      },
    },
  });
await Promise.all([engine('browser'), engine('server')]);

const readComponents = async (file) =>
  [...(await readFile(`${root}src/lib/${file}`, 'utf8')).matchAll(/default as (\w+)[^}]*\} from '[^']+\.svelte'/g)].map(
    ([, name]) => name,
  );
const components = await readComponents('index.ts');
const mapComponents = await readComponents('map/index.ts');

await copyFile(`${root}legacy/Part.svelte`, `${out}/Part.svelte`);
await Promise.all(
  [...components, ...mapComponents].map((name) =>
    writeFile(
      `${out}/${mapComponents.includes(name) ? 'map/' : ''}${name}.svelte`,
      `<script>
  import { ${name} } from 'svelcharts/legacy/engine';
  import Part from '${mapComponents.includes(name) ? '..' : '.'}/Part.svelte';
</script>

<Part of={${name}} props={$$props}><slot /></Part>
`,
    ),
  ),
);

const others = [
  'autoPalette',
  'autoTheme',
  'createColorScale',
  'darkPalette',
  'darkTheme',
  'DefaultZIndexes',
  'emptyTheme',
  'getBoxStats',
  'getNiceTickValues',
  'gradients',
  'html',
  'interpolate',
  'lightPalette',
  'lightTheme',
  'linearGradient',
  'matchAppend',
  'matchByDataKey',
  'matchByIndex',
  'modernAuto',
  'modernDark',
  'modernLight',
  'pattern',
  'patterns',
  'registerScale',
  'registerSymbol',
  'rounded',
  'svg',
];
await writeFile(
  `${out}/index.js`,
  `${components.map((name) => `export { default as ${name} } from './${name}.svelte';`).join('\n')}
export { ${others.join(', ')} } from 'svelcharts/legacy/engine';
`,
);
await writeFile(
  `${out}/map/index.js`,
  `${mapComponents.map((name) => `export { default as ${name} } from './${name}.svelte';`).join('\n')}
export { areas, getWorld, loadDetailedWorld } from 'svelcharts/legacy/engine';
`,
);
const fromLibrary = others.filter((name) => name !== 'html' && name !== 'svg');
const declare = (name) =>
  `export class ${name} extends SvelteComponentTyped<Values<Omit<charts.${name}Props, 'children' | 'svgRef'>>, {}, { default: {} }> {}`;
await writeFile(
  `${out}/index.d.ts`,
  `import type { SvelteComponentTyped } from 'svelte';
import type * as charts from '../index.js';

type Values<Props> = { [Name in keyof Props]: Props[Name] | OwnPart };

/** What \`svg\` and \`html\` return. */
export interface OwnPart {
  readonly svelcharts: 'own part';
}
/** Your component, whose root is an element of an svg, as a value for \`shape\`, \`dot\`, \`tick\` and the like. */
export function svg(component: new (...args: any[]) => any): OwnPart;
/** Your component as a value for the \`content\` of a tooltip or legend. */
export function html(component: new (...args: any[]) => any): OwnPart;

export { ${fromLibrary.join(', ')} } from '../index.js';
${components.map(declare).join('\n')}
`,
);
await writeFile(
  `${out}/map/index.d.ts`,
  `import type { SvelteComponentTyped } from 'svelte';
import type { OwnPart } from '../index.js';
import type * as charts from '../../map/index.js';

type Values<Props> = { [Name in keyof Props]: Props[Name] | OwnPart };

export { areas, getWorld, loadDetailedWorld } from '../../map/index.js';
${mapComponents.map(declare).join('\n')}
`,
);
console.log(`Charts for Svelte 3 and 4: ${components.length + mapComponents.length} components.`);
