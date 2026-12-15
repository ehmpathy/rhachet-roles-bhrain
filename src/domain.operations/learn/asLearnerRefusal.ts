import { ConstraintError } from 'helpful-errors';

/**
 * .what = a refusal a learner skill throws when its caller must fix the call, exit 2
 * .why = the reason, its leaves, and its fix ride as metadata, so `asLearnerRefusalLines`
 *        renders them without a parse of the message; one shape for every learner skill
 */
export const asLearnerRefusal = (input: {
  skill: string;
  reason: string;
  leaves: string[];
  fix: string | null;
}) =>
  new ConstraintError(`${input.skill}: ${input.reason}`, {
    reason: input.reason,
    leaves: input.leaves,
    fix: input.fix,
  });
