import changelog from '../../../../packages/svelcharts/CHANGELOG.md?raw';
import { components } from './api.server.js';

const files = import.meta.glob('../content/*.md', { query: '?raw', import: 'default', eager: true }) as Record<
  string,
  string
>;

export interface Page {
  slug: string;
  title: string;
  description: string;
  group: string;
  body: string;
}

const pages = new Map<string, Page>();
for (const [path, text] of Object.entries(files)) {
  const slug = path.split('/').at(-1)!.replace('.md', '');
  const [, head, body] = /^---\r?\n([\s\S]*?)\r?\n---\r?\n([\s\S]*)$/.exec(text)!;
  const field = (name: string) => new RegExp(`^${name}: (.*)$`, 'm').exec(head!)![1]!.trim();
  pages.set(slug, {
    slug,
    title: field('title'),
    description: field('description'),
    group: field('group'),
    body: body!,
  });
}
pages.set('changelog', {
  slug: 'changelog',
  title: 'Changelog',
  description: 'What changed in each release.',
  group: 'Help',
  body: changelog.replace(/^# .*$/m, ''),
});

const order = [
  ...['ssr', 'migrate'],
  ...[
    'lines',
    'bars',
    'areas',
    'scatter',
    'pies',
    'diagrams',
    'labels',
    'axes',
    'tooltip',
    'legend',
    'sizing',
    'styling',
    'themes',
    'customising',
    'animation',
    'events',
    'zoom',
    'hooks',
  ],
  ...['performance', 'accessibility', 'typescript'],
  ...['troubleshooting', 'roadmap', 'changelog'],
];
for (const slug of pages.keys()) if (!order.includes(slug)) throw new Error(`${slug}.md is not in the menu`);

export const allPages = order.map((slug) => pages.get(slug)!);

export interface MenuGroup {
  title: string;
  links: Array<{ title: string; href: string }>;
}

const linksOf = (group: string) =>
  allPages.filter((page) => page.group === group).map(({ title, slug }) => ({ title, href: `/docs/${slug}/` }));

export const menu: MenuGroup[] = [
  { title: 'Introduction', links: [{ title: 'Get started', href: '/docs/' }, ...linksOf('Introduction')] },
  { title: 'Guides', links: linksOf('Guides') },
  {
    title: 'API reference',
    links: [
      { title: 'Overview', href: '/docs/api/' },
      ...components.map(([name]) => ({ title: name, href: `/docs/api/${name}/` })),
      { title: 'Functions', href: '/docs/api/functions/' },
      { title: 'Types', href: '/docs/api/types/' },
    ],
  },
  { title: 'Help', links: linksOf('Help') },
];

export const allPaths = ['/', '/examples/', ...menu.flatMap((group) => group.links.map((link) => link.href))];
