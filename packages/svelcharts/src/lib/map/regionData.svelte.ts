import { createColorScale, getValueRange, type ColorScaleOptions } from '../color/colorScale.js';
import { getValueByDataKey } from '../core/util/ChartUtils.js';
import type { DataKey } from '../core/util/types.js';
import { getChart } from '../state/ChartState.svelte.js';
import { getIndexedLooks } from '../theme/looks.js';
import type { Region } from './geography.js';
import type { MapState } from './mapContext.svelte.js';

/** How the data of regions becomes colours. MapRegions and MapDots have it in common. */
export interface RegionDataProps extends ColorScaleOptions {
  /** One object for each region that has a value. */
  data?: ReadonlyArray<unknown>;
  /** Where a data entry names its region: ISO code with three or two letters, or English name. */
  idKey?: DataKey<any>; // eslint-disable-line @typescript-eslint/no-explicit-any
  /** Which value gives the colour. */
  dataKey?: DataKey<any>; // eslint-disable-line @typescript-eslint/no-explicit-any
  /** Colour of regions without data. */
  emptyFill?: string;
  /** Formats the value in the tooltip. */
  formatter?: (value: number, region: Region) => string;
  /** Language of the names of countries, for example `'vi'`. */
  locale?: string;
}

export interface RegionValue {
  value: number | undefined;
  fill: string;
  payload: unknown;
}

const toNumber = (value: unknown) =>
  value == null || value === '' || Number.isNaN(Number(value)) ? undefined : Number(value);

export class RegionData {
  readonly #map: MapState;
  readonly #props: () => RegionDataProps;
  readonly #chart = getChart('MapChart');

  constructor(map: MapState, props: () => RegionDataProps) {
    this.#map = map;
    this.#props = props;
  }

  readonly values = $derived.by((): Map<Region, RegionValue> => {
    const { data = [], idKey = 'id', dataKey = 'value', colors, domain, steps } = this.#props();
    const known = new Map<Region, { value: number | undefined; payload: unknown }>();
    for (const payload of data) {
      const region = this.#map.find(getValueByDataKey(payload, idKey));
      if (region) known.set(region, { value: toNumber(getValueByDataKey(payload, dataKey)), payload });
    }
    const scale = createColorScale({
      colors: colors ?? (getIndexedLooks(this.#chart.theme, {})?.(0).look.fill as string | undefined),
      steps,
      domain: domain ?? getValueRange([...known.values()].map(({ value }) => value)),
    });
    return new Map(
      [...known].map(([region, { value, payload }]) => {
        const own = (payload as { fill?: unknown }).fill;
        // Without a value, a region of the data is marked with the full colour.
        const fill = typeof own === 'string' ? own : scale(value ?? scale.domain.at(-1)!);
        return [region, { value, fill, payload }];
      }),
    );
  });

  readonly #translate = $derived.by(() => {
    const { locale } = this.#props();
    const names = locale ? new Intl.DisplayNames([locale], { type: 'region', fallback: 'none' }) : undefined;
    return ({ name, aliases }: Region) => (/^[A-Z]{2}$/.test(aliases[0] ?? '') && names?.of(aliases[0]!)) || name;
  });
  nameOf(region: Region): string {
    return this.#translate(region);
  }
  rowsOf(region: Region) {
    const { value, fill } = this.values.get(region)!;
    const { formatter } = this.#props();
    const name = this.nameOf(region);
    if (value === undefined) return [{ name: '', value: name, color: fill }];
    return [{ name, value: formatter ? formatter(value, region) : value, color: fill }];
  }
}
