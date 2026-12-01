import type { InstinctDaemonCursor } from './InstinctDaemonRecord';
import { isInstinctDaemonTranscriptRewritten } from './isInstinctDaemonTranscriptRewritten';

/**
 * .what = a cursor at one offset, its turn opened there too
 */
const genCursor = (input: { offset: number }): InstinctDaemonCursor => ({
  schema: 1,
  offset: input.offset,
  turnFrom: input.offset,
});

const TEST_CASES = [
  {
    description: 'a transcript shorter than every held cursor was rewritten',
    given: {
      cursors: [genCursor({ offset: 900 }), genCursor({ offset: 400 })],
      size: 300,
    },
    expect: true,
  },
  {
    description: 'a transcript that reaches the earliest cursor was not',
    given: {
      cursors: [genCursor({ offset: 900 }), genCursor({ offset: 400 })],
      size: 400,
    },
    expect: false,
  },
  {
    description: 'an absent cursor never signals a rewrite',
    given: { cursors: [genCursor({ offset: 900 }), null], size: 300 },
    expect: false,
  },
  {
    description: 'no cursor held at all is no rewrite',
    given: { cursors: [null], size: 0 },
    expect: false,
  },
];

describe('isInstinctDaemonTranscriptRewritten', () => {
  TEST_CASES.map((thisCase) =>
    test(thisCase.description, () => {
      expect(isInstinctDaemonTranscriptRewritten(thisCase.given)).toEqual(
        thisCase.expect,
      );
    }),
  );
});
