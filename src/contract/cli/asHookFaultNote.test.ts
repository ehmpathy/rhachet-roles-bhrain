import { ConstraintError } from 'helpful-errors';

import { asHookFaultNote } from './asHookFaultNote';

const TEST_CASES: {
  description: string;
  given: { scope: string; error: unknown };
  expect: { output: string };
}[] = [
  {
    description:
      'a constraint fault names one 💥 header, its cause as a leaf, and its hint at column 0',
    given: {
      scope: 'instinct.of',
      error: new ConstraintError('instinct.of: the stdin payload is not json', {
        hint: 'pipe an onStop payload',
      }),
    },
    expect: {
      output: [
        '💥 MalfunctionError: instinct.of failed open, the stop passes',
        '   └─ cause: the stdin payload is not json',
        '',
        'hint: pipe an onStop payload',
        '',
      ].join('\n'),
    },
  },
  {
    description:
      'a hint past one line keeps its first clause, so the frame stays short',
    given: {
      scope: 'instinct daemon doorbell',
      error: new Error(
        'withSimpleMutex: the cache backend faulted while it acquired the lock. check the cache backend health and connectivity, then retry; the lock was not taken, so a retry is safe.',
      ),
    },
    expect: {
      output: [
        '💥 MalfunctionError: instinct daemon doorbell failed open, the stop passes',
        '   └─ cause: the cache backend faulted while it acquired the lock',
        '',
        'hint: check the cache backend health and connectivity, then retry',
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
      output: [
        '💥 MalfunctionError: instinct.of failed open, the stop passes',
        '   └─ cause: learn.terms.hook: the state file is torn',
        '',
      ].join('\n'),
    },
  },
  {
    description:
      'a dependency message that folds its fix in as a second sentence splits into cause and hint, and drops its function-name lead',
    given: {
      scope: 'instinct daemon doorbell',
      error: new Error(
        'withSimpleMutex: the cache backend faulted while it acquired the lock. check the cache backend health, then retry; a retry is safe.',
      ),
    },
    expect: {
      output: [
        '💥 MalfunctionError: instinct daemon doorbell failed open, the stop passes',
        '   └─ cause: the cache backend faulted while it acquired the lock',
        '',
        'hint: check the cache backend health, then retry; a retry is safe.',
        '',
      ].join('\n'),
    },
  },
  {
    description: 'a plain error with no hint is a header and its cause',
    given: { scope: 'instinct.of', error: new Error('disk full') },
    expect: {
      output: [
        '💥 MalfunctionError: instinct.of failed open, the stop passes',
        '   └─ cause: disk full',
        '',
      ].join('\n'),
    },
  },
  {
    description: 'a thrown non-error value is named as text',
    given: { scope: 'instinct.of', error: 'boom' },
    expect: {
      output: [
        '💥 MalfunctionError: instinct.of failed open, the stop passes',
        '   └─ cause: boom',
        '',
      ].join('\n'),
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
