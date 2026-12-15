import { asReflectionSolidCount } from './asReflectionSolidCount';
import { REFLECT_RULES } from './REFLECT_RULES';
import type { Reflection } from './Reflection';

/**
 * .what = the next step a reflection owes: its name, the question, what came before, and the
 *         command that answers it
 * .why = open, get, and the Stop hook all hand the caller the same next step, so the three
 *        never disagree; a closed reflection owes naught
 */
export const asReflectionOwedStep = (input: {
  reflection: Reflection;
}): { step: string; question: string; prior: string[]; cmd: string } | null => {
  const { reflection } = input;
  if (reflection.closedAt) return null;

  // a depth is owed: ask its question, with the last answer to climb above
  if (reflection.depths.length < REFLECT_RULES.depths) {
    const n = reflection.depths.length + 1;
    const depthPrior = reflection.depths.at(-1);
    return {
      step: `depth ${n}`,
      question: REFLECT_RULES.questionsOfDepth[n - 1]!,
      prior: depthPrior
        ? [
            `depth ${depthPrior.n} answered: ${depthPrior.why}`,
            `climb one cause above the depth ${depthPrior.n} answer.`,
          ]
        : [],
      cmd: `rhx learn.via.reflect set --slug ${reflection.slug} --depth ${n} --why '<answer>' --skepticized '<strongest case against it, then the revision>'`,
    };
  }

  // a wide is owed: ask for a fix unlike the ones so far, with them in view
  if (reflection.wides.length < REFLECT_RULES.wides) {
    const k = reflection.wides.length + 1;
    const solidNeed =
      REFLECT_RULES.solidMin - asReflectionSolidCount({ reflection });
    const solidNote =
      solidNeed > 0
        ? `${solidNeed} more solid needed of the ${REFLECT_RULES.wides - reflection.wides.length} left (${REFLECT_RULES.solidMin}+ solid, since a mechanism holds where a reminder fades).`
        : 'the solid floor is met.';
    return {
      step: `wide ${k}`,
      question: `wide ${k} of ${REFLECT_RULES.wides}: one fix of a kind unlike the fixes so far. solid = a mechanism refuses or fires (a hook, a verb check, a timer); fluid = a brain walks it (a brief). name the seat or repo that lands it. ${solidNote}`,
      prior: reflection.wides.map(
        (wide) => `wide ${wide.k} (${wide.kind}): ${wide.fix}`,
      ),
      cmd: `rhx learn.via.reflect set --slug ${reflection.slug} --wide ${k} --fix '<the fix>' --kind solid|fluid --owner '<seat or repo>'`,
    };
  }

  // whole: the close is owed
  return {
    step: 'close',
    question:
      'the reflection is whole. close it: append it to the reflection file, so the lesson outlives the session.',
    prior: [],
    cmd: `rhx learn.via.reflect close --slug ${reflection.slug}${reflection.file ? '' : " --file '<reflection md>'"}`,
  };
};
