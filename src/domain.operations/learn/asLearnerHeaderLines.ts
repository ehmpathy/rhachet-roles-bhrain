/**
 * .what = the two-line header every learner skill opens with: the owl and its vibe, a blank,
 *         then the scroll and the command
 * .why = every face of the learner opens the same way; one render keeps the faces from drift
 *        (rule.require.single-source-of-truth-for-render, rule.forbid.duplicate-format-tree-operations)
 */
export const asLearnerHeaderLines = (input: {
  vibe: string;
  command: string;
}): string[] => [`🦉 ${input.vibe}`, '', `📜 ${input.command}`];
