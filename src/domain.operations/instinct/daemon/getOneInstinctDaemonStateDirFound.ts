import { existsSync } from 'node:fs';

/**
 * .what = whether the daemon's state dir is still on disk
 * .why = a human who removes the dir means stop; the loop reads this once per tick and exits on false
 */
export const getOneInstinctDaemonStateDirFound = (input: {
  dir: string;
}): boolean => existsSync(input.dir);
