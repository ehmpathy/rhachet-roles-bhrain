import { asInstinctDaemonTickPartsMerged } from './asInstinctDaemonTickPartsMerged';
import type { InstinctDaemonTickEvent } from './stepInstinctDaemonTick';

const genEvent = (input: {
  sessionKey: string;
  slug: string;
}): InstinctDaemonTickEvent => ({
  sessionKey: input.sessionKey,
  role: 'skeptic',
  slug: input.slug,
  event: 'asked',
  detail: '0-10, 10 chars, clean',
});

const TEST_CASES: Array<{
  description: string;
  given: Parameters<typeof asInstinctDaemonTickPartsMerged>[0];
  expected: ReturnType<typeof asInstinctDaemonTickPartsMerged>;
}> = [
  {
    description: 'no parts merge into an empty result',
    given: { parts: [] },
    expected: { events: [], firstSeen: {}, unlanded: {} },
  },
  {
    description:
      'events keep walk order, and first-seen marks and unlanded counts join',
    given: {
      parts: [
        {
          events: [genEvent({ sessionKey: 's1', slug: 'a' })],
          firstSeen: { 's1.skeptic.a.0': '2026-11-29T00:00:00.000Z' },
          unlanded: {
            's1.skeptic.a.0-10': { tries: 2, isVerdictIssued: true },
          },
        },
        {
          events: [
            genEvent({ sessionKey: 's2', slug: 'a' }),
            genEvent({ sessionKey: 's2', slug: 'b' }),
          ],
          firstSeen: { 's2.skeptic.b.40': '2026-11-29T00:01:00.000Z' },
          unlanded: {},
        },
      ],
    },
    expected: {
      events: [
        genEvent({ sessionKey: 's1', slug: 'a' }),
        genEvent({ sessionKey: 's2', slug: 'a' }),
        genEvent({ sessionKey: 's2', slug: 'b' }),
      ],
      firstSeen: {
        's1.skeptic.a.0': '2026-11-29T00:00:00.000Z',
        's2.skeptic.b.40': '2026-11-29T00:01:00.000Z',
      },
      unlanded: { 's1.skeptic.a.0-10': { tries: 2, isVerdictIssued: true } },
    },
  },
];

describe('asInstinctDaemonTickPartsMerged', () => {
  TEST_CASES.map((thisCase) =>
    test(thisCase.description, () => {
      expect(asInstinctDaemonTickPartsMerged(thisCase.given)).toEqual(
        thisCase.expected,
      );
    }),
  );
});
