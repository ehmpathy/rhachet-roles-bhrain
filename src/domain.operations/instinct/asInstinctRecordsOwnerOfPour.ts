import type { InstinctPlan } from './asInstinctPlansOfStop';

/**
 * .what = the slug that owns the record check in a pour, once the prime (its first plan) settled
 * .why = the owner is fixed by declared order, yet an owner whose prime faulted never reached its
 *        check, so the stop would lose a fact no other ask was told to read. the prime settles
 *        before the pour starts, so ownership can pass to the first pour ask with no race
 *        (rule.forbid.dropped-partial-review-progress)
 */
export const asInstinctRecordsOwnerOfPour = (input: {
  ownerSlug: string | null;
  plansOfPour: InstinctPlan[];
  settledPrime: PromiseSettledResult<unknown>[];
}): string | null => {
  const prime = input.plansOfPour[0];
  const isPrimeOwnerFaulted =
    prime !== undefined &&
    prime.instinct.slug === input.ownerSlug &&
    input.settledPrime[0]?.status === 'rejected';
  if (!isPrimeOwnerFaulted) return input.ownerSlug;
  return input.plansOfPour[1]?.instinct.slug ?? null;
};
