import { asReflectionSolidCount } from './asReflectionSolidCount';
import { REFLECT_RULES } from './REFLECT_RULES';
import type { Reflection } from './Reflection';

/**
 * .what = the steps a reflection still owes before it may close; empty once whole
 * .why = a reflection closes whole, and the close refusal names each step still owed
 */
export const getAllReflectionStepsOwedBeforeClose = (input: {
  reflection: Reflection;
}): string[] => {
  const { reflection } = input;
  const solid = asReflectionSolidCount({ reflection });
  const isDeepShort = reflection.depths.length < REFLECT_RULES.depths;
  const isWideShort = reflection.wides.length < REFLECT_RULES.wides;
  const isSolidShort = !isWideShort && solid < REFLECT_RULES.solidMin;
  return [
    ...(isDeepShort
      ? [`depths ${reflection.depths.length + 1}..${REFLECT_RULES.depths}`]
      : []),
    ...(isWideShort
      ? [`wides ${reflection.wides.length + 1}..${REFLECT_RULES.wides}`]
      : []),
    ...(isSolidShort
      ? [`solid fixes: ${solid} of the ${REFLECT_RULES.solidMin} needed`]
      : []),
  ];
};
