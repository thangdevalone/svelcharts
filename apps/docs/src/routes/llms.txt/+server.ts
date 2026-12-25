import { components } from '#lib/api.server.js';
import { categories } from '#lib/blocks/index.js';
import { allPages } from '#lib/content.server.js';
import { siteUrl } from '#lib/site.server.js';

export const prerender = true;

const link = (title: string, path: string, about: string) => `- [${title}](${siteUrl}${path}): ${about}`;

/** The site as a list, for programs that write code and look up how a library works. */
export const GET = () =>
  new Response(
    `# svelcharts

> A chart library for Svelte 3, 4 and 5 with the components and props of Recharts. It draws SVG and renders on the server.

Install it with \`npm install svelcharts\`. Import charts from \`svelcharts\`, maps from \`svelcharts/map\`, and everything for Svelte 3 and 4 from \`svelcharts/legacy\`.

## Guides

${link('Get started', '/docs/', 'Install the package and draw the first chart.')}
${allPages.map(({ title, slug, description }) => link(title, `/docs/${slug}/`, description)).join('\n')}

## Charts to copy

${categories.map(({ id, title, description }) => link(title, `/charts/${id}/`, description)).join('\n')}

## API

${components.map(([name, summary]) => link(name, `/docs/api/${name}/`, summary)).join('\n')}
`,
    { headers: { 'content-type': 'text/plain; charset=utf-8' } },
  );
