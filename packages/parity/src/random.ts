/** Mulberry32: a small seeded generator, so that a failing case can be repeated from its number. */
export function createRandom(seed: number) {
  let state = seed;
  const next = () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const integer = (min: number, max: number) => min + Math.floor(next() * (max - min + 1));
  const pick = <T>(options: readonly T[]): T => options[integer(0, options.length - 1)]!;
  return { next, integer, pick, chance: (probability: number) => next() < probability };
}

export type Random = ReturnType<typeof createRandom>;
