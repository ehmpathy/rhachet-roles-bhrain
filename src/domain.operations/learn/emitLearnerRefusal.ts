import { asLearnerRefusalLines } from './asLearnerRefusalLines';

/**
 * .what = print a learner refusal to stderr, in the qualified header form
 * .why = a caller must fix it, so it is a ConstraintError, exit 2, with its leaves and fix, on
 *        stderr (rule.require.qualified-error-headers, rule.forbid.stdout-on-exit-errors). one
 *        sink beside the one render keeps every cli from a copy of it
 */
export const emitLearnerRefusal = (input: {
  skill: string;
  error: { message: string; metadata?: unknown };
}): void => asLearnerRefusalLines(input).forEach((line) => console.error(line));
