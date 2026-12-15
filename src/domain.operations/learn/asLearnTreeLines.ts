/**
 * .what = lines as tree branches under one indent: `├─` for each, `└─` for the last
 * .why = a learner render hangs a list of lines as the last branches of a tree, and the glyph
 *        of the last row must follow the list's length, never a hand-typed index
 */
export const asLearnTreeLines = (input: {
  lines: readonly string[];
  indent: string;
}): string[] =>
  input.lines.map(
    (line, index) =>
      `${input.indent}${index === input.lines.length - 1 ? '└─' : '├─'} ${line}`,
  );
