import type { IsoDuration } from 'iso-time';

/**
 * .what = the evidence one billed ask carries that the run did not keep: who served it, and
 *         what it spent
 * .why = a runaway ask (cut at the output limit) and a lookless ask (no look shown) are each
 *        billed in full. the run's realized metrics sum each in, and a malfunction names
 *        each, so each is auditable on the provider's activity page
 * .note = each field is null where the brain package did not report it — null is
 *         "unreported", never "none"
 */
export interface ReviewAskEvidence {
  provider: string | null;
  generationId: string | null;
  tokensOutput: number | null;
  /** the wall time of an ask that answered, so the run's time sums every ask; absent for a cut ask */
  time?: IsoDuration | null;
}
