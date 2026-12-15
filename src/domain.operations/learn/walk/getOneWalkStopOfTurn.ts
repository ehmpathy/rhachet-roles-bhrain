import type { Walk, WalkStop } from './Walk';

/**
 * .what = the stop a walk recorded in one turn, if any
 * .why = one stop per turn holds where the walk hooks are on; set and the Stop hook each ask
 *        which stop, if any, this turn already holds
 */
export const getOneWalkStopOfTurn = (input: {
  walk: Walk;
  turn: number;
}): WalkStop | null =>
  input.walk.stops.find((stop) => stop.turn === input.turn) ?? null;
