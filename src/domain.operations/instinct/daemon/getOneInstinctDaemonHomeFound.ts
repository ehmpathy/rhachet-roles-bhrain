import { existsSync } from 'node:fs';

/**
 * .what = whether the daemon still stands where it was spawned: its cwd and its own code
 * .why = the daemon serves every repo on the machine, yet it runs from the worktree of the seat
 *        that first pressed it; once that worktree is removed, every brain ask faults (the brain
 *        resolves its binary from the cwd) and the faults read as a dead login. a daemon whose
 *        home is gone exits, and the next press spawns a fresh one from a live seat
 *
 * .note = `process.cwd()` throws on a removed dir on some hosts and returns the stale path on
 *         others, so both are read as gone
 */
export const getOneInstinctDaemonHomeFound = (input: {
  codeFile: string;
}): boolean => {
  const cwd = (() => {
    try {
      return process.cwd();
    } catch {
      return null; // a removed cwd: the one fault this read exists to catch
    }
  })();
  if (cwd === null) return false;
  return existsSync(cwd) && existsSync(input.codeFile);
};
