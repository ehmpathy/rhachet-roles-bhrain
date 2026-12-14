import { readFile } from 'fs/promises';
import { MalfunctionError } from 'helpful-errors';
import { join } from 'path';

/**
 * .what = where the stop hold count of a repo lives
 * .why = one count per repo, shared by every stop check, so the cap holds across them
 */
export const asStopHoldStatePath = (input: { repoRoot: string }): string =>
  join(input.repoRoot, '.log/role=achiever/stop.holds.latest.json');

/**
 * .what = how many stops the checks held this turn
 * .why = a clone that cannot reach the named move must not loop; the cap reads this count
 *
 * .note = an absent file is zero holds; a file that is not a count halts, never reads as zero
 */
export const getStopHoldState = async (input: {
  repoRoot: string;
}): Promise<{ holds: number }> => {
  const path = asStopHoldStatePath({ repoRoot: input.repoRoot });
  const text = await readFile(path, 'utf-8').catch(
    (error: NodeJS.ErrnoException) => {
      if (error.code === 'ENOENT') return null;
      throw error;
    },
  );
  if (text === null) return { holds: 0 };
  const parsed: { holds?: unknown } = (() => {
    try {
      return JSON.parse(text);
    } catch (error) {
      if (!(error instanceof SyntaxError)) throw error;
      throw new MalfunctionError('stop hold state is not valid json', {
        path,
        hint: 'delete the file; the next talk resets the count',
      });
    }
  })();
  if (typeof parsed.holds !== 'number' || !Number.isInteger(parsed.holds))
    throw new MalfunctionError('stop hold state holds no integer count', {
      path,
      hint: 'delete the file; the next talk resets the count',
    });
  return { holds: parsed.holds };
};
