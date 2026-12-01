import { asInstinctDaemonOutboxEntryAfterSay } from './asInstinctDaemonOutboxEntryAfterSay';
import type { InstinctDaemonOutboxEntry } from './InstinctDaemonRecord';

/**
 * .what = one unsaid outbox entry of a nudge, with prior tries and reason
 */
const genEntry = (input: {
  nudge: 'soft' | 'hard';
  tries: number;
  reason: string | null;
}): InstinctDaemonOutboxEntry => ({
  schema: 1,
  role: 'skeptic',
  slug: 'one',
  nudge: input.nudge,
  range: { from: 0, to: 10 },
  text: '🫧 one',
  tries: input.tries,
  reason: input.reason,
  said: false,
});

const TEST_CASES = [
  {
    description: 'a soft entry, reached, is done',
    given: {
      entry: genEntry({ nudge: 'soft', tries: 0, reason: null }),
      outcome: { reached: true } as const,
    },
    expect: { entry: null },
  },
  {
    description:
      'a hard entry, reached, stays marked said with its reason cleared',
    given: {
      entry: genEntry({ nudge: 'hard', tries: 2, reason: 'no live clone' }),
      outcome: { reached: true } as const,
    },
    expect: {
      entry: {
        ...genEntry({ nudge: 'hard', tries: 2, reason: null }),
        said: true,
      },
    },
  },
  {
    description: 'a soft entry, unreached, counts a try and names why',
    given: {
      entry: genEntry({ nudge: 'soft', tries: 1, reason: null }),
      outcome: { reached: false, reason: 'no live clone' } as const,
    },
    expect: {
      entry: genEntry({ nudge: 'soft', tries: 2, reason: 'no live clone' }),
    },
  },
  {
    description: 'a hard entry, unreached, counts a try and stays unsaid',
    given: {
      entry: genEntry({ nudge: 'hard', tries: 0, reason: null }),
      outcome: { reached: false, reason: 'timeout' } as const,
    },
    expect: {
      entry: genEntry({ nudge: 'hard', tries: 1, reason: 'timeout' }),
    },
  },
];

describe('asInstinctDaemonOutboxEntryAfterSay', () => {
  TEST_CASES.map((thisCase) =>
    test(thisCase.description, () => {
      expect(asInstinctDaemonOutboxEntryAfterSay(thisCase.given)).toEqual(
        thisCase.expect,
      );
    }),
  );
});
