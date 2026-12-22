import type { CartesianAxisSettings } from '../core/state/cartesianAxisSlice.js';
import type { CartesianAxisProps } from './axisTypes.js';

/** The part of the settings that both axes have in common, with the defaults of Recharts. */
export function toAxisSettings(props: CartesianAxisProps, defaults: CartesianAxisSettings): CartesianAxisSettings {
  return {
    ...defaults,
    allowDataOverflow: props.allowDataOverflow ?? defaults.allowDataOverflow,
    allowDecimals: props.allowDecimals ?? defaults.allowDecimals,
    allowDuplicatedCategory: props.allowDuplicatedCategory ?? defaults.allowDuplicatedCategory,
    angle: props.angle ?? defaults.angle,
    dataKey: props.dataKey,
    // Left out on purpose when it is not given: explicit ticks then decide.
    domain: props.domain,
    hide: props.hide ?? false,
    includeHidden: props.includeHidden ?? defaults.includeHidden,
    interval: props.interval ?? defaults.interval,
    minTickGap: props.minTickGap ?? defaults.minTickGap,
    mirror: props.mirror ?? defaults.mirror,
    name: props.name,
    niceTicks: props.niceTicks ?? defaults.niceTicks,
    reversed: props.reversed ?? defaults.reversed,
    // Dates come in as numbers and are read back as numbers, so to the core a date scale is like any other.
    scale: (props.scale ?? defaults.scale) as typeof defaults.scale,
    tick: props.tick ?? defaults.tick,
    tickCount: props.tickCount ?? defaults.tickCount,
    tickFormatter: props.tickFormatter,
    ticks: props.ticks,
    unit: props.unit,
  };
}
