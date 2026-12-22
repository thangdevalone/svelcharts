import { siteUrl } from '#lib/site.server.js';
import { version } from '../../../../packages/svelcharts/package.json';

export const load = ({ url }) => ({ canonical: siteUrl + url.pathname, version });
