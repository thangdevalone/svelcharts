import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import { examples, guides, props } from './content.js';
import { design, SpecError } from './design.js';
import { chartShape, chartSpec } from './spec.js';
import { toSvelte } from './svelte.js';
import { toSvg } from './svg.js';

const SITE = 'https://svelcharts.modern-ui.org';

const instructions = `svelcharts turns data into charts that look good without tuning.

- Use make_chart whenever somebody wants a chart. Pass the data as it is, and a title that says what the chart shows.
- output "svg" is a finished picture for any app, page, document or e-mail. output "svelte" is a component for a Svelte project, with tooltips and animation.
- Pass on the notes of the result: they say what was decided for the reader.
- For something that make_chart does not offer, find_examples and get_example have ${examples.length} finished charts to adapt, and get_props and read_guide explain the library. Do not guess the names of props.`;

const text = (...parts: string[]) => ({ content: parts.map((part) => ({ type: 'text' as const, text: part })) });
const mistake = (message: string) => ({ ...text(message), isError: true });

/** What somebody may have meant. */
function closest(name: string, all: readonly string[]): string[] {
  const wanted = name.toLowerCase();
  const matches = all.filter((other) => other.toLowerCase().includes(wanted) || wanted.includes(other.toLowerCase()));
  return (matches.length > 0 ? matches : all).slice(0, 40);
}

export function createServer(): McpServer {
  const server = new McpServer({ name: 'svelcharts', version: '0.1.0' }, { instructions });
  const annotations = { readOnlyHint: true, openWorldHint: false };

  server.registerTool(
    'make_chart',
    {
      title: 'Make a chart',
      description:
        'Turns data into a good-looking chart: bars, lines, areas, pies, radar, scatter, heatmap, calendar, candlesticks, box plot, treemap, funnel or world map. Returns an SVG for any app, or a Svelte component. Only data is required.',
      inputSchema: {
        ...chartShape,
        output: z
          .enum(['svg', 'svelte', 'svelte4', 'both'])
          .default('svg')
          .describe(
            'svg: a finished picture. svelte: a component for Svelte 5. svelte4: for Svelte 3 and 4. both: svg and svelte.',
          ),
      },
      annotations,
    },
    ({ output, ...input }) => {
      const spec = chartSpec.parse(input);
      try {
        const result = design(spec);
        const parts: string[] = [];
        if (output === 'svg' || output === 'both') parts.push(toSvg(result, spec));
        if (output !== 'svg') {
          const version = output === 'svelte4' ? 'svelte4' : 'svelte5';
          parts.push(
            `Install it with: npm install svelcharts\n\n\`\`\`svelte\n${toSvelte(result, spec, version)}\`\`\``,
          );
        }
        if (result.notes.length > 0) parts.push(`Notes:\n${result.notes.map((note) => `- ${note}`).join('\n')}`);
        return text(...parts);
      } catch (error) {
        if (error instanceof SpecError) return mistake(error.message);
        throw error;
      }
    },
  );

  server.registerTool(
    'find_examples',
    {
      title: 'Find finished charts',
      description:
        'Lists finished Svelte charts to copy, by words such as "stacked", "tooltip" or "map". Without a query, all of them.',
      inputSchema: { query: z.string().max(100).optional() },
      annotations,
    },
    ({ query }) => {
      const words = (query ?? '').toLowerCase().split(/\s+/).filter(Boolean);
      const found = examples
        .map((example) => {
          const about = `${example.name} ${example.category} ${example.title} ${example.about}`.toLowerCase();
          return { example, score: words.filter((word) => about.includes(word.replace(/s$/, ''))).length };
        })
        .filter(({ score }) => words.length === 0 || score > 0)
        .sort((a, b) => b.score - a.score);
      if (found.length === 0)
        return text(
          `Nothing for "${query}". The categories are: ${[...new Set(examples.map(({ category }) => category))].join(', ')}.`,
        );
      return text(
        found
          .map(({ example: { name, category, title, about } }) => `${name} (${category}): ${title}. ${about}`)
          .join('\n'),
      );
    },
  );

  server.registerTool(
    'get_example',
    {
      title: 'Get the code of a finished chart',
      description: 'Returns the Svelte code of a chart from find_examples.',
      inputSchema: { name: z.string().max(100) },
      annotations,
    },
    ({ name }) => {
      const example = examples.find((other) => other.name.toLowerCase() === name.toLowerCase());
      if (!example)
        return mistake(
          `There is no example "${name}". Similar: ${closest(
            name,
            examples.map((other) => other.name),
          ).join(', ')}.`,
        );
      return text(
        `${example.title}. ${example.about}\nSee it: ${SITE}/charts/${example.category}/#${example.name}\nThe colours --chart-1 to --chart-5 are CSS variables. Set them, or write colours instead.`,
        ...example.files.map((file) => `${file.name}\n\n\`\`\`svelte\n${file.code}\`\`\``),
      );
    },
  );

  server.registerTool(
    'get_props',
    {
      title: 'Look up the props of a component',
      description:
        'Returns the props of a svelcharts component with their types and meaning, such as Bar, XAxis, Tooltip or MapChart.',
      inputSchema: { component: z.string().max(100) },
      annotations,
    },
    ({ component }) => {
      const wanted = component
        .replace(/[<>/\s]/g, '')
        .replace(/Props$/, '')
        .toLowerCase();
      // Charts with axes, and round ones, have their props in common.
      const shared = /^(line|bar|area|scatter|composed|funnel)chart$/.test(wanted)
        ? ['CartesianChartProps', 'ChartProps']
        : /^(pie|radar|radialbar)chart$/.test(wanted)
          ? ['PolarChartProps', 'ChartProps']
          : [];
      const own = Object.keys(props).find((name) => name.toLowerCase() === `${wanted}props`);
      const found = own ? [own] : shared;
      if (found.length === 0)
        return mistake(
          `There is no component "${component}". Similar: ${closest(
            wanted,
            Object.keys(props).map((name) => name.replace(/Props$/, '')),
          ).join(', ')}.`,
        );
      const data = own && /Map(Dots|Regions)/.test(own) ? ['RegionDataProps'] : [];
      return text([...found, ...data].map((name) => props[name]).join('\n\n'));
    },
  );

  server.registerTool(
    'read_guide',
    {
      title: 'Read a guide',
      description:
        'Returns a guide of svelcharts, such as tooltip, axes, maps, themes or migrate. Without a name, the list of guides.',
      inputSchema: { name: z.string().max(100).optional() },
      annotations,
    },
    ({ name }) => {
      const list = guides.map((guide) => `${guide.name}: ${guide.title}. ${guide.description}`).join('\n');
      if (!name) return text(list);
      const guide = guides.find((other) => other.name === name.toLowerCase());
      if (!guide) return mistake(`There is no guide "${name}". The guides are:\n${list}`);
      return text(`# ${guide.title}\n\n${guide.text}`);
    },
  );

  return server;
}
