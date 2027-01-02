import { asTokensBilledPhrase } from '@src/domain.operations/review/asTokensBilledPhrase';
import type { ReviewAskEvidence } from '@src/domain.operations/review/ReviewAskEvidence';

/**
 * .what = the stderr line of a billed ask that is asked again: the cause, then the one tail
 *         every retry line shares — the billed count, the host, the generation, "one retry"
 * .why = the first ask was billed in full; its host and generation are seen here at once,
 *        auditable on the router's side (https://openrouter.ai/activity). one shape, so a
 *        change of the tail is made once
 *
 * .note = the billed count renders through the shared figure + noun agreement
 *         (`asCountHuman`, `asCountedNoun`), and an unreported count renders
 *         `MARK_OF_ABSENT`, never a bare `?` — the same vocabulary as every cost surface
 */
export const asBilledAskRetryLine = (input: {
  cause: string;
  evidence: ReviewAskEvidence;
}): string =>
  [
    `💥 MalfunctionError: ${input.cause}`,
    `   ├─ ${asTokensBilledPhrase({ tokensOutput: input.evidence.tokensOutput })}`,
    `   ├─ provider: ${input.evidence.provider ?? 'unknown'}`,
    `   ├─ generation: ${input.evidence.generationId ?? 'none'}`,
    '   └─ one retry',
  ].join('\n');
