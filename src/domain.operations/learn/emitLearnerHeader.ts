import { asLearnerHeaderLines } from './asLearnerHeaderLines';

/**
 * .what = print the learner header to stdout: the vibe line, then the command echo
 * .why = every learner cli opens its output this way; one sink beside the one render keeps a
 *        sixth cli from a copy of either (rule.forbid.duplicate-format-tree-operations)
 */
export const emitLearnerHeader = (input: {
  vibe: string;
  command: string;
}): void => asLearnerHeaderLines(input).forEach((line) => console.log(line));
