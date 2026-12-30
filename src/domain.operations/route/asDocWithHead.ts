/**
 * .what = the keys at the head of a route doc, each with its value; null where the value is blank
 * .note = a key the head never names is `undefined`
 */
export type DocHead = Record<string, string | null | undefined>;

/**
 * .what = parts a route doc into its head and its body: the head is the `key: value` lines
 *         between a first line `---` and the next `---`
 * .why = a cascade and a fulcrum each carry the few facts a command reads at their head, and
 *        the words a human reads below it
 *
 * .note = total: a doc with no head, or one never shut, is all body. so a doc written before
 *         heads existed reads as one that says naught, never as a fault
 * .note = a line parser, not a yaml one: each value is one line of words, and a driver writes
 *         `no. the audit reads both: old and new`, which yaml refuses
 */
export const asDocWithHead = (input: {
  text: string;
}): { head: DocHead; body: string } => {
  const lines = input.text.split('\n');
  const shutAt = lines.findIndex(
    (line, index) => index > 0 && line.trim() === '---',
  );
  if (lines[0]?.trim() !== '---' || shutAt === -1)
    return { head: {}, body: input.text };

  const head: DocHead = {};
  for (const line of lines.slice(1, shutAt)) {
    const matched = line.match(/^([A-Za-z][\w-]*)\s*:(.*)$/);
    if (matched?.[1]) head[matched[1]] = asHeadValue({ raw: matched[2] ?? '' });
  }
  return { head, body: lines.slice(shutAt + 1).join('\n') };
};

/**
 * .what = one head value: its comment and its quotes gone; null where it is blank, `~`, or `null`
 * .why = the templates a driver copies carry a comment beside each value, and it is not the value
 */
const asHeadValue = (input: { raw: string }): string | null => {
  const value = input.raw
    .replace(/(^|\s)#.*$/, '')
    .trim()
    .replace(/^(["'])(.*)\1$/, '$2');
  return ['', '~', 'null'].includes(value) ? null : value;
};
