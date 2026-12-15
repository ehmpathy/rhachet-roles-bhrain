import { asReflectionSolidCount } from './asReflectionSolidCount';
import { isReflectionLive } from './isReflectionLive';
import { isReflectionWhole } from './isReflectionWhole';
import { REFLECT_RULES } from './REFLECT_RULES';
import type { Reflection } from './Reflection';

/**
 * .what = the status of a reflection: closed, whole with its close owed, dormant, or open
 * .why = closed is checked first, since a closed reflection is also whole; the order names the
 *        furthest state it reached. a reflection past the stall cap reads dormant, so a seat
 *        sees the Stop hook no longer guards it, and how to wake it
 */
const asStatus = (input: { reflection: Reflection }): string => {
  if (input.reflection.closedAt) return 'closed';
  if (isReflectionWhole(input)) return 'whole, close owed';
  if (!isReflectionLive(input))
    return 'dormant (the hook sleeps; a set revives it)';
  return 'open';
};

/**
 * .what = the one-line state of a reflection: status, deep, wide, and solid counts
 * .why = `open` and `get` show the same state line, so the two never disagree
 */
export const asReflectionStateText = (input: {
  reflection: Reflection;
}): string =>
  `${asStatus(input)} · deep ${input.reflection.depths.length}/${REFLECT_RULES.depths} · wide ${input.reflection.wides.length}/${REFLECT_RULES.wides} · solid ${asReflectionSolidCount(input)} (${REFLECT_RULES.solidMin}+ needed)`;
