import type { ReviewRunAskCauseOfRetry } from '@src/domain.objects/Reviewer/ReviewRunMetricsRealized';
import { asBilledAskRetryLine } from '@src/domain.operations/review/asBilledAskRetryLine';
import type { ReviewAskEvidence } from '@src/domain.operations/review/ReviewAskEvidence';

/**
 * .what = the stderr line a review prints when its first answer is set aside, and it asks once
 *         more: for no look, or for a host that reported 0 thought
 * .why = the first ask was billed. the run's realized metrics sum its spend in; the shared tail
 *        names its host and generation (`asBilledAskRetryLine`)
 */
export const asUnseenRetryLine = (input: {
  evidence: ReviewAskEvidence;
  cause?: ReviewRunAskCauseOfRetry;
}): string =>
  asBilledAskRetryLine({
    cause:
      input.cause === 'thoughtless'
        ? 'the brain answered from a host that reported 0 thought, so its verdict is set aside'
        : 'the brain answered with naught seen, so its verdict is not counted',
    evidence: input.evidence,
  });
