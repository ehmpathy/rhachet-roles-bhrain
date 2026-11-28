import { asInstinctNudgeEffective } from './asInstinctNudgeEffective';
import type { InstinctOfRole } from './asInstinctsConfig';
import type { InstinctToggle } from './asInstinctsStateFromText';

/**
 * .what = one enabled instinct, with the nudge it runs at for this stop
 */
export interface InstinctPlan {
  instinct: InstinctOfRole;
  nudge: 'soft' | 'hard';
}

/**
 * .what = the enabled instincts of a stop, split by the nudge each runs at
 * .why = a disabled instinct never runs, and the gate (replay rate, a stop held once) decides
 *        soft or hard; the run spawns the soft and asks the hard, so it needs the two apart
 */
export const asInstinctPlansOfStop = (input: {
  instincts: Array<InstinctOfRole & { toggle: InstinctToggle }>;
  isStopHeldBefore: boolean;
}): { enabled: InstinctPlan[]; soft: InstinctPlan[]; hard: InstinctPlan[] } => {
  const enabled = input.instincts
    .filter((instinct) => instinct.toggle === 'enabled')
    .map((instinct) => ({
      instinct,
      nudge: asInstinctNudgeEffective({
        instinct,
        isStopHeldBefore: input.isStopHeldBefore,
      }).nudge,
    }));
  return {
    enabled,
    soft: enabled.filter((plan) => plan.nudge === 'soft'),
    hard: enabled.filter((plan) => plan.nudge === 'hard'),
  };
};
