import { describe, expect, it } from 'vitest';
import { addLengths } from '../../src/lib/core/component/textOffset.js';

// What Recharts calculates for the first line of a text.
describe('addLengths', () => {
  it.each([
    [[[1, '0.71em']], '0.71em'],
    [
      [
        [0, '1em'],
        [0.5, '0.71em'],
      ],
      '0.355em',
    ],
    [
      [
        [-1, '20px'],
        [0.5, '10px'],
      ],
      '-15px',
    ],
    [[[-2, '1.2em']], '-2.4em'],
    [[[1, '1in']], '96px'],
    [[[-1, 12]], '-12'],
    [[[1, '.5em']], '0.5em'],
    [
      [
        [1, '1em'],
        [1, '4px'],
      ],
      '',
    ],
    [[[1, 'large']], ''],
  ] as Array<[Array<[number, number | string]>, string]>)('adds %j', (terms, expected) => {
    expect(addLengths(...terms)).toBe(expected);
  });
});
