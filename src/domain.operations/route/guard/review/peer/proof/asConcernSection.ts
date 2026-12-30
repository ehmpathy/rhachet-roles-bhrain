import { asTextWithoutFences } from './asTextWithoutFences';

/**
 * .what = the part of a `.taken` that answers one concern: what sits under `## blocker.1`
 * .why = one `.taken` answers every concern of a reviewer, so each answer is found by the same
 *        ordinal `--about` takes
 *
 * .note = null where no title names the concern. a title may say more after it
 *         (`## blocker.1 — the cut`), and `## blocker.10` never answers for `blocker.1`
 * .note = a title of any depth is read, since a driver writes `# blocker.1` as readily
 * .note = the section runs to the next title that names a concern, at that depth or above. a
 *         `[REPAIR]` quotes the file as it is now, and a `# comment` in what it quotes reads as a
 *         title: were any title the end, it would cut off the answers below the quote
 * .note = what sits in a code fence is cut ahead of the read. a quoted `## blocker.3` would else
 *         end this section, and lend its answers to that concern
 */
export const asConcernSection = (input: {
  text: string;
  about: string;
}): string | null => {
  const lines = asTextWithoutFences({ text: input.text }).split('\n');
  const start = lines.findIndex(
    (line) => asConcernTitle({ line })?.about === input.about,
  );
  if (start === -1) return null;

  const depth = asConcernTitle({ line: lines[start]! })!.depth;
  const after = lines.slice(start + 1);
  const end = after.findIndex((line) => {
    const title = asConcernTitle({ line });
    return title !== null && title.depth <= depth;
  });
  return (end === -1 ? after : after.slice(0, end)).join('\n');
};

/**
 * .what = the concern a title names, and how deep the title is; null where the line is no such title
 */
const asConcernTitle = (input: {
  line: string;
}): { about: string; depth: number } | null => {
  const matched = input.line.match(
    /^(#{1,6})\s+[`*]*((?:blocker|nitpick)\.\d+)(?!\w)/i,
  );
  if (!matched?.[1] || !matched[2]) return null;
  return { about: matched[2].toLowerCase(), depth: matched[1].length };
};
