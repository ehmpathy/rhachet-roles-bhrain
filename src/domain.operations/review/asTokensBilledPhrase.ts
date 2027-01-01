import { asCountHuman } from '@src/domain.operations/review/asCountHuman';
import { MARK_OF_ABSENT } from '@src/domain.operations/review/meter/asFigureHuman';
import { asCountedNoun } from '@src/utils/asCountedNoun';

/**
 * .what = the billed output count as a phrase — `131,072 output tokens billed`, or the
 *         absent mark where the brain package reported no count
 * .why = two retry lines (output limit, no look) name the same spend the same way
 */
export const asTokensBilledPhrase = (input: {
  tokensOutput: number | null;
}): string => {
  // an unreported count is absent, never a guess
  if (input.tokensOutput === null)
    return `${MARK_OF_ABSENT} output tokens billed`;

  // the count with its separators, beside a noun that agrees with it
  const counted = asCountedNoun(
    { count: input.tokensOutput, one: 'output token', many: 'output tokens' },
    { figure: (count) => asCountHuman({ of: count }) },
  );
  return `${counted} billed`;
};
