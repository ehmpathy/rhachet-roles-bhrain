import { asInstinctDaemonSessionRoute } from './asInstinctDaemonSessionRoute';

const TEST_CASES: Array<{
  description: string;
  given: Parameters<typeof asInstinctDaemonSessionRoute>[0];
  expected: string | null;
}> = [
  {
    description: 'a press in a bound tree reads its route',
    given: {
      session: {
        route: '.behavior/v2026_11_28.fix-instinct-daemon-cursor-and-wake',
      },
    },
    expected: '.behavior/v2026_11_28.fix-instinct-daemon-cursor-and-wake',
  },
  {
    description: 'a press in an unbound tree reads null, the repo root',
    given: { session: { route: null } },
    expected: null,
  },
  {
    description: 'a record an older press wrote, with no route, reads null',
    given: { session: {} },
    expected: null,
  },
];

describe('asInstinctDaemonSessionRoute', () => {
  TEST_CASES.map((thisCase) =>
    test(thisCase.description, () => {
      expect(asInstinctDaemonSessionRoute(thisCase.given)).toEqual(
        thisCase.expected,
      );
    }),
  );
});
