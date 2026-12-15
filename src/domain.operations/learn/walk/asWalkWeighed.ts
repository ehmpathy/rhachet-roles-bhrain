import { isWalkProgressed } from './isWalkProgressed';
import { isWalkRearmed } from './isWalkRearmed';
import type { Walk } from './Walk';

/**
 * .what = an open walk as it stands after the Stop that ends a turn: its stalls moved, and
 *         re-armed when due
 * .why = a stop with no record in its turn is one more stall; a record resets the count to 0.
 *        past the stall cap a walk re-arms (stalls 1, prompted now) only after a full interval
 *        and a fresh idle wake, so a stuck walk returns as a fresh ask, never as a trap.
 *        the twin of asReflectionsWeighed
 */
export const asWalkWeighed = (input: {
  walk: Walk;
  turn: number;
  nowIso: string;
  minsSincePrompted: number;
  idleMins: number | null;
  cadence: { everyMins: number; idleMins: number };
}): Walk => {
  const stalls = isWalkProgressed({ walk: input.walk, turn: input.turn })
    ? 0
    : input.walk.stalls + 1;
  const isRearmed = isWalkRearmed({
    stalls,
    minsSincePrompted: input.minsSincePrompted,
    idleMins: input.idleMins,
    cadence: input.cadence,
  });
  if (isRearmed)
    return { ...input.walk, stalls: 1, lastPromptedAt: input.nowIso };
  return { ...input.walk, stalls };
};
