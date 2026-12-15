import { getAllWalkStopsAbsent } from './getAllWalkStopsAbsent';
import type { WalkStopKey } from './WALK_RULES';
import type { Walk } from './Walk';

/**
 * .what = the key of the stop a walk owes next; null once all five are recorded
 * .why = stops go in order, none skipped: the owed stop is the first one absent
 */
export const getOneWalkStopKeyOwed = (input: {
  walk: Walk;
}): WalkStopKey | null => getAllWalkStopsAbsent(input)[0] ?? null;
