import { marked, type Token, type Tokens } from 'marked';
import { createHighlighter } from 'shiki';

const highlighter = createHighlighter({
  themes: ['github-light', 'github-dark'],
  langs: ['svelte', 'tsx', 'bash', 'ts', 'css', 'js', 'json'],
});

export type Language = 'svelte' | 'tsx' | 'bash' | 'ts' | 'css' | 'js' | 'json';
export interface Snippet {
  code: string;
  html: string;
}

export async function highlight(source: string, lang: Language = 'svelte'): Promise<Snippet> {
  const code = source.trim();
  return {
    code,
    html: (await highlighter).codeToHtml(code, {
      lang,
      themes: { light: 'github-light', dark: 'github-dark' },
      defaultColor: 'light-dark()',
    }),
  };
}

const sources = import.meta.glob('./examples/*.svelte', { query: '?raw', import: 'default', eager: true });

export function exampleSource(name: string) {
  const source = sources[`./examples/${name}.svelte`];
  if (!source) throw new Error(`There is no example called ${name}`);
  return highlight(source as string);
}

/** A page of the docs: text, code to copy, and running examples. */
export type Section =
  { type: 'html'; html: string } | ({ type: 'code' } & Snippet) | ({ type: 'example'; name: string } & Snippet);

export interface Heading {
  id: string;
  text: string;
}

export const slugify = (text: string) =>
  text
    .toLowerCase()
    .replace(/[^\w\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-');

const plain = (text: string) => text.replaceAll('`', '');

export async function renderMarkdown(markdown: string): Promise<{ sections: Section[]; headings: Heading[] }> {
  const sections: Section[] = [];
  const headings: Heading[] = [];
  let pending: Token[] = [];
  const flush = () => {
    if (pending.length > 0) sections.push({ type: 'html', html: marked.parser(pending) });
    pending = [];
  };
  for (const token of marked.lexer(markdown)) {
    const example = /^\[example (\w+)\]$/.exec(token.raw.trim())?.[1];
    if (example) {
      flush();
      sections.push({ type: 'example', name: example, ...(await exampleSource(example)) });
    } else if (token.type === 'code') {
      flush();
      sections.push({ type: 'code', ...(await highlight(token.text, (token as Tokens.Code).lang as Language)) });
    } else if (token.type === 'heading') {
      flush();
      const id = slugify(plain(token.text));
      if (token.depth === 2) headings.push({ id, text: plain(token.text) });
      const content = marked.parseInline(token.text);
      sections.push({ type: 'html', html: `<h${token.depth} id="${id}">${content}</h${token.depth}>` });
    } else {
      pending.push(token);
    }
  }
  flush();
  return { sections, headings };
}
