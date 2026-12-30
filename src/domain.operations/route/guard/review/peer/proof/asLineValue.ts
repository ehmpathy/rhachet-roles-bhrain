/**
 * .what = what a driver wrote after `<key>:` in a stretch of text; null where no line names the key
 * .why = an answer is one line under a title (`- reachable: yes. the cut (cancelLesson.ts:18)`),
 *        so it is read by its key, bullet or none, bold or not
 *
 * .note = a line that wraps is read whole: each indented line below it that opens no bullet
 *         of its own belongs to it
 * .note = a `[REPAIR]` quotes the file as it is now, and a line it quotes can open with the same
 *         key. a quote is no answer: what sits in a code fence is passed by, and of the lines left
 *         the last is read, since the quote comes first and the answers below it
 */
export const asLineValue = (input: {
  text: string;
  key: string;
}): string | null => {
  const lines = asTextWithoutFences({ text: input.text }).split('\n');
  const opener = new RegExp(
    `^\\s*(?:[-*+]\\s+)?[*_\`]*${input.key}[*_\`]*\\s*:[*_]*\\s*(.*)$`,
    'i',
  );
  const at = lines.reduce(
    (last, line, index) => (opener.test(line) ? index : last),
    -1,
  );
  if (at === -1) return null;

  const after = lines.slice(at + 1);
  const wrapEnd = after.findIndex(
    (line) => !/^\s+\S/.test(line) || /^\s*[-*+]\s/.test(line),
  );
  const wrapped = wrapEnd === -1 ? after : after.slice(0, wrapEnd);
  return [lines[at]!.match(opener)?.[1] ?? '', ...wrapped]
    .flatMap((part) => part.trim() || [])
    .join(' ');
};

/**
 * .what = the text with each closed code fence cut out, its marks and all between them
 * .note = a fence never shut is left as it is, or it would hide every answer below it
 */
const asTextWithoutFences = (input: { text: string }): string =>
  input.text.replace(
    /^[ \t]*(`{3,}|~{3,})[^\n`]*\n(?:.*\n)*?[ \t]*\1[`~]*[ \t]*(?:\n|$)/gm,
    '',
  );
