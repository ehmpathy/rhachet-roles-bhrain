/**
 * .what = the treestruct leaves of a concern list: each quoted claim, its concern beneath it
 * .why = the result tree and the nudge both render concerns; one transformer holds the layout,
 *        so the two never drift (rule.forbid.duplicate-format-tree-operations)
 */
export const asInstinctConcernLeaves = (input: {
  concerns: { claim: string; concern: string }[];
  indent: string;
}): string[] =>
  input.concerns.flatMap((concern, index) => {
    const isLast = index === input.concerns.length - 1;
    return [
      `${input.indent}${isLast ? '└─' : '├─'} "${concern.claim}"`,
      `${input.indent}${isLast ? '   ' : '│  '}└─ ${concern.concern}`,
    ];
  });
