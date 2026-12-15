/**
 * .what = the blank lines a section owes before it is appended to a file's text
 * .why = an appended section must sit one blank line below what came before, whatever the
 *        file ends with: empty or a blank line → naught, one newline → one more, else two
 */
export const asLearnSectionSeparator = (input: { before: string }): string => {
  if (input.before.length === 0 || input.before.endsWith('\n\n')) return '';
  if (input.before.endsWith('\n')) return '\n';
  return '\n\n';
};
