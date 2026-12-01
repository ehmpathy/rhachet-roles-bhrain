import type { InstinctOfRole } from './asInstinctsConfig';
import { INSTINCT_HARD_GATE_RATE } from './INSTINCT_HARD_GATE_RATE';
import { isInstinctReplayEarned } from './isInstinctReplayEarned';

/**
 * .what = the one-line render of what an instinct says aloud, for `get` and `set`
 * .why = an enabled entry asks the brain at every stop, yet below the replay gate it voices only
 *        its recorded contradictions; a human who enables it must see that, or they pay for asks
 *        whose judgments they never hear and read the quiet as a clean turn
 * .note = the same gate as `asInstinctConcernsVoiced`, so the render and the run never disagree
 */
export const asInstinctVoiceShown = (input: {
  instinct: Pick<InstinctOfRole, 'replayRate'>;
}): string => {
  if (isInstinctReplayEarned({ instinct: input.instinct }))
    return `every concern (replay ${input.instinct.replayRate})`;
  if (input.instinct.replayRate === null)
    return 'contradictions only (replay unmeasured)';
  return `contradictions only (replay ${input.instinct.replayRate} is below ${INSTINCT_HARD_GATE_RATE})`;
};
