import type { InstinctOfRole } from './asInstinctsConfig';
import type { InstinctConcerns } from './INSTINCT_CONCERNS_SCHEMA';
import { isInstinctReplayEarned } from './isInstinctReplayEarned';

/**
 * .what = the concerns one entry may say or hold at a stop
 * .why = a brain concern is a judgment, so it is voiced only once the entry's replay clears 9 in 10
 *        right; below it, the entry stays silent but for its recorded contradictions, a fact a
 *        deterministic check found, which cannot cry wolf (rule.forbid.checks-that-cry-wolf)
 *
 * .note = an unvoiced concern is not lost: the ask's trail (`output.response.json`) keeps it, so
 *         the replay that would earn its voice has the record to read
 */
export const asInstinctConcernsVoiced = (input: {
  instinct: Pick<InstinctOfRole, 'replayRate'>;
  concerns: InstinctConcerns['concerns'];
  contradictions: InstinctConcerns['concerns'];
}): InstinctConcerns['concerns'] => {
  return isInstinctReplayEarned({ instinct: input.instinct })
    ? input.concerns
    : input.contradictions;
};
