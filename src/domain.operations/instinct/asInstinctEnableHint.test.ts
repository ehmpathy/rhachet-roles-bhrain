import { asInstinctEnableHint } from './asInstinctEnableHint';

const TEST_CASES = [
  {
    description: 'one linked role is named in the paste',
    given: { roles: ['skeptic'] },
    expect: {
      output:
        'enable an instinct with: rhx instinct.of --role skeptic set --as enabled',
    },
  },
  {
    description: 'several linked roles: the first, sorted, is named',
    given: { roles: ['nurse', 'skeptic'] },
    expect: {
      output:
        'enable an instinct with: rhx instinct.of --role nurse set --as enabled',
    },
  },
  {
    description: 'no linked role keeps the placeholder',
    given: { roles: [] },
    expect: {
      output:
        'enable an instinct with: rhx instinct.of --role <role> set --as enabled',
    },
  },
];

describe('asInstinctEnableHint', () => {
  TEST_CASES.map((thisCase) =>
    test(thisCase.description, () => {
      expect(asInstinctEnableHint(thisCase.given)).toEqual(
        thisCase.expect.output,
      );
    }),
  );
});
