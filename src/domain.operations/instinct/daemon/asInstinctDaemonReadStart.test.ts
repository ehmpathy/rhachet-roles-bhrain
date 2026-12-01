import { asInstinctDaemonReadStart } from './asInstinctDaemonReadStart';
import type { InstinctDaemonCursor } from './InstinctDaemonRecord';

/**
 * .what = a cursor at one offset, its turn opened at another
 */
const genCursor = (input: {
  offset: number;
  turnFrom: number;
}): InstinctDaemonCursor => ({ schema: 1, ...input });

const TEST_CASES = [
  {
    description: 'the earliest offset of several cursors',
    given: {
      cursors: [
        genCursor({ offset: 900, turnFrom: 100 }),
        genCursor({ offset: 400, turnFrom: 400 }),
      ],
    },
    expect: 400,
  },
  {
    description: 'the offset, never the turn start, of an open turn',
    given: { cursors: [genCursor({ offset: 900, turnFrom: 100 })] },
    expect: 900,
  },
  {
    description:
      'a fresh cursor at the last prompt, beside a held one, never pulls the read to the first byte',
    given: {
      cursors: [
        genCursor({ offset: 900, turnFrom: 900 }),
        genCursor({ offset: 1200, turnFrom: 1200 }),
      ],
    },
    expect: 900,
  },
];

describe('asInstinctDaemonReadStart', () => {
  TEST_CASES.map((thisCase) =>
    test(thisCase.description, () => {
      expect(asInstinctDaemonReadStart(thisCase.given)).toEqual(
        thisCase.expect,
      );
    }),
  );
});
