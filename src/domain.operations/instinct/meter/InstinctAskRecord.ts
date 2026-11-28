import type { asReviewRunMetricsRealized } from '@src/domain.operations/review/asReviewRunMetricsRealized';

import type { InstinctNudge } from '../asInstinctsConfig';
import type { InstinctFilter } from '../asInstinctTextFromTranscript';

/**
 * .what = the trail's root, from the repo root: one log dir per ask beneath it
 * .why = the one place an ask writes and the meter reads
 */
export const DIR_OF_INSTINCT_LOGS = '.log/bhrain/instinct';

/**
 * .what = the file name of each artifact one instinct ask writes into its log dir
 * .why = one map for the writer and the meter, so the two cannot drift on which file holds what
 */
export const INSTINCT_ASK_ARTIFACT = {
  args: 'input.args.json',
  prompt: 'input.prompt.md',
  response: 'output.response.json',
  realized: 'metrics.realized.json',
  skipped: 'output.skipped.json',
  nudge: 'output.nudge.json',
  unanswered: 'output.unanswered.json',
  fault: 'output.fault.json',
} as const;

/**
 * .what = `output.fault.json`: an ask that faulted after its trail opened, by class and headline
 * .why = a soft child runs with no terminal, so a dead instinct (an expired login, a timeout, a
 *        broken reply) would read the same as one that found naught; this file tells them apart
 */
export interface InstinctAskFaultRecord {
  class: string;
  headline: string;
  hint: string | null;

  /**
   * .what = the instinct entry that faulted, or null for a hand run
   * .why = a fault may land before `args` is written, so the trail ties it to its entry itself
   */
  entry: { slug: string; role: string; nudge: InstinctNudge } | null;
}

/**
 * .what = `output.unanswered.json`: the concerns the loop guard held back, each flagged earlier
 *         this session, whose claim the seat left unbacked
 * .why = the miss, recorded: the flag was said once and never again, so this is where a human
 *        or a meter reads that it went unanswered
 */
export interface InstinctAskUnansweredRecord {
  concerns: Array<{ claim: string; concern: string }>;
}

/**
 * .what = `output.nudge.json`: whether a soft nudge reached the seat, and if not, why
 * .why = the soft child runs after the hook returned, so no terminal reads it; this file is the
 *        one place an unsaid nudge leaves a trace
 */
export type InstinctAskNudgeRecord =
  | { said: true; address: string }
  | { said: false; reason: string };

/**
 * .what = `input.args.json`: what the ask was told, written BEFORE the brain is called
 * .why = an ask whose brain faults after it billed still leaves this, so the meter grades it
 *        `unknown`, never absent; the prefix hash and the char census are what let the meter
 *        name why a cache missed, and where the input mass sat
 */
export interface InstinctAskArgsRecord {
  transcript: string;
  filter: InstinctFilter;
  brain: string;
  rules: string[];
  refs: string[];

  /**
   * .what = the instinct entry that asked, or null for a hand run of `rhx instinct`
   */
  entry: { slug: string; role: string; nudge: InstinctNudge } | null;

  /**
   * .what = the cached system prefix: its content hash, its size, and each brief's share
   */
  prefix: {
    sha256: string;
    chars: number;
    briefs: Array<{ path: string; chars: number }>;
  };

  /**
   * .what = the size of the turn's text the brain judged, after the prefilter
   */
  text: { chars: number };

  /**
   * .what = how many transcript lines did not parse, and so were left out of the turn
   * .why = a torn line (a write in flight) is tolerated, never silent: the trail names the count
   */
  transcriptLinesTorn: number;
}

/**
 * .what = `metrics.realized.json`: the measured tokens, spend, and wall time of the ask
 * .why = the shape review writes, from the same cast, so the two meters read one shape; it is
 *        written only where the brain reported its usage, so its absence grades `unknown`
 */
export type InstinctAskMetricsRealized = ReturnType<
  typeof asReviewRunMetricsRealized
>;

/**
 * .what = `output.skipped.json`: an ask the prefilter left no text for, so no brain was called
 * .why = the row of asks that cost naught; the recorded contradictions it still raised are
 *        counted, since they still reach the seat
 */
export interface InstinctAskSkippedRecord {
  reason: string;
  contradictions: number;
}
