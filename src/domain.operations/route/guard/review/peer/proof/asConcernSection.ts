/**
 * .what = the part of a `.taken` that answers one concern: what sits under `## blocker.1`
 * .why = one `.taken` answers every concern of a reviewer, so each answer is found by the same
 *        ordinal `--about` takes
 *
 * .note = null where no title names the concern. a title may say more after it
 *         (`## blocker.1 — the cut`), and `## blocker.10` never answers for `blocker.1`
 * .note = a title of any depth is read, since a driver writes `# blocker.1` as readily. the
 *         section runs to the next title at that depth or above
 */
export const asConcernSection = (input: {
  text: string;
  about: string;
}): string | null => {
  const lines = input.text.split(/\r?\n/);
  const title = new RegExp(
    `^(#{1,6})\\s+[\`*]*${input.about.replace('.', '\\.')}(?![\\w])`,
    'i',
  );
  const start = lines.findIndex((line) => title.test(line));
  if (start === -1) return null;

  const depth = lines[start]!.match(title)![1]!.length;
  const after = lines.slice(start + 1);
  const end = after.findIndex((line) => {
    const marks = line.match(/^(#{1,6})\s/)?.[1];
    return marks !== undefined && marks.length <= depth;
  });
  return (end === -1 ? after : after.slice(0, end)).join('\n');
};
