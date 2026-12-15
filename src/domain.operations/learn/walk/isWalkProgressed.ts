import type { Walk } from './Walk';

/**
 * .what = whether a walk recorded a stop in a given turn
 * .why = the Stop hook counts a turn with no stop as one more stall, and resets on a record
 */
export const isWalkProgressed = (input: {
  walk: Walk;
  turn: number;
}): boolean => input.walk.stops.some((stop) => stop.turn === input.turn);
