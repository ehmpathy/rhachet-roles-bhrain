import { asLearnIsoDate } from '../asLearnIsoDate';
import { WALK_RULES } from './WALK_RULES';
import type { Walk } from './Walk';

/**
 * .what = the state of a walk as one line: closed on a date, or open, with its stop count
 * .why = `get` names the state the same way the reflect skill does (asReflectionStateText);
 *        a date only, never a clock time
 */
export const asWalkStateText = (input: { walk: Walk }): string => {
  const status = input.walk.closedAt
    ? `closed ${asLearnIsoDate({ iso: input.walk.closedAt })}`
    : 'open';
  return `${status} · stops ${input.walk.stops.length}/${WALK_RULES.stops.length}`;
};
