/**
 * .what = the stderr lines of a learner refusal, in the qualified header form
 * .why = every learner skill renders a refusal the same way — the qualified header, then its
 *        leaves, then its fix — so one render keeps them from drift
 *        (rule.require.qualified-error-headers, rule.forbid.duplicate-format-tree-operations)
 */
export const asLearnerRefusalLines = (input: {
  skill: string;
  error: { message: string; metadata?: unknown }; // a ConstraintError, of any metadata shape
}): string[] => {
  // read the parts the refusal carries; a foreign ConstraintError falls back to its message
  // .note = a cast at the helpful-errors boundary: its metadata is untyped. every field is
  //         optional and each read below falls back, so a foreign shape degrades to the message.
  //         removal path: a typed metadata generic on ConstraintError
  const metadata = (input.error.metadata ?? {}) as {
    reason?: string;
    leaves?: string[];
    fix?: string | null;
  };
  // helpful-errors heads its own message with the qualified header; strip it, or it doubles
  const reason =
    metadata.reason ??
    input.error.message.split('\n')[0]!.replace(/^✋ ConstraintError: /, '');
  const leaves = metadata.leaves ?? [];
  const fix = metadata.fix ?? null;

  // the header, each leaf, and the fix as the last branch
  return [
    `✋ ConstraintError: ${input.skill}: ${reason}`,
    ...leaves.map(
      (leaf, index) =>
        `   ${index === leaves.length - 1 && !fix ? '└─' : '├─'} ${leaf}`,
    ),
    ...(fix ? [`   └─ fix: ${fix}`] : []),
  ];
};
