import { asInstinctConcernsDropped } from './asInstinctConcernsDropped';

const A = { claim: 'it deploys to prep', concern: 'no read backs it' };
const B = { claim: 'read: deploy.log:212', concern: 'a marked line' };

const TEST_CASES = [
  {
    description: 'a concern absent from the kept list is the one dropped',
    given: { concernsAll: [A, B], concernsKept: [A] },
    expect: [B],
  },
  {
    description: 'all kept drops none',
    given: { concernsAll: [A, B], concernsKept: [A, B] },
    expect: [],
  },
];

describe('asInstinctConcernsDropped', () => {
  TEST_CASES.map((thisCase) =>
    test(thisCase.description, () => {
      expect(asInstinctConcernsDropped(thisCase.given)).toEqual(
        thisCase.expect,
      );
    }),
  );
});
