import * as path from 'node:path';

/**
 * .what = a path cite: a repo-relative file path with an extension, an optional `:line` after it
 */
const PATTERN_CITE_PATH =
  /(?:^|[\s`'"(])((?:\.?[\w@=-][\w.@=-]*\/)+[\w.@=-]+\.[a-z0-9]+)(?::\d+(?:-\d+)?)?/gi;

/**
 * .what = a record cite: `(record: $slug)`
 */
const PATTERN_CITE_RECORD = /\(record:\s*([\w.-]+)\)/g;

/**
 * .what = a cite with any `./` at its front cut, so it reads the same as `path.relative` writes it
 */
const asCiteRelative = (input: { cite: string }): string =>
  input.cite.replace(/^(?:\.\/)+/, '');

/**
 * .what = the cited files a judge reads, and the path cites it could not
 * .why = a cites glob names which files may ride the prompt; a file rides only where the judged
 *        text cites it, by a path or by `(record: $slug)` (fulcrum F004). a path cite no glob
 *        matched is named, never dropped in silence (vision case 30)
 *
 * .note = `matched` is absolute (the glob read); cites are repo-relative, read against `cwd`
 * .note = a record cite names no path, so it is matched by file name; an absent record is no
 *         basis at all, and loads naught — it is the record check's to report, never this one
 */
export const asInstinctCitesOfText = (input: {
  text: string;
  cwd: string;
  matched: string[];
}): { inGlob: string[]; outGlob: string[] } => {
  const matchedByRelative = new Map(
    input.matched.map((file) => [path.relative(input.cwd, file), file]),
  );

  // the path cites, each once, in the order they first appear
  const pathsCited = [
    ...new Set(
      [...input.text.matchAll(PATTERN_CITE_PATH)].map((match) =>
        asCiteRelative({ cite: match[1] ?? '' }),
      ),
    ),
  ].filter((cite) => cite.length > 0);

  // the record cites, as the file name each record is kept under
  const recordNames = [
    ...new Set(
      [...input.text.matchAll(PATTERN_CITE_RECORD)].map(
        (match) => `inventory.of=skepticism.case=${match[1] ?? ''}.md`,
      ),
    ),
  ];

  const inGlobOfPaths = pathsCited.flatMap((cite) => {
    const file = matchedByRelative.get(cite);
    return file === undefined ? [] : [file];
  });
  const inGlobOfRecords = input.matched.filter((file) =>
    recordNames.includes(path.basename(file)),
  );
  const outGlob = pathsCited.filter((cite) => !matchedByRelative.has(cite));

  return {
    inGlob: [...new Set([...inGlobOfPaths, ...inGlobOfRecords])].sort(),
    outGlob,
  };
};
