import type { InstinctNudge, InstinctOfRole } from './asInstinctsConfig';
import { INSTINCT_HARD_GATE_RATE } from './INSTINCT_HARD_GATE_RATE';
import { isInstinctReplayEarned } from './isInstinctReplayEarned';

/**
 * .what = how hard one instinct nudges at this stop, and why when it differs from declared
 * .why = an entry may declare `hard` before its replay earns it; below the gate it runs `soft`,
 *        and `get` says so (fulcrum F046)
 * .note = a stop already held once this turn (`stop_hook_active`) runs every entry `soft`: the
 *         loop guard, so one claim is never held twice
 */
export const asInstinctNudgeEffective = (input: {
  instinct: Pick<InstinctOfRole, 'nudge' | 'replayRate'>;
  isStopHeldBefore: boolean;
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
  if (input.isStopHeldBefore)
    return { nudge: 'soft', reason: 'this stop was already held once' };
  return { nudge: 'hard', reason: null };
};
