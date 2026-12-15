import { asReflectionSolidCount } from './asReflectionSolidCount';
import { REFLECT_RULES } from './REFLECT_RULES';
import type { Reflection } from './Reflection';

/**
 * .what = whether a reflection holds every depth, every wide, and the solid floor
 * .why = close refuses a reflection that is not whole, and get names the state
 */
export const isReflectionWhole = (input: {
  reflection: Reflection;
}): boolean => {
  if (input.reflection.depths.length !== REFLECT_RULES.depths) return false;
  if (input.reflection.wides.length !== REFLECT_RULES.wides) return false;
  return asReflectionSolidCount(input) >= REFLECT_RULES.solidMin;
};
