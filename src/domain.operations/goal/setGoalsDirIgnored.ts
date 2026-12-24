import * as fs from 'fs/promises';
import * as path from 'path';

export const ASKS_INVENTORY_FILENAME = 'asks.inventory.jsonl';

/**
 * .what = the line that ignores every file of a goals dir, its own `.gitignore` included
 */
export const GOALS_DIR_IGNORE_LINE = '*';

/**
 * .what = findserts a `.gitignore` in a goals dir that ignores the whole dir
 * .why = the dir holds the human's raw prompts, the goals drawn from them, and their status
 *        flags; none of it may reach git. a rule in the dir itself holds in any repo that
 *        enrolls the achiever, with no reliance on that repo's root `.gitignore`
 * .note = idempotent: an extant line is left as is; a `.gitignore` without it gains it
 * .note = a file git already tracks stays tracked; the rule binds each new file
 */
export const setGoalsDirIgnored = async (input: {
  scopeDir: string;
}): Promise<{ gitignorePath: string }> => {
  // read the dir's gitignore, if one exists
  const gitignorePath = path.join(input.scopeDir, '.gitignore');
  const contentBefore = await fs
    .readFile(gitignorePath, 'utf-8')
    .catch((error: NodeJS.ErrnoException) => {
      if (error.code === 'ENOENT') return null;
      throw error;
    });

  // skip if the whole dir is already ignored
  const linesBefore = (contentBefore ?? '')
    .split('\n')
    .map((line) => line.trim());
  if (linesBefore.includes(GOALS_DIR_IGNORE_LINE)) return { gitignorePath };

  // append the whole-dir line, on a line of its own
  const separator = contentBefore && !contentBefore.endsWith('\n') ? '\n' : '';
  await fs.mkdir(input.scopeDir, { recursive: true });
  await fs.appendFile(gitignorePath, `${separator}${GOALS_DIR_IGNORE_LINE}\n`);
  return { gitignorePath };
};
