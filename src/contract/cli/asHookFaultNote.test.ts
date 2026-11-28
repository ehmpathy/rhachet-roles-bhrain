import { ConstraintError } from 'helpful-errors';

import { asHookFaultNote } from './asHookFaultNote';

const TEST_CASES: {
  description: string;
  given: { scope: string; error: unknown };
  expect: { output: string };
}[] = [
  {
    description:
      'a constraint fault names one 💥 header, its headline, and its hint as a leaf under a hint label',
    given: {
      scope: 'instinct.of',
      error: new ConstraintError('instinct.of: the stdin payload is not json', {
        hint: 'pipe an onStop payload',
      }),
    },
    expect: {
      output: [
        '💥 MalfunctionError: instinct.of failed open, the stop passes: the stdin payload is not json',
        '   └─ hint',
        '      └─ pipe an onStop payload',
        '',
      ].join('\n'),
    },
  },
  {
    description: 'a headline under another scope keeps its own lead',
    given: {
      scope: 'instinct.of',
      error: new Error('learn.terms.hook: the state file is torn'),
    },
    expect: {
      output:
        '💥 MalfunctionError: instinct.of failed open, the stop passes: learn.terms.hook: the state file is torn\n',
    },
  },
  {
    description: 'a plain error with no hint is one line',
    given: { scope: 'instinct.of', error: new Error('disk full') },
    expect: {
      output:
        '💥 MalfunctionError: instinct.of failed open, the stop passes: disk full\n',
    },
  },
  {
    description: 'a thrown non-error value is named as text',
    given: { scope: 'instinct.of', error: 'boom' },
    expect: {
      output:
        '💥 MalfunctionError: instinct.of failed open, the stop passes: boom\n',
    },
  },
];

describe('asHookFaultNote', () => {
  TEST_CASES.map((thisCase) =>
    test(thisCase.description, () => {
      expect(asHookFaultNote(thisCase.given)).toEqual(thisCase.expect.output);
    }),
  );
});
