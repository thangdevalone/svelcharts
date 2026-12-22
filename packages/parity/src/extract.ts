import { parsePath } from './path.js';

/** One painted element: what it is, where it is, how it is painted. */
export interface Primitive {
  tag: string;
  text: string;
  /** Path commands, without their numbers. */
  shape: string;
  numbers: Record<string, number[]>;
  paint: Record<string, string>;
}

const geometry: Record<string, string[]> = {
  circle: ['cx', 'cy', 'r'],
  ellipse: ['cx', 'cy', 'rx', 'ry'],
  image: ['x', 'y', 'width', 'height'],
  line: ['x1', 'y1', 'x2', 'y2'],
  path: [],
  polygon: [],
  polyline: [],
  rect: ['x', 'y', 'width', 'height', 'rx', 'ry'],
  text: [],
};

const paintProperties = [
  'fill',
  'fill-opacity',
  'opacity',
  'stroke',
  'stroke-dasharray',
  'stroke-linecap',
  'stroke-linejoin',
  'stroke-opacity',
  'stroke-width',
  'visibility',
];
const textProperties = ['font-family', 'font-size', 'font-weight', 'text-anchor'];

const notPainted = 'defs, clipPath, mask, marker, pattern, symbol, title, desc, metadata';

/**
 * Lists what an svg paints, in paint order. The element tree itself is not compared: svelcharts layers its elements
 * differently on purpose, and only the picture has to be the same.
 */
export function extract(svg: SVGSVGElement): Primitive[] {
  const toRoot = svg.getScreenCTM()!.inverse();
  const primitives: Primitive[] = [];

  for (const element of svg.querySelectorAll<SVGGraphicsElement>(Object.keys(geometry).join())) {
    const style = getComputedStyle(element);
    if (element.closest(notPainted) || style.display === 'none') continue;
    const tag = element.localName;
    const { a, b, c, d, e, f } = toRoot.multiply(element.getScreenCTM()!);
    const numbers: Record<string, number[]> = { transform: [a, b, c, d, e, f] };
    let shape = '';

    for (const name of geometry[tag]!) numbers[name] = [Number(element.getAttribute(name) ?? 0)];
    if (tag === 'path') {
      const commands = parsePath(element.getAttribute('d') ?? '');
      shape = commands.map(({ code }) => code).join('');
      numbers.d = commands.flatMap(({ args }) => args);
    } else if (element instanceof SVGPolylineElement || element instanceof SVGPolygonElement) {
      numbers.points = Array.from(element.points).flatMap(({ x, y }) => [x, y]);
    } else if (element instanceof SVGTextElement && element.getNumberOfChars() > 0) {
      const { x, y } = element.getStartPositionOfChar(0);
      numbers.start = [x, y];
    }

    const paint: Record<string, string> = {};
    for (const property of tag === 'text' ? [...paintProperties, ...textProperties] : paintProperties) {
      // Generated ids differ between the libraries; that both refer to something is what matters.
      paint[property] = style.getPropertyValue(property).replace(/url\([^)]*\)/, 'url(#)');
    }
    if (paint.stroke === 'none') {
      // Without a stroke its width and dashes cannot be seen.
      for (const property of paintProperties) if (property.startsWith('stroke-')) paint[property] = '';
    }
    primitives.push({ tag, shape, text: tag === 'text' ? (element.textContent ?? '') : '', numbers, paint });
  }
  return primitives;
}
