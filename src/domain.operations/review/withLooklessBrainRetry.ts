import type { IsoDuration } from 'iso-time';

import type { ReviewRunAskCauseOfRetry } from '@src/domain.objects/Reviewer/ReviewRunMetricsRealized';
import { asReviewRunSupplyOfAnswer } from '@src/domain.operations/review/asReviewRunSupplyOfAnswer';
import { isReviewAnswerLookless } from '@src/domain.operations/review/isReviewAnswerLookless';
import { isReviewAnswerThoughtless } from '@src/domain.operations/review/isReviewAnswerThoughtless';
import type { ReviewAskEvidence } from '@src/domain.operations/review/ReviewAskEvidence';
import { ReviewBrainCallError } from '@src/domain.operations/review/ReviewBrainCallError';
import { ReviewLooklessError } from '@src/domain.operations/review/ReviewLooklessError';
import { ReviewTimeoutError } from '@src/domain.operations/review/ReviewTimeoutError';

/**
 * the answer shape this retry reads: the verdict, and the output tokens that wrote it
 */
interface AnswerOfReview {
  output: { look: string[]; blockers: unknown[]; nitpicks: unknown[] };
  metrics: {
    size: { tokens: { output: number; thought?: number | null } };
    cost?: { time?: IsoDuration | null };
  };
}

/**
 * .what = runs a review ask, and asks once more if the answer shows no look
 * .why = no look, no verdict. a host that does not think answers "0 blockers" in 17 output
 *        tokens, and a tally that counted it approved a lane that never looked. the same
 *        ask, sent again on the same tier and ordered to meet another host first, may look
 *        the second time; a second lookless
 *        answer malfunctions the lane, so it is never tallied as an approval
 *
 * .note = a first answer whose host reports 0 thought is asked again as well (F001, arm D):
 *         the second answer is kept whole, judged by the lookless test alone
 * .note = ONE re-ask, never more: the ask is cheap on a host that does not think, and a host
 *         that skips the look twice will skip it a third time
 * .note = the first ask was billed, so its spend rides back beside the answer in `lookless`,
 *         for the caller to sum into the run's realized figures. it reuses the evidence
 *         shape of a runaway ask: a provider, a generation, an output count
 * .note = the operation's own faults rethrow unchanged; this wrapper judges answers only
 */
export const withLooklessBrainRetry = async <A extends AnswerOfReview>(input: {
  rulesCount: number;
  /** the lane deadline's signal, which gates the re-ask */
  signal: AbortSignal | null;
  /** whether the re-ask can meet another host; a re-ask on the same host only resamples */
  canMeetAnotherHost: () => Promise<boolean>;
  /** the ask; `attempt` is 2 for the re-ask, which may ride a twin brain on another host */
  operation: (input: {
    attempt: 1 | 2;
  }) => Promise<{ answer: A; runaways: ReviewAskEvidence[] }>;
  onRetry: (event: {
    evidence: ReviewAskEvidence;
    cause: ReviewRunAskCauseOfRetry;
  }) => void;
}): Promise<{
  answer: A;
  runaways: ReviewAskEvidence[];
  lookless: { evidence: ReviewAskEvidence; cause: ReviewRunAskCauseOfRetry }[];
}> => {
  // first ask
  const first = await input.operation({ attempt: 1 });
  const evidenceFirst = asLooklessEvidence({ answer: first.answer });
  const isFirstLookless = isReviewAnswerLookless({
    output: first.answer.output,
    tokensOutput: evidenceFirst.tokensOutput,
    rulesCount: input.rulesCount,
  });
  // an empty verdict from a host that reports 0 thought is asked again too: it did not think,
  // and the second ask rides a twin that meets another host (measured: arm D, F001)
  // .note = a null thought is unreported, never zero
  const isFirstThoughtless = isReviewAnswerThoughtless({
    output: first.answer.output,
    thought: first.answer.metrics.size.tokens.thought,
  });
  if (!isFirstLookless && !isFirstThoughtless)
    return { answer: first.answer, runaways: first.runaways, lookless: [] };
  const cause: ReviewRunAskCauseOfRetry = isFirstLookless
    ? 'lookless'
    : 'thoughtless';

  // a thoughtless first answer did look, so the re-ask can only strengthen it: the first
  // answer is kept where the re-ask cannot be made or cannot look. a lookless first answer
  // has no verdict to keep, so the lane malfunctions instead
  const keepFirst = {
    answer: first.answer,
    runaways: first.runaways,
    lookless: [],
  };

  // an abandoned chain bills no new ask
  if (input.signal?.aborted) {
    if (!isFirstLookless) return keepFirst;
    throw new ReviewLooklessError({ asks: [evidenceFirst] });
  }

  // a thoughtless answer is asked again only to meet another host; with none to meet, the
  // second ask would buy a resample of the same host, and the looked first answer stays
  // a twin that faults to boot is a twin that cannot be met: the looked first answer stays
  if (!isFirstLookless) {
    const canMeet = await input.canMeetAnotherHost().catch((error: unknown) => {
      if (
        error instanceof ReviewBrainCallError ||
        error instanceof ReviewTimeoutError
      )
        return false;
      throw error;
    });
    if (!canMeet) return keepFirst;
  }

  // report the answer set aside, then ask once more
  input.onRetry({ evidence: evidenceFirst, cause });
  const second = await input
    .operation({ attempt: 2 })
    .catch((error: unknown) => {
      // a twin that faults on a brain call, or runs past its own deadline, leaves a looked first
      // answer in place; any other fault, and any fault of a lookless chain, rethrows for the
      // caller to fail loud on
      if (
        !isFirstLookless &&
        (error instanceof ReviewBrainCallError ||
          error instanceof ReviewTimeoutError)
      )
        return null;
      throw error;
    });
  if (second === null) return keepFirst;
  const evidenceSecond = asLooklessEvidence({ answer: second.answer });
  const isSecondLookless = isReviewAnswerLookless({
    output: second.answer.output,
    tokensOutput: evidenceSecond.tokensOutput,
    rulesCount: input.rulesCount,
  });
  if (!isSecondLookless)
    return {
      answer: second.answer,
      runaways: [...first.runaways, ...second.runaways],
      lookless: [{ evidence: evidenceFirst, cause }],
    };

  // a second answer with no look leaves a looked first answer in place, its ask billed
  if (!isFirstLookless)
    return {
      answer: first.answer,
      runaways: [...first.runaways, ...second.runaways],
      lookless: [{ evidence: evidenceSecond, cause: 'lookless' }],
    };

  // a second lookless answer malfunctions the lane, with both asks named
  throw new ReviewLooklessError({ asks: [evidenceFirst, evidenceSecond] });
};

/**
 * .what = the evidence one answer carries: who served it, and the output tokens it billed
 * .why = the output count is what the lookless test reads, and what the first ask's spend is
 *        priced from
 */
const asLooklessEvidence = (input: {
  answer: AnswerOfReview;
}): ReviewAskEvidence => {
  const supply = asReviewRunSupplyOfAnswer({ answer: input.answer });
  return {
    provider: supply.provider,
    generationId: supply.generationId,
    tokensOutput: Number.isFinite(input.answer.metrics.size.tokens.output)
      ? input.answer.metrics.size.tokens.output
      : null,
    time: input.answer.metrics.cost?.time ?? null,
  };
};
