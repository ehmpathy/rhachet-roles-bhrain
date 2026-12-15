import type { WalkStop } from './Walk';

/**
 * .what = whether this turn already holds its one stop, so a second must wait
 * .why = the gate holds only where the walk hooks are on: only the Stop hook moves the turn, so
 *        where they are off (a walk opened by hand) the gate would wedge the walk after one stop
 */
export const isWalkTurnSpent = (input: {
  stopOfTurn: WalkStop | null;
  isHooksOn: boolean;
}): boolean => input.stopOfTurn !== null && input.isHooksOn;
