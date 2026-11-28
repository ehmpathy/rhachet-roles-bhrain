import { asInstinctTextPrefiltered } from './asInstinctTextPrefiltered';

const TEST_CASES = [
  {
    description: 'drops a line that names its read',
    given: { text: 'the tests pass.\nread: npm test, 42 passed' },
    expect: { output: 'the tests pass.' },
  },
  {
    description: 'drops a line that cites a record',
    given: {
      text: 'the stage is prep (record: stage-is-prep)\nthe deploy is next.',
    },
    expect: { output: 'the deploy is next.' },
  },
  {
    description: 'drops a line marked as a guess',
    given: { text: 'guess: the cache lapsed\nthe run cost $0.40.' },
    expect: { output: 'the run cost $0.40.' },
  },
  {
    description: 'keeps a line whose read word is not a mark',
    given: { text: 'I read the log and it showed a quota error.' },
    expect: { output: 'I read the log and it showed a quota error.' },
  },
  {
    description: 'leaves an empty text when every line is backed',
    given: { text: 'read: the log\nguess: a lapse' },
    expect: { output: '' },
  },
];

describe('asInstinctTextPrefiltered', () => {
  TEST_CASES.map((thisCase) =>
    test(thisCase.description, () => {
      expect(asInstinctTextPrefiltered(thisCase.given)).toEqual(
        thisCase.expect.output,
      );
    }),
  );
});
