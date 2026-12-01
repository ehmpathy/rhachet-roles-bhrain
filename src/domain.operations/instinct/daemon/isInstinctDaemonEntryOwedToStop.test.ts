import type { InstinctDaemonOutboxEntry } from './InstinctDaemonRecord';
import { isInstinctDaemonEntryOwedToStop } from './isInstinctDaemonEntryOwedToStop';

/**
 * .what = one outbox entry of a nudge and a said mark
 */
const genEntry = (input: {
  nudge: 'soft' | 'hard';
  said: boolean;
}): InstinctDaemonOutboxEntry => ({
  schema: 1,
  role: 'skeptic',
  slug: 'one',
  nudge: input.nudge,
  range: { from: 0, to: 10 },
  text: '🫧 one',
  tries: 0,
  reason: null,
  said: input.said,
});

const TEST_CASES = [
  {
    description: 'a soft entry, unsaid, is owed',
    given: { nudge: 'soft', said: false },
    expect: true,
  },
  {
    description: 'a soft entry, said, is done',
    given: { nudge: 'soft', said: true },
    expect: false,
  },
  {
    description: 'a hard entry, unsaid, is owed',
    given: { nudge: 'hard', said: false },
    expect: true,
  },
  {
    description: 'a hard entry, said, is still owed',
    given: { nudge: 'hard', said: true },
    expect: true,
  },
] as const;

describe('isInstinctDaemonEntryOwedToStop', () => {
  TEST_CASES.map((thisCase) =>
    test(thisCase.description, () => {
      expect(
        isInstinctDaemonEntryOwedToStop({ entry: genEntry(thisCase.given) }),
      ).toEqual(thisCase.expect);
    }),
  );
});
