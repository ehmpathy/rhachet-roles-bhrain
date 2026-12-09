import { execFileSync } from 'child_process';

/**
 * .what = the human's name as this machine's git identity holds it, in each form it is written
 * .why = a redaction can only cut a name it knows; the git identity is the one record of the
 *        human's name on the machine, and a handle is often the name joined
 *
 * .note = a name of two parts yields the whole name, the joined form, and each part of 4+ chars
 * .note = an unset name (git exits 1) yields none; any other fault surfaces
 */
export const getAllHumanNamesOfGit = (input: { cwd: string }): string[] => {
  const name = getOneGitConfigValue({ key: 'user.name', cwd: input.cwd });
  if (!name) return [];
  const parts = name.split(/\s+/).filter((part) => part.length >= 4);
  return [...new Set([name, name.replace(/\s+/g, ''), ...parts])];
};

/**
 * .what = one git config value, or null when it is unset
 */
const getOneGitConfigValue = (input: {
  key: string;
  cwd: string;
}): string | null => {
  try {
    const value = execFileSync('git', ['config', input.key], {
      cwd: input.cwd,
      stdio: ['ignore', 'pipe', 'ignore'],
    })
      .toString('utf8')
      .trim();
    return value || null;
  } catch (error) {
    if (error instanceof Error && 'status' in error && error.status === 1)
      return null;
    throw error;
  }
};
