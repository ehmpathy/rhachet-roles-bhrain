import { getOneReflectionRecordOfTurn } from './getOneReflectionRecordOfTurn';
import type { Reflection } from './Reflection';

/**
 * .what = each open reflection with its stall count moved for the turn that just ended
 * .why = a stop with no record in its turn is one more stall; a record resets the count to 0
 */
export const asReflectionsWeighed = (input: {
  reflections: Reflection[];
  turn: number;
}): Reflection[] =>
  input.reflections.map((reflection) => ({
    ...reflection,
    stalls:
      getOneReflectionRecordOfTurn({ reflection, turn: input.turn }) !== null
        ? 0
        : reflection.stalls + 1,
  }));
