import * as engine from 'svelcharts/legacy/engine';
import { resolveColours } from './colors.js';
import { themes } from './design.js';
import type { ChartSpec } from './spec.js';
import { Constant, Func, type Design, type Part } from './tree.js';

/** The library, compiled for servers. It draws without a browser and without a compiler. */
const {
  Part: Drawing,
  renderPart,
  ...components
} = engine as unknown as {
  Part: new (component: unknown, props: Record<string, unknown>) => { add(part: unknown): void };
  renderPart(part: unknown): string;
} & Record<string, unknown>;

/** Constants and functions become what they stand for. */
function resolve(value: unknown): unknown {
  if (value instanceof Func) return value.call;
  if (value instanceof Constant) return value.value;
  if (Array.isArray(value)) return value.map(resolve);
  return value;
}
function toDrawing({ name, props, picture, children }: Part, size: object = {}) {
  const drawing = new Drawing(components[name], {
    ...Object.fromEntries(Object.entries({ ...props, ...picture }).map(([key, value]) => [key, resolve(value)])),
    ...size,
    // Buttons do nothing in a picture.
    ...(name === 'MapChart' ? { zoomable: false } : {}),
  });
  // A tooltip has nothing to show in a picture.
  for (const child of children) if (child.name !== 'Tooltip') drawing.add(toDrawing(child));
  return drawing;
}

const escape = (text: string) =>
  text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
/** Average width of a letter as a share of the size of the font. */
const LETTER = 0.56;

function wrap(text: string, size: number, width: number, maxLines: number): string[] {
  const fits = Math.max(Math.floor(width / (size * LETTER)), 8);
  const lines: string[] = [];
  for (const word of text.split(/\s+/)) {
    const last = lines.at(-1);
    if (last !== undefined && `${last} ${word}`.length <= fits) lines[lines.length - 1] = `${last} ${word}`;
    else lines.push(word);
  }
  if (lines.length > maxLines) return [...lines.slice(0, maxLines - 1), `${lines[maxLines - 1]!.slice(0, fits - 1)}…`];
  return lines;
}

const FONT = "Geist, Inter, ui-sans-serif, system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif";
const PADDING = 20;

/** A complete picture: title, legend and chart, without anything that only a browser knows. */
export function toSvg(design: Design, spec: ChartSpec): string {
  const theme = themes[spec.theme];
  const width = spec.width - 2 * PADDING;
  const parts: string[] = [];
  let y = PADDING;
  const write = (lines: string[], size: number, weight: number, fill: string) => {
    for (const line of lines) {
      y += size;
      parts.push(
        `<text x="${PADDING}" y="${y}" font-size="${size}" font-weight="${weight}" fill="${fill}">${escape(line)}</text>`,
      );
      y += size * 0.35;
    }
  };
  if (spec.title) write(wrap(spec.title, 18, width, 2), 18, 650, theme.text);
  if (spec.subtitle) {
    y += 2;
    write(wrap(spec.subtitle, 13, width, 2), 13, 400, theme.muted);
  }
  if (design.legend.length > 0) {
    y += y > PADDING ? 10 : 0;
    let x = PADDING;
    for (const { name, color, isLine } of design.legend) {
      const space = 18 + name.length * 12 * LETTER + 14;
      if (x > PADDING && x + space - 14 > PADDING + width) {
        x = PADDING;
        y += 20;
      }
      parts.push(
        isLine
          ? `<rect x="${x}" y="${y + 5}" width="12" height="3" rx="1.5" fill="${color}"/>`
          : `<rect x="${x}" y="${y + 1}" width="10" height="10" rx="3" fill="${color}"/>`,
        `<text x="${x + 17}" y="${y + 10.5}" font-size="12" fill="${theme.muted}">${escape(name)}</text>`,
      );
      x += space;
    }
    y += 12;
  }
  if (y > PADDING) y += 16;

  const html = renderPart(toDrawing(design.chart, { width, height: design.height, accessibilityLayer: false })).replace(
    /<!--[\s\S]*?-->/g,
    '',
  );
  const start = html.indexOf('<svg');
  const inner = html.slice(start, html.indexOf('</svg>', start));
  const chart = inner
    .slice(inner.indexOf('>') + 1)
    .replace(/<title>[\s\S]*?<\/title>/, '')
    // Hooks for the library and its users, which only make a picture longer.
    .replace(/ (?:class|data-[\w-]+|tabindex|role)="[^"]*"/g, '')
    .replace(/ style="(?:transition|transform-box)[^"]*"/g, '')
    .replace(/<(g|defs)><\/\1>/g, '')
    // Shorter places, but never shorter texts: 4.285 is a number of thousands in many languages.
    .replace(/="[^"]*"/g, (attribute) => attribute.replace(/(\.\d\d)\d+/g, '$1'));
  const height = Math.round(y + design.height + PADDING);
  // Several pictures can be in one page, and each has clips and gradients with an id.
  const id = `c${hash(JSON.stringify(spec))}`;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${spec.width}" height="${height}" viewBox="0 0 ${spec.width} ${height}" role="img" font-family="${FONT}" font-size="12">${
    spec.title ? `<title>${escape(spec.title)}</title>` : ''
  }<rect width="${spec.width}" height="${height}" fill="${theme.background}"/>${parts.join('')}<g transform="translate(${PADDING} ${Math.round(y)})">${chart}</g></svg>`;
  return resolveColours(svg, theme.text, theme.background).replace(/\bs\d+-(?=[\w-]+)/g, `${id}-`);
}

function hash(text: string): string {
  let value = 5381;
  for (let i = 0; i < text.length; i++) value = ((value * 33) ^ text.charCodeAt(i)) >>> 0;
  return value.toString(36);
}
