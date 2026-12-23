import { error } from '@sveltejs/kit';
import { categories } from '#lib/blocks/index.js';

export const entries = () => categories.map(({ id }) => ({ category: id }));

export const load = ({ params }) => {
  const category = categories.find(({ id }) => id === params.category);
  if (!category) error(404, 'Not found');
  return { category };
};
