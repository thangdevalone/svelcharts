import { z } from 'zod';

export const chartTypes = [
  'auto',
  'bar',
  'horizontal-bar',
  'stacked-bar',
  'line',
  'area',
  'stacked-area',
  'combo',
  'pie',
  'donut',
  'radar',
  'scatter',
  'heatmap',
  'calendar',
  'candlestick',
  'box',
  'treemap',
  'funnel',
  'map',
] as const;
export type ChartType = (typeof chartTypes)[number];

const key = z.string().min(1).max(200);
// A colour ends up in attributes, so nothing else may get through.
const colour = z
  .string()
  .regex(/^(#[0-9a-f]{3,8}|[a-z]{3,30})$/i, 'A colour is written like #ff5a1f, or by its CSS name.');

/** What a chart is made from. The descriptions are what a model reads. */
export const chartShape = {
  type: z
    .enum(chartTypes)
    .default('auto')
    .describe(
      'auto picks a fitting one. horizontal-bar: a ranking or long names. line or area: change over time. donut: up to 6 shares of a whole. combo: bars with a line. scatter: two numbers per point. heatmap: x, y and one value. calendar: one value per day. candlestick: open, high, low, close. box: a list of numbers per row. map: one value per country.',
    ),
  data: z
    .array(z.record(z.string(), z.unknown()))
    .min(1)
    .max(2000)
    .describe('One flat object per row, for example [{"month":"Jan","orders":142}].'),
  x: key
    .optional()
    .describe(
      'Field with the category, date or, for a map, the country (ISO code or English name). Found by itself if left out.',
    ),
  series: z
    .array(
      z.object({
        key: key.describe('Field with the values.'),
        name: z.string().max(200).optional().describe('Name for people.'),
        color: colour.optional(),
        as: z.enum(['bar', 'line']).optional().describe('Only for combo.'),
      }),
    )
    .max(8)
    .optional()
    .describe('The fields to draw. By default all fields with numbers.'),
  y: key.optional().describe('Only for a heatmap: field with the row.'),
  size: key.optional().describe('Only for scatter: field that gives the size of a point.'),
  title: z.string().max(200).optional().describe('Best is what the chart shows, such as "Orders doubled in June".'),
  subtitle: z.string().max(300).optional().describe('What is measured, and when.'),
  highlight: z
    .union([z.string(), z.number()])
    .optional()
    .describe('Category to emphasise in bars, or "max". The others turn grey.'),
  sort: z.boolean().optional().describe('Largest first. On by default for horizontal bars, pies and funnels.'),
  format: z
    .object({
      prefix: z.string().max(12).optional().describe('For example "€".'),
      suffix: z.string().max(12).optional().describe('For example " ms" or "%".'),
      decimals: z.number().int().min(0).max(6).optional(),
      compact: z.boolean().optional().describe('1200000 becomes 1.2M.'),
    })
    .optional()
    .describe('How to write the values.'),
  language: z
    .string()
    .regex(/^[a-z]{2,3}(-[A-Za-z0-9]{2,8})*$/)
    .default('en')
    .describe('Language of numbers, dates and country names, such as "vi" or "de".'),
  palette: z.enum(['orange', 'blue', 'green', 'violet', 'neutral']).default('orange'),
  colors: z.array(colour).min(1).max(8).optional().describe('Colours of your brand, used instead of the palette.'),
  theme: z.enum(['light', 'dark']).default('light'),
  width: z.number().int().min(200).max(2000).default(720),
  height: z.number().int().min(120).max(1600).optional().describe('Fits the content by default.'),
};
export const chartSpec = z.object(chartShape);
export type ChartSpec = z.infer<typeof chartSpec>;
export type Row = Record<string, unknown>;
