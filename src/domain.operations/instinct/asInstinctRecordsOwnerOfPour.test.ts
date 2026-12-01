import type { InstinctPlan } from './asInstinctPlansOfStop';
import { asInstinctRecordsOwnerOfPour } from './asInstinctRecordsOwnerOfPour';

const asPlan = (slug: string): InstinctPlan => ({
  instinct: { slug } as InstinctPlan['instinct'], // fixture: only the slug is read
  nudge: 'hard',
});
const PLANS = [asPlan('a'), asPlan('b'), asPlan('c')];
const FULFILLED: PromiseSettledResult<unknown> = {
  status: 'fulfilled',
  value: null,
};
const REJECTED: PromiseSettledResult<unknown> = {
  status: 'rejected',
  reason: new Error('no rules matched'),
};

const TEST_CASES = [
  {
    description: 'an owner whose prime settled keeps the check',
    given: { ownerSlug: 'a', settledPrime: [FULFILLED] },
    expect: 'a',
  },
  {
    description:
      'an owner whose prime faulted hands the check to the first pour ask',
    given: { ownerSlug: 'a', settledPrime: [REJECTED] },
    expect: 'b',
  },
  {
    description: 'a faulted prime that was not the owner moves naught',
    given: { ownerSlug: 'z', settledPrime: [REJECTED] },
    expect: 'z',
  },
  {
    description: 'no owner stays no owner',
    given: { ownerSlug: null, settledPrime: [REJECTED] },
    expect: null,
  },
];

describe('asInstinctRecordsOwnerOfPour', () => {
  TEST_CASES.map((thisCase) =>
    test(thisCase.description, () => {
      expect(
        asInstinctRecordsOwnerOfPour({ ...thisCase.given, plansOfPour: PLANS }),
      ).toEqual(thisCase.expect);
    }),
  );
});
