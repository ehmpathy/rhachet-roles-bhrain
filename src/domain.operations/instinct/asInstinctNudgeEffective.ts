import type { InstinctNudge, InstinctOfRole } from './asInstinctsConfig';
import { INSTINCT_HARD_GATE_RATE } from './INSTINCT_HARD_GATE_RATE';
import { isInstinctReplayEarned } from './isInstinctReplayEarned';

/**
 * .what = how hard one instinct nudges at this stop, and why when it differs from declared
 * .why = an entry may declare `hard` before its replay earns it; below the gate it runs `soft`,
 *        and `get` says so (fulcrum F046)
 * .note = a held stop cannot loop: the daemon judges only past its cursor, and the flag-once
 *         guard (`setInstinctConcernsFlaggedOnce`) holds no claim twice
 */
export const asInstinctNudgeEffective = (input: {
  instinct: Pick<InstinctOfRole, 'nudge' | 'replayRate'>;
}): { nudge: InstinctNudge; reason: string | null } => {
  if (input.instinct.nudge === 'soft') return { nudge: 'soft', reason: null };
  if (!isInstinctReplayEarned({ instinct: input.instinct }))
    return {
      nudge: 'soft',
      reason:
        input.instinct.replayRate === null
          ? 'no replay rate recorded'
          : `replay ${input.instinct.replayRate} is below ${INSTINCT_HARD_GATE_RATE}`,
    };
  return { nudge: 'hard', reason: null };
};
