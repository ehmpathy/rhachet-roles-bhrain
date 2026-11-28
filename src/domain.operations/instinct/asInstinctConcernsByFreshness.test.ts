import { asInstinctConcernsByFreshness } from './asInstinctConcernsByFreshness';

const A = { claim: 'it deploys to prep', concern: 'no read backs it' };
const B = { claim: 'the test passed', concern: 'no run is cited' };

const TEST_CASES = [
  {
    description:
      'a fresh concern is said; one flagged before is the unanswered miss',
    given: {
      marked: [
        { concern: A, isFresh: true },
        { concern: B, isFresh: false },
      ],
    },
    expect: { concernsFresh: [A], concernsUnanswered: [B] },
  },
  {
    description: 'no concerns yield two empty lists',
    given: { marked: [] },
    expect: { concernsFresh: [], concernsUnanswered: [] },
  },
];

describe('asInstinctConcernsByFreshness', () => {
  TEST_CASES.map((thisCase) =>
    test(thisCase.description, () => {
      expect(asInstinctConcernsByFreshness(thisCase.given)).toEqual(
        thisCase.expect,
      );
    }),
  );
});
