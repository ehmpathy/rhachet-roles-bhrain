/**
 * .what = how much text a quoted head carries, and how much of it leads the match
 * .why = a head is read by eye; the words around the match are what a reader judges
 */
const HEAD_CHARS = 280;
const HEAD_LEAD_CHARS = 80;

/**
 * .what = a passage collapsed to one line, cut to a head that leads into the char at `at`
 * .why = a report quotes a passage by eye; a whole message would bury the match
 */
export const asTextHead = (input: { text: string; at: number }): string => {
  const since = Math.max(0, input.at - HEAD_LEAD_CHARS);
  const cut = input.text.slice(since, since + HEAD_CHARS);
  const line = cut.replace(/\s+/g, ' ').trim();
  const lead = since > 0 ? '…' : '';
  const tail = since + HEAD_CHARS < input.text.length ? '…' : '';
  return `${lead}${line}${tail}`;
};
