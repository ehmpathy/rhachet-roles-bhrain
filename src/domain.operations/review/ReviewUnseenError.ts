import { MalfunctionError } from 'helpful-errors';

import type { ReviewAskEvidence } from './ReviewAskEvidence';

/**
 * .what = error thrown when a brain answered with naught seen and could not be asked again to look
 * .why = no look, no verdict. the lane has no verdict, so it counts as one blocker and
 *        never as an approval. a host that skipped its look may look on a later ask, so a
 *        re-run may clear it, and a partition report names that remedy
 *
 * .note = its own class, never a `ReviewBrainCallError`: the partition retry asks again on a
 *         brain call fault, and an unseen lane was already asked twice
 * .note = extends MalfunctionError (exit 1). the constructor answers to the qualified name,
 *         as `ReviewTimeoutError` does, so the header a human reads is `💥 MalfunctionError:`
 */
export class ReviewUnseenError extends MalfunctionError {
  constructor(input: { asks: ReviewAskEvidence[] }) {
    super(
      'the brain answered with naught seen, and could not be asked again to show what it saw, so the lane has no verdict. a verdict with naught seen is never counted.',
      {
        // the audit trail names who served each ask and what it billed; the wall time rides the record
        asks: input.asks.flatMap(({ provider, generationId, tokensOutput }) => [
          { provider, generationId, tokensOutput },
        ]),
        hint: 're-arrive to ask again; if a lane answers with naught seen round after round, choose another brain or host for it',
      },
    );
    this.name = 'ReviewUnseenError';
  }
}

Object.defineProperty(ReviewUnseenError, 'name', {
  value: 'MalfunctionError',
});
