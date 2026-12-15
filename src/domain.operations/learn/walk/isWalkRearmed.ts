import { WALK_RULES } from './WALK_RULES';

/**
 * .what = whether a lifted walk re-arms its block at this stop
 * .why = a walk past the stall cap lets the seat through; it blocks again only once a full
 *        interval has passed since its last prompt and the seat woke from a fresh idle gap,
 *        so a stuck walk returns as a fresh ask, never as a trap
 */
export const isWalkRearmed = (input: {
  stalls: number;
  minsSincePrompted: number;
  idleMins: number | null;
  cadence: { everyMins: number; idleMins: number };
}): boolean => {
  if (input.stalls <= WALK_RULES.stallsMax) return false;
  if (input.minsSincePrompted < input.cadence.everyMins) return false;
  if (input.idleMins === null) return false;
  return input.idleMins > input.cadence.idleMins;
};
