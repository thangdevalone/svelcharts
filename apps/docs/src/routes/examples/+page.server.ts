import { groups } from '#lib/gallery.server.js';

export const load = () => ({
  groups: groups.map(({ id, title, examples }) => ({
    id,
    title,
    examples: examples.map(([name, title, description]) => ({ name, title, description })),
  })),
});
