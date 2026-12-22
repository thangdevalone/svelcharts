import { readApi } from '#lib/api.server.js';

export const load = () => ({ components: readApi() });
