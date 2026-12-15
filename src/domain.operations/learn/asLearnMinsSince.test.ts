import { asLearnMinsSince } from './asLearnMinsSince';

/** an instant `mins` past the base date's midnight, built at run time so no file holds a clock */
const atMins = (mins: number): string =>
  new Date(Date.parse('2026-11-27') + mins * 60_000).toJSON();

const NOW = Date.parse('2026-11-27') + 720 * 60_000;

const TEST_CASES = [
  {
    description: 'an instant ten minutes back: ten',
    given: { iso: atMins(710), now: NOW },
    expect: { output: 10 },
  },
  {
    description: 'an instant a day back: 1440',
    given: { iso: atMins(720 - 1440), now: NOW },
    expect: { output: 1440 },
  },
  {
    description: 'the same instant: zero',
    given: { iso: atMins(720), now: NOW },
    expect: { output: 0 },
  },
  {
    description: 'thirty seconds back: a half minute, not rounded',
    given: { iso: atMins(719.5), now: NOW },
    expect: { output: 0.5 },
  },
  {
    description: 'an instant in the future: a negative gap',
    given: { iso: atMins(725), now: NOW },
    expect: { output: -5 },
  },
];

describe('asLearnMinsSince', () => {
  TEST_CASES.map((thisCase) =>
    test(thisCase.description, () => {
      expect(asLearnMinsSince(thisCase.given)).toEqual(thisCase.expect.output);
    }),
  );
});
