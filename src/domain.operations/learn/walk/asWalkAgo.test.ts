import { asWalkAgo } from './asWalkAgo';

const TEST_CASES = [
  {
    description: 'under two hours renders minutes',
    given: { mins: 42 },
    expect: { output: '42m' },
  },
  {
    description: 'minutes round to the nearest',
    given: { mins: 30.6 },
    expect: { output: '31m' },
  },
  {
    description: 'just under two hours stays minutes',
    given: { mins: 119 },
    expect: { output: '119m' },
  },
  {
    description: 'two hours renders hours',
    given: { mins: 120 },
    expect: { output: '2h' },
  },
  {
    description: 'hours round to the nearest',
    given: { mins: 200 },
    expect: { output: '3h' },
  },
];

describe('asWalkAgo', () => {
  TEST_CASES.map((thisCase) =>
    test(thisCase.description, () => {
      expect(asWalkAgo(thisCase.given)).toEqual(thisCase.expect.output);
    }),
  );
});
