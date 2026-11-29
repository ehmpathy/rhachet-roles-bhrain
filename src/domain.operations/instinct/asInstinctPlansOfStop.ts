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
 * .why = a disabled instinct never runs, and the replay gate decides soft or hard; a hard
 *        verdict holds and a soft one is only voiced, so the caller needs the two apart
 */
export const asInstinctPlansOfStop = (input: {
  instincts: Array<InstinctOfRole & { toggle: InstinctToggle }>;
}): { enabled: InstinctPlan[]; soft: InstinctPlan[]; hard: InstinctPlan[] } => {
  const enabled = input.instincts
    .filter((instinct) => instinct.toggle === 'enabled')
    .map((instinct) => ({
      instinct,
      nudge: asInstinctNudgeEffective({ instinct }).nudge,
    }));
  return {
    enabled,
    soft: enabled.filter((plan) => plan.nudge === 'soft'),
    hard: enabled.filter((plan) => plan.nudge === 'hard'),
  };
};
