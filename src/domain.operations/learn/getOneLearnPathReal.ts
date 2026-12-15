import * as fs from 'node:fs';
import * as path from 'node:path';

/**
 * .what = the real path of a file that may not exist yet: its nearest extant ancestor's
 *         realpath, with the absent tail joined back on
 * .why = a lexical check reads `docs/link/x.md` as inside the repo even where `docs/link` is a
 *        symlink to `/etc`; the containment check must judge where the write would land
 */
export const getOneLearnPathReal = (input: { file: string }): string => {
  const absolute = path.join(input.file); // join collapses `..` and `.` segments
  const tail: string[] = [];
  let cursor = absolute; // .note = deliberate mutation — a walk up the ancestors
  while (!fs.existsSync(cursor)) {
    const parent = path.dirname(cursor);
    if (parent === cursor) return absolute;
    tail.unshift(path.basename(cursor));
    cursor = parent;
  }
  return path.join(fs.realpathSync(cursor), ...tail);
};
