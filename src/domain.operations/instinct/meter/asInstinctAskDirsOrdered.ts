import { isLogDirName } from '@src/domain.operations/review/isLogDirName';

import * as path from 'node:path';

/**
 * .what = the ask dirs of a trail, oldest first, from the names its root holds
 * .why = only a log dir name is an ask; the name leads with its mint stamp, so a name sort is
 *        the clock order
 */
export const asInstinctAskDirsOrdered = (input: {
  names: string[];
  root: string;
}): string[] =>
  input.names
    .filter((name) => isLogDirName({ name }))
    .sort()
    .map((name) => path.join(input.root, name));
