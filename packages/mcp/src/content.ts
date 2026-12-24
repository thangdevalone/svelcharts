import raw from './content.json' with { type: 'json' };

export interface Example {
  name: string;
  category: string;
  title: string;
  about: string;
  files: { name: string; code: string }[];
}
export interface Guide {
  name: string;
  title: string;
  description: string;
  text: string;
}

/** Written by scripts/build-content.mjs. */
export const { palettes, examples, guides, props } = raw as {
  palettes: Record<string, string[]>;
  examples: Example[];
  guides: Guide[];
  props: Record<string, string>;
};
