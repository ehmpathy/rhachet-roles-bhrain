import { asInstinctOfCallShown } from './asInstinctOfCallShown';

const TEST_CASES = [
  {
    description: 'a get over the whole role',
    given: { role: 'skeptic', to: null, verb: 'get' },
    expect: { output: 'instinct.of --role skeptic get' },
  },
  {
    description: 'a set narrowed to one instinct names the narrow',
    given: {
      role: 'skeptic',
      to: 'question-assumptions',
      verb: 'set --as enabled',
    },
    expect: {
      output:
        'instinct.of --role skeptic --to question-assumptions set --as enabled',
    },
  },
  {
    description: 'a run has no verb word',
    given: { role: 'skeptic', to: null, verb: null },
    expect: { output: 'instinct.of --role skeptic' },
  },
];

describe('asInstinctOfCallShown', () => {
  TEST_CASES.map((thisCase) =>
    test(thisCase.description, () => {
      expect(asInstinctOfCallShown(thisCase.given)).toEqual(
        thisCase.expect.output,
      );
    }),
  );
});
