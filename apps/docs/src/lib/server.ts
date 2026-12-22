import { createHighlighter } from 'shiki';

const highlighter = createHighlighter({ themes: ['github-light'], langs: ['svelte', 'bash', 'ts'] });

export interface Snippet {
  code: string;
  html: string;
}

export async function highlight(source: string, lang: 'svelte' | 'bash' | 'ts' = 'svelte'): Promise<Snippet> {
  const code = source.trim();
  return { code, html: (await highlighter).codeToHtml(code, { lang, theme: 'github-light' }) };
}

const sources = import.meta.glob('./examples/*.svelte', { query: '?raw', import: 'default', eager: true });

export const exampleSource = (name: string) => highlight(sources[`./examples/${name}.svelte`] as string);
