/**
 * .what = what a driver wrote after `<key>:` in a stretch of text; null where no line names the key
 * .why = an answer is one line under a title (`- reachable: yes. the cut (cancelLesson.ts:18)`),
 *        so it is read by its key, bullet or none, bold or not
 *
 * .note = a line that wraps is read whole: each indented line below it that opens no bullet
 *         of its own belongs to it
 */
export const asLineValue = (input: {
  text: string;
  key: string;
}): string | null => {
  const lines = input.text.split(/\r?\n/);
  const opener = new RegExp(
    `^\\s*(?:[-*+]\\s+)?[*_\`]*${input.key}[*_\`]*\\s*:[*_]*\\s*(.*)$`,
    'i',
  );
  const at = lines.findIndex((line) => opener.test(line));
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
