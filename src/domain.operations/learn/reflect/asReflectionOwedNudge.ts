import { REFLECT_RULES } from './REFLECT_RULES';
import type { Reflection } from './Reflection';

/**
 * .what = the one-line nudge the Stop hook leads with, worded for the step owed
 * .why = a hold owed at depth 1 has no answer to go deeper on, and a wide or a close is no
 *        depth at all; one nudge per kind of step keeps each hold true to what it asks
 */
export const asReflectionOwedNudge = (input: {
  reflection: Reflection;
}): string => {
  const { reflection } = input;

  // the first depth: no answer yet to climb above
  if (!reflection.depths.length)
    return 'answer why1 first; each set prints the next question.';

  // a later depth: climb one cause above the last answer
  if (reflection.depths.length < REFLECT_RULES.depths)
    return 'go deeper on the last answer; each set prints the one after it.';

  // a wide: one more fix, unlike the fixes so far
  if (reflection.wides.length < REFLECT_RULES.wides)
    return 'name one more fix, unlike the fixes so far; each set prints the one after it.';

  // whole: only the close is left
  return 'the reflection is whole; close it, so the lesson outlives the session.';
};
