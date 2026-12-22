import type { CSSProperties } from '../platform.js';
import { getStringSize } from './DOMUtils.js';
import type { Size } from './types.js';

export interface TextMeasurer {
  size(text: string): Size;
  /** Height of one line. It depends on the font only, not on the text. */
  lineHeight(): number;
  /** A width the text is certain to reach. Costs next to nothing. */
  roughMinWidth(text: string): number;
  /** The same, within about a pixel of the real width, for a little more. */
  closeMinWidth(text: string): number;
}

/** Width of characters as a share of the font size, roughly that of Arial and Helvetica. */
const widthClasses: ReadonlyArray<readonly [RegExp, number]> = [
  [/[ijl|!.,:;'`]/, 0.26],
  [/[ frt()[\]{}/\\I"*-]/, 0.32],
  [/[0-9a-eghknopqsuvxyzLFTZ$#?_+=<>~^°–]/, 0.55],
  [/[mwMW%@&]/, 0.87],
  [/[A-Z]/, 0.69],
  // Han, kana, hangul, full-width forms and emoji take a full square.
  [/[\u1100-\u11ff\u2e80-\ua4cf\uac00-\ud7af\uf900-\ufaff\ufe30-\ufe4f\uff00-\uff60\u{1f000}-\u{1faff}]/u, 1],
  // Combining marks take no room of their own.
  // eslint-disable-next-line no-misleading-character-class
  [/[\u0300-\u036f\u200b-\u200d\ufe00-\ufe0f]/, 0],
];

/**
 * Guesses sizes without a DOM. The server uses it, and so does the first render in the browser: both have to pick the
 * same tick labels, or hydration would find different markup.
 */
export function createTextEstimator(fontSize = 16): TextMeasurer {
  const width = (text: string) => {
    let total = 0;
    for (const character of text) {
      total += widthClasses.find(([pattern]) => pattern.test(character))?.[1] ?? 0.55;
    }
    return total * fontSize;
  };
  const lineHeight = () => fontSize * 1.15;
  return {
    size: (text) => ({ width: width(text), height: lineHeight() }),
    lineHeight,
    roughMinWidth: () => 0,
    closeMinWidth: () => 0,
  };
}

const measurers = new Map<string, TextMeasurer>();

/** Fonts that finish loading change every measurement. */
export function clearTextMeasurers(): void {
  measurers.clear();
}

/** Measures text in the DOM with the given font. The bounds come from a canvas, which needs no layout. */
export function getTextMeasurer(style: CSSProperties): TextMeasurer {
  const key = JSON.stringify(style);
  let measurer = measurers.get(key);
  if (!measurer) {
    // A page uses few fonts. The limit only guards against a font size that is animated.
    if (measurers.size > 50) measurers.clear();
    measurer = createTextMeasurer(style);
    measurers.set(key, measurer);
  }
  return measurer;
}

const calibrationText = 'AVAWA0123456789fiffimnop';

/** Latin text, Vietnamese included. For emoji and other scripts canvas and DOM were seen to differ by several pixels. */
const isPredictable = (text: string) => /^[\x20-\x7e\u00a0-\u024f\u1e00-\u1eff]*$/.test(text);

/** Canvas and DOM agree to about 0.01 pixels within words, but kern differently around spaces. */
const slack = (text: string) => {
  let pixels = 1;
  for (let i = 0; i < text.length; i++) if (text.charCodeAt(i) === 32) pixels += 1;
  return pixels;
};

function createTextMeasurer(style: CSSProperties): TextMeasurer {
  const size = (text: string) => getStringSize(text, style);
  let height: number | undefined;
  const lineHeight = () => (height ??= size('0').height);

  const context = createCanvasContext(style);
  // Without a canvas that agrees with the DOM there are no bounds, and every candidate gets measured.
  if (!context || Math.abs(context.measureText(calibrationText).width - size(calibrationText).width) > 0.5) {
    return { size, lineHeight, roughMinWidth: () => 0, closeMinWidth: () => 0 };
  }

  const characterWidths = new Map<string, number>();
  const characterWidth = (character: string) => {
    let width = characterWidths.get(character);
    if (width === undefined) {
      width = context.measureText(character).width;
      characterWidths.set(character, width);
    }
    return width;
  };

  return {
    size,
    lineHeight,
    roughMinWidth: (text) => {
      if (!isPredictable(text)) return 0;
      let total = 0;
      for (const character of text) total += characterWidth(character);
      // Kerning and ligatures make text narrower than its characters, by far less than this.
      return Math.max(0, total * 0.7 - slack(text));
    },
    closeMinWidth: (text) => (isPredictable(text) ? Math.max(0, context.measureText(text).width - slack(text)) : 0),
  };
}

function createCanvasContext(style: CSSProperties): CanvasRenderingContext2D | null {
  if (style.textTransform && style.textTransform !== 'none') return null;
  const context = document.createElement('canvas').getContext('2d');
  if (!context) return null;
  context.font = [style.fontStyle, style.fontWeight, style.fontSize ?? '16px', style.fontFamily ?? 'serif']
    .filter(Boolean)
    .join(' ');
  if (style.letterSpacing && style.letterSpacing !== 'normal') {
    if (!('letterSpacing' in context)) return null;
    context.letterSpacing = style.letterSpacing;
  }
  return context;
}
