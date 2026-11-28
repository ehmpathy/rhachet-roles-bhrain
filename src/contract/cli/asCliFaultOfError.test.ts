import { ConstraintError, MalfunctionError } from 'helpful-errors';

import { asCliFaultOfError } from './asCliFaultOfError';

const TEST_CASES: {
  description: string;
  given: { error: unknown };
  expect: { output: ReturnType<typeof asCliFaultOfError> };
}[] = [
  {
    description: 'a constraint reads ✋ with its address and hint, at exit 2',
    given: {
      error: new ConstraintError('no rules matched', {
        rules: ['briefs/none/*.md'],
        hint: 'pass --optional rules to skip',
      }),
    },
    expect: {
      output: {
        stderr:
          '✋ ConstraintError: no rules matched\n\nrules: ["briefs/none/*.md"]\n\nhint: pass --optional rules to skip\n',
        exitCode: 2,
      },
    },
  },
  {
    description: 'a malfunction reads 💥 with its hint and no bag, at exit 1',
    given: {
      error: new MalfunctionError('the instinct ask timed out', {
        ms: 30000,
        hint: 'retry; a stall past 30s is the brain, not the turn',
      }),
    },
    expect: {
      output: {
        stderr:
          '💥 MalfunctionError: the instinct ask timed out\n\nhint: retry; a stall past 30s is the brain, not the turn\n',
        exitCode: 1,
      },
    },
  },
  {
    description:
      'an error of no known class is null, for the caller to rethrow',
    given: { error: new TypeError('x is undefined') },
    expect: { output: null },
  },
];

describe('asCliFaultOfError', () => {
  TEST_CASES.map((thisCase) =>
    test(thisCase.description, () => {
      expect(asCliFaultOfError(thisCase.given)).toEqual(thisCase.expect.output);
    }),
  );
});
