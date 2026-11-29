import { asInstinctDaemonLogTail } from './asInstinctDaemonLogTail';

const TEST_CASES = [
  {
    description: 'an empty log has no tail',
    given: { text: '', lines: 10 },
    expect: [],
  },
  {
    description: 'the last lines, the trailer newline dropped',
    given: { text: 'a\nb\nc\n', lines: 2 },
    expect: ['b', 'c'],
  },
  {
    description: 'a log shorter than the tail is shown whole',
    given: { text: 'a\n\nb\n', lines: 10 },
    expect: ['a', 'b'],
  },
];

describe('asInstinctDaemonLogTail', () => {
  TEST_CASES.map((thisCase) =>
    test(thisCase.description, () => {
      expect(asInstinctDaemonLogTail(thisCase.given)).toEqual(thisCase.expect);
    }),
  );
});
