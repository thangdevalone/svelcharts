import { error } from '@sveltejs/kit';
import { allPages } from '#lib/content.server.js';
import { renderMarkdown } from '#lib/server.js';

export const entries = () => allPages.map(({ slug }) => ({ slug }));

export const load = async ({ params }) => {
  const page = allPages.find(({ slug }) => slug === params.slug);
  if (!page) error(404, 'Not found');
  const { title, search, description, body } = page;
  return { title, search, description, ...(await renderMarkdown(body)) };
};
