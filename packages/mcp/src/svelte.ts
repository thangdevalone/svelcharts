import { themes } from './design.js';
import type { ChartSpec } from './spec.js';
import { Constant, toCode, type Design, type Part } from './tree.js';

const isOfMap = (name: string) => name.startsWith('Map');

function toMarkup({ name, props, children }: Part, indent: string): string {
  const attributes = Object.entries(props).map(([key, value]) => {
    if (value === true) return key;
    if (typeof value === 'string' && /^[^"&{}<>\\\n]*$/.test(value)) return `${key}="${value}"`;
    const code = toCode(value);
    return value instanceof Constant && value.name === key ? `{${key}}` : `${key}={${code}}`;
  });
  const line = `${indent}<${[name, ...attributes].join(' ')}`;
  const isLong = line.length > 110;
  const start = isLong
    ? `${indent}<${name}\n${attributes.map((text) => `${indent}  ${text}`).join('\n')}\n${indent}`
    : line;
  if (children.length === 0) return `${start}${isLong ? '' : ' '}/>`;
  return `${start}>\n${children.map((child) => toMarkup(child, `${indent}  `)).join('\n')}\n${indent}</${name}>`;
}
const namesOf = (part: Part): string[] => [part.name, ...part.children.flatMap(namesOf)];
const toText = (text: string) => (/[{}<>&]/.test(text) ? `{${toCode(text)}}` : text);

/** One object per line, as a person would write it. */
function toData(value: unknown): string {
  if (!Array.isArray(value) || value.length === 0) return toCode(value);
  return `[\n${value.map((row) => `    ${toCode(row)},`).join('\n')}\n  ]`;
}

/** A component to paste into a project. */
export function toSvelte(design: Design, spec: ChartSpec, version: 'svelte5' | 'svelte4'): string {
  const theme = themes[spec.theme];
  const entry = version === 'svelte4' ? 'svelcharts/legacy' : 'svelcharts';
  const used = [...new Set([...namesOf(design.chart), 'ResponsiveContainer'])].sort();
  const imports = [
    [entry, used.filter((name) => !isOfMap(name))],
    [`${entry}/map`, used.filter(isOfMap)],
  ] as const;
  const script = [
    ...imports
      .filter(([, names]) => names.length > 0)
      .map(([from, names]) => `  import { ${names.join(', ')} } from '${from}';`),
    '',
    ...design.constants.map(({ name, value }) => `  const ${name} = ${toData(value)};`),
    ...Object.entries(design.functions).map(([name, { code }]) => `  const ${name} = ${code};`),
  ];
  const isRound = design.legend.length > 0;
  const head = [
    spec.title && `  <h3>${toText(spec.title)}</h3>`,
    spec.subtitle && `  <p>${toText(spec.subtitle)}</p>`,
    isRound &&
      `  <ul>\n${design.legend.map(({ name, color, isLine }) => `    <li><i style="background: ${color}${isLine ? '; height: 3px' : ''}"></i>${toText(name)}</li>`).join('\n')}\n  </ul>`,
  ].filter(Boolean);
  const styles = [
    `  figure {\n    margin: 0;\n    color: ${theme.text};\n    background: ${theme.background};\n  }`,
    spec.title && '  h3 {\n    margin: 0;\n    font-size: 1.1rem;\n    line-height: 1.3;\n  }',
    spec.subtitle && `  p {\n    margin: 0.25rem 0 0;\n    color: ${theme.muted};\n    font-size: 0.85rem;\n  }`,
    isRound &&
      `  ul {\n    display: flex;\n    flex-wrap: wrap;\n    gap: 0.25rem 1rem;\n    margin: 0.75rem 0 0;\n    padding: 0;\n    list-style: none;\n    color: ${theme.muted};\n    font-size: 0.75rem;\n  }\n  li {\n    display: flex;\n    align-items: center;\n    gap: 0.4rem;\n  }\n  i {\n    width: 10px;\n    height: 10px;\n    border-radius: 3px;\n  }`,
    '  .chart {\n    margin-top: 1rem;\n    font-size: 12px;\n  }',
  ].filter(Boolean);
  return `<script>
${script.join('\n').trimEnd()}
</script>

<figure>
${[...head, `  <div class="chart">\n    <ResponsiveContainer width="100%" height={${design.height}}>\n${toMarkup(design.chart, '      ')}\n    </ResponsiveContainer>\n  </div>`].join('\n')}
</figure>

<style>
${styles.join('\n')}
</style>
`;
}
