import type { Reflection } from './Reflection';

/**
 * .what = the count of solid fixes a reflection holds
 * .why = a reflection closes only with REFLECT_RULES.solidMin solid fixes; state, the close
 *        refusal, and the whole check each read the same count
 */
export const asReflectionSolidCount = (input: {
  reflection: Reflection;
}): number =>
  input.reflection.wides.filter((wide) => wide.kind === 'solid').length;
