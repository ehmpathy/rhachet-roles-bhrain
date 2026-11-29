import { asInstinctDaemonEnabledCount } from './asInstinctDaemonEnabledCount';

const TEST_CASES: Array<{
  description: string;
  given: Parameters<typeof asInstinctDaemonEnabledCount>[0];
  expected: number;
}> = [
  {
    description: 'no state, zero enabled',
    given: { roles: ['skeptic'], state: {} },
    expected: 0,
  },
  {
    description:
      'counts only the enabled instincts of the roles the session runs',
    given: {
      roles: ['skeptic'],
      state: {
        skeptic: { 'claims-unread': 'enabled', 'facts-relayed': 'disabled' },
        learner: { 'terms-unkept': 'enabled' },
      },
    },
    expected: 1,
  },
  {
    description: 'sums across every role the session runs',
    given: {
      roles: ['skeptic', 'learner'],
      state: {
        skeptic: { 'claims-unread': 'enabled', 'facts-relayed': 'enabled' },
        learner: { 'terms-unkept': 'enabled' },
      },
    },
    expected: 3,
  },
];

describe('asInstinctDaemonEnabledCount', () => {
  TEST_CASES.map((thisCase) =>
    test(thisCase.description, () => {
      expect(asInstinctDaemonEnabledCount(thisCase.given)).toEqual(
        thisCase.expected,
      );
    }),
  );
});
