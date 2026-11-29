import { asInstinctDaemonCursorShown } from './asInstinctDaemonCursorShown';

const TEST_CASES: Array<{
  description: string;
  given: Parameters<typeof asInstinctDaemonCursorShown>[0];
  expected: string;
}> = [
  {
    description: 'a transcript gone from disk reads as absent',
    given: { offsets: [10], transcriptBytes: null },
    expected: 'transcript absent',
  },
  {
    description: 'no instinct has judged yet',
    given: { offsets: [], transcriptBytes: 400 },
    expected: 'none yet',
  },
  {
    description: 'every cursor at the end reads caught up',
    given: { offsets: [220640640, 220640640], transcriptBytes: 220640640 },
    expected: 'byte 220,640,640 (caught up)',
  },
  {
    description: 'the earliest cursor sets how far behind',
    given: { offsets: [9000, 4000], transcriptBytes: 10000 },
    expected: 'byte 4,000 (behind by 6,000 bytes)',
  },
];

describe('asInstinctDaemonCursorShown', () => {
  TEST_CASES.map((thisCase) =>
    test(thisCase.description, () => {
      expect(asInstinctDaemonCursorShown(thisCase.given)).toEqual(
        thisCase.expected,
      );
    }),
  );
});
