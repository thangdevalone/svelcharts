import { components } from '#lib/api.server.js';

export const load = () => ({ components: components.map(([name, summary]) => ({ name, summary })) });
