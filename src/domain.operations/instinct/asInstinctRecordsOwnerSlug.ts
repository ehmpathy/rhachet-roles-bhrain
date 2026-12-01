import type { InstinctToggle } from './asInstinctsStateFromText';

/**
 * .what = the slug of the instinct that owns the stop's record check: the first enabled one, in
 *         the order the role declares them; null when none is enabled
 * .why = a contradiction is one fact per stop. checked by each enabled instinct, its nudge would
 *        race to whichever concurrent ask won the claim marker; one owner, fixed by declared order,
 *        says it once, and every ask computes the same owner with no talk between them
 */
export const asInstinctRecordsOwnerSlug = (input: {
  instincts: Array<{ slug: string; toggle: InstinctToggle }>;
}): string | null =>
  input.instincts.find((instinct) => instinct.toggle === 'enabled')?.slug ??
  null;
