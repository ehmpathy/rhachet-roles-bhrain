import type { InstinctOfRole } from './asInstinctsConfig';
import { INSTINCT_HARD_GATE_RATE } from './INSTINCT_HARD_GATE_RATE';

/**
 * .what = whether an instinct's measured replay clears the gate
 * .why = one predicate for the three readers of the gate (the nudge it runs at, the concerns it
 *        voices, the voice row `get` and `set` print), so none can disagree on where the line sits
 */
export const isInstinctReplayEarned = (input: {
  instinct: Pick<InstinctOfRole, 'replayRate'>;
}): boolean =>
  input.instinct.replayRate !== null &&
  input.instinct.replayRate >= INSTINCT_HARD_GATE_RATE;
