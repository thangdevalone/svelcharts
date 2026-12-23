/** Significant digits that a result keeps. Further ones are cut off, as in decimal.js-light, which Recharts uses. */
const PRECISION = 20;

const abs = (n: bigint) => (n < 0n ? -n : n);
const digitsOf = (n: bigint) => abs(n).toString().length;

type Input = Decimal | number | string;

/**
 * Numbers without the rounding errors of binary fractions: `0.1 + 0.2` is `0.3`. Has only what round ticks need, which
 * is a tenth of the size of a library for the purpose.
 */
export default class Decimal {
  /** The value is `#n` times ten to the power of `#e`. */
  readonly #n: bigint;
  readonly #e: number;

  constructor(value: Input, exponent?: { n: bigint; e: number }) {
    if (exponent) {
      let { n, e } = exponent;
      const surplus = digitsOf(n) - PRECISION;
      if (surplus > 0) {
        n /= 10n ** BigInt(surplus);
        e += surplus;
      }
      this.#n = n;
      this.#e = e;
    } else if (value instanceof Decimal) {
      this.#n = value.#n;
      this.#e = value.#e;
    } else {
      if (!Number.isFinite(Number(value))) throw new Error(`Not a decimal number: ${value}`);
      const [digits, power = '0'] = String(value).split('e') as [string, string?];
      const [whole, fraction = ''] = digits.split('.') as [string, string?];
      this.#n = BigInt(whole + fraction);
      this.#e = Number(power) - fraction.length;
    }
  }

  static #of(n: bigint, e: number) {
    return new Decimal(0, { n, e });
  }
  /** Both numbers as multiples of the same power of ten. */
  #align(value: Input): [a: bigint, b: bigint, e: number] {
    const other = new Decimal(value);
    const e = Math.min(this.#e, other.#e);
    return [this.#n * 10n ** BigInt(this.#e - e), other.#n * 10n ** BigInt(other.#e - e), e];
  }

  add(value: Input) {
    const [a, b, e] = this.#align(value);
    return Decimal.#of(a + b, e);
  }
  sub(value: Input) {
    const [a, b, e] = this.#align(value);
    return Decimal.#of(a - b, e);
  }
  mul(value: Input) {
    const other = new Decimal(value);
    return Decimal.#of(this.#n * other.#n, this.#e + other.#e);
  }
  div(value: Input) {
    const other = new Decimal(value);
    if (other.#n === 0n) throw new Error('Division by zero');
    const shift = Math.max(0, PRECISION + 2 + digitsOf(other.#n) - digitsOf(this.#n));
    return Decimal.#of((this.#n * 10n ** BigInt(shift)) / other.#n, this.#e - other.#e - shift);
  }
  /** The rest of a division. It has the sign of this number. */
  mod(value: Input) {
    const [a, b, e] = this.#align(value);
    return Decimal.#of(a % b, e);
  }
  /** For whole exponents. */
  pow(exponent: number): Decimal {
    if (exponent < 0) return new Decimal(1).div(this.pow(-exponent));
    return Decimal.#of(this.#n ** BigInt(exponent), this.#e * exponent);
  }
  abs() {
    return Decimal.#of(abs(this.#n), this.#e);
  }
  /** The logarithm to the base of ten, rounded to a number. */
  log10(): number {
    const digits = digitsOf(this.#n);
    return digits - 1 + this.#e + Math.log10(Number(`${this.#n}e${1 - digits}`));
  }

  lt(value: Input) {
    const [a, b] = this.#align(value);
    return a < b;
  }
  lte(value: Input) {
    const [a, b] = this.#align(value);
    return a <= b;
  }
  gt(value: Input) {
    return !this.lte(value);
  }
  isint() {
    return this.#e >= 0 || this.#n % 10n ** BigInt(-this.#e) === 0n;
  }
  toNumber() {
    return Number(`${this.#n}e${this.#e}`);
  }
}
