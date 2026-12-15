import { WALK_RULES, type WalkStopKey } from './WALK_RULES';
import type { Walk } from './Walk';

/**
 * .what = the keys of the stops a walk has not yet recorded, in order
 * .why = a walk closes whole; close names every stop still owed
 */
export const getAllWalkStopsAbsent = (input: { walk: Walk }): WalkStopKey[] =>
  WALK_RULES.stops
    .filter(
      (stop) => !input.walk.stops.some((recorded) => recorded.key === stop.key),
    )
    .map((stop) => stop.key);
