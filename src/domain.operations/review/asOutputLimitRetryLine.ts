import { asBilledAskRetryLine } from '@src/domain.operations/review/asBilledAskRetryLine';
import type { ReviewAskEvidence } from '@src/domain.operations/review/ReviewAskEvidence';

/**
 * .what = the stderr line a review prints when its brain's reply ran to the output limit,
 *         and it asks once more
 * .why = the first ask was billed in full; the shared tail names its host and generation
 *        (`asBilledAskRetryLine`)
 */
export const asOutputLimitRetryLine = (input: {
  evidence: ReviewAskEvidence;
}): string =>
  asBilledAskRetryLine({
    cause: "the brain's reply ran to its output limit with no verdict",
    evidence: input.evidence,
  });
