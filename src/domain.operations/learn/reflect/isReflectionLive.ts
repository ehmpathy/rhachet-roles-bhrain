import { REFLECT_RULES } from './REFLECT_RULES';
import type { Reflection } from './Reflection';

/**
 * .what = whether a reflection is live: open, and still under the stall cap
 * .why = a reflection lifted past the cap goes dormant: the Stop hook neither weighs nor blocks
 *        for it, and the walk does not wait on it. a record resets its stalls, which revives it
 */
export const isReflectionLive = (input: { reflection: Reflection }): boolean =>
  !input.reflection.closedAt &&
  input.reflection.stalls <= REFLECT_RULES.stallsMax;
