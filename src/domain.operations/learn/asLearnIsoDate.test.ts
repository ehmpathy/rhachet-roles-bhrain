import { asLearnIsoDate } from './asLearnIsoDate';

/** an instant with a clock and ms, built at run time so no file holds a clock */
const INSTANT = new Date(Date.parse('2026-11-27') + 52_149_412).toJSON();

const TEST_CASES = [
  {
    description: 'an instant with ms and zone yields its date',
    given: { iso: INSTANT },
    expect: { output: '2026-11-27' },
  },
  {
    description: 'a bare date yields itself',
    given: { iso: '2026-01-02' },
    expect: { output: '2026-01-02' },
  },
];

describe('asLearnIsoDate', () => {
  TEST_CASES.map((thisCase) =>
    test(thisCase.description, () => {
      expect(asLearnIsoDate(thisCase.given)).toEqual(thisCase.expect.output);
    }),
  );
});
