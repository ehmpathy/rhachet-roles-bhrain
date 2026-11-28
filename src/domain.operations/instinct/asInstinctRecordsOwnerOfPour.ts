import type { InstinctPlan } from './asInstinctPlansOfStop';

/**
 * .what = the slug that owns the record check in a hard pour, once the prime has settled
 * .why = the owner is fixed by declared order, yet an owner whose prime faulted never reached its
 *        check, so the stop would lose a fact no other ask was told to read. the prime settles
 *        before the pour starts, so ownership can pass to the first pour ask with no race
 *        (rule.forbid.dropped-partial-review-progress)
 */
export const asInstinctRecordsOwnerOfPour = (input: {
  ownerSlug: string | null;
  plansHard: InstinctPlan[];
  settledPrime: PromiseSettledResult<unknown>[];
}): string | null => {
  const prime = input.plansHard[0];
  const isPrimeOwnerFaulted =
    prime !== undefined &&
    prime.instinct.slug === input.ownerSlug &&
    input.settledPrime[0]?.status === 'rejected';
  if (!isPrimeOwnerFaulted) return input.ownerSlug;
  return input.plansHard[1]?.instinct.slug ?? null;
};
