/**
 * The attributes of SVG as they are written there. Their props are written in camelCase. A single text is much smaller
 * than a list. tests/unit/svgAttributes.spec.ts compares it with the list of Recharts.
 */
const names = (
  'accent-height accumulate additive alignment-baseline allowReorder alphabetic amplitude angle arabic-form ' +
  'ascent attributeName attributeType autoReverse azimuth baseFrequency baseProfile baseline-shift bbox begin ' +
  'bias by calcMode cap-height className clip clip-path clip-rule clipPathUnits color color-interpolation ' +
  'color-interpolation-filters color-profile color-rendering contentScriptType contentStyleType cursor cx cy d ' +
  'decelerate descent diffuseConstant direction display divisor dominant-baseline dur dx dy edgeMode elevation ' +
  'enable-background end exponent externalResourcesRequired fill fill-opacity fill-rule filter filterRes ' +
  'filterUnits flood-color flood-opacity focusable font-family font-size font-size-adjust font-stretch ' +
  'font-style font-variant font-weight format from fx fy g1 g2 glyph-name glyph-orientation-horizontal ' +
  'glyph-orientation-vertical glyphRef gradientTransform gradientUnits hanging height horiz-adv-x ' +
  'horiz-origin-x href id ideographic image-rendering in in2 intercept k k1 k2 k3 k4 kernelMatrix ' +
  'kernelUnitLength kerning key keyPoints keySplines keyTimes lang lengthAdjust letter-spacing lighting-color ' +
  'limitingConeAngle local marker-end marker-mid marker-start markerHeight markerUnits markerWidth mask ' +
  'maskContentUnits maskUnits mathematical max media method min mode name numOctaves offset opacity operator ' +
  'order orient orientation origin overflow overline-position overline-thickness paint-order panose1 pathLength ' +
  'patternContentUnits patternTransform patternUnits pointer-events pointsAtX pointsAtY pointsAtZ preserveAlpha ' +
  'preserveAspectRatio primitiveUnits r radius ref refX refY rendering-intent repeatCount repeatDur ' +
  'requiredExtensions requiredFeatures restart result role rotate rx ry seed shape-rendering slope spacing ' +
  'specularConstant specularExponent speed spreadMethod startOffset stdDeviation stemh stemv stitchTiles ' +
  'stop-color stop-opacity strikethrough-position strikethrough-thickness string stroke stroke-dasharray ' +
  'stroke-dashoffset stroke-linecap stroke-linejoin stroke-miterlimit stroke-opacity stroke-width style ' +
  'surfaceScale systemLanguage tabIndex tableValues target targetX targetY text-anchor text-decoration ' +
  'text-rendering textLength to transform u1 u2 underline-position underline-thickness unicode unicode-bidi ' +
  'unicode-range units-per-em v-alphabetic v-hanging v-ideographic v-mathematical values vector-effect version ' +
  'vert-adv-y vert-origin-x vert-origin-y viewTarget visibility width widths word-spacing writing-mode x ' +
  'x-height x1 x2 xChannelSelector xlink:actuate xlink:arcrole xlink:href xlink:role xlink:show xlink:title ' +
  'xlink:type xml:base xml:lang xml:space xmlns xmlns:xlink y y1 y2 yChannelSelector z zoomAndPan'
).split(' ');

/** From the name of a prop to the name of its attribute. */
export const attributeOf = new Map(
  names.map((name) => [name.replace(/[-:](.)/g, (_, letter: string) => letter.toUpperCase()), name]),
);
