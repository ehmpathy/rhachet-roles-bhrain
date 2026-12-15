/**
 * .what = the tree lines of the step a learner skill owes next, as the last branch of a tree
 * .why = reflect and walk each name the next owed step the same way — the step, its question,
 *        any prior records to read, then the command that records it — so one render keeps the
 *        two from drift (rule.forbid.duplicate-format-tree-operations)
 */
export const asLearnerOwedStepLines = (input: {
  step: string;
  question: string;
  prior: string[];
  cmd: string;
}): string[] => [
  `   └─ owed: ${input.step}`,
  `      ├─ ask: ${input.question}`,
  ...input.prior.map((line) => `      ├─ ${line}`),
  `      └─ run: ${input.cmd}`,
];
