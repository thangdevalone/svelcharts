import { allPaths } from '#lib/content.server.js';
import { siteUrl } from '#lib/site.server.js';

export const prerender = true;

export const GET = () =>
  new Response(
    `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${allPaths.map((path) => `  <url><loc>${siteUrl}${path}</loc></url>`).join('\n')}
</urlset>
`,
    { headers: { 'content-type': 'application/xml' } },
  );
