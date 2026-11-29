import { asInstinctDaemonOutboxOwedToStop } from './asInstinctDaemonOutboxOwedToStop';
import type { InstinctDaemonOutboxEntry } from './InstinctDaemonRecord';

/**
 * .what = one outbox entry of a nudge, a said mark, and its text
 */
const genEntry = (input: {
  nudge: 'soft' | 'hard';
  said: boolean;
  text: string;
}): InstinctDaemonOutboxEntry => ({
  schema: 1,
  role: 'skeptic',
  slug: 'one',
  nudge: input.nudge,
  range: { from: 0, to: 10 },
  text: input.text,
  tries: 0,
  reason: null,
  said: input.said,
});

const TEST_CASES: Array<{
  description: string;
  given: Parameters<typeof asInstinctDaemonOutboxOwedToStop>[0];
  expected: Array<{ file: string; text: string }>;
}> = [
  {
    description: 'an empty outbox owes naught',
    given: { entries: [] },
    expected: [],
  },
  {
    description:
      'a said soft entry is left; an unsaid soft and a said hard are owed, in order',
    given: {
      entries: [
        {
          file: '/o/a.json',
          record: genEntry({ nudge: 'soft', said: false, text: '🫧 a' }),
        },
        {
          file: '/o/b.json',
          record: genEntry({ nudge: 'soft', said: true, text: '🫧 b' }),
        },
        {
          file: '/o/c.json',
          record: genEntry({ nudge: 'hard', said: true, text: '🫧 c' }),
        },
      ],
    },
    expected: [
      { file: '/o/a.json', text: '🫧 a' },
      { file: '/o/c.json', text: '🫧 c' },
    ],
  },
];

describe('asInstinctDaemonOutboxOwedToStop', () => {
  TEST_CASES.map((thisCase) =>
    test(thisCase.description, () => {
      expect(asInstinctDaemonOutboxOwedToStop(thisCase.given)).toEqual(
        thisCase.expected,
      );
    }),
  );
});
