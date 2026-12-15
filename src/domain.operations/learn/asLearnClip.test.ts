import { asLearnClip } from './asLearnClip';

const TEST_CASES = [
  {
    description: 'a text under the cap is kept whole',
    given: { text: 'short', n: 10 },
    expect: { output: 'short' },
  },
  {
    description: 'a text of exactly n chars is kept whole',
    given: { text: 'abcde', n: 5 },
    expect: { output: 'abcde' },
  },
  {
    description: 'a text one char over is cut to n chars with an ellipsis last',
    given: { text: 'abcdef', n: 5 },
    expect: { output: 'abcd…' },
  },
  {
    description: 'a long text is cut to n chars in all',
    given: { text: 'the quick brown fox', n: 8 },
    expect: { output: 'the qui…' },
  },
  {
    description: 'an empty text stays empty',
    given: { text: '', n: 3 },
    expect: { output: '' },
  },
];

describe('asLearnClip', () => {
  TEST_CASES.map((thisCase) =>
    test(thisCase.description, () => {
      const output = asLearnClip(thisCase.given);
      expect(output).toEqual(thisCase.expect.output);
      expect(output.length).toBeLessThanOrEqual(thisCase.given.n);
    }),
  );
});
