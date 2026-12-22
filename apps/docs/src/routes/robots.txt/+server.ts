import { siteUrl } from '#lib/site.server.js';

export const prerender = true;

export const GET = () => new Response(`User-agent: *\nAllow: /\n\nSitemap: ${siteUrl}/sitemap.xml\n`);
