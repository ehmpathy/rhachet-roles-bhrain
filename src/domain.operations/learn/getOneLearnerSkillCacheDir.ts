import { execFileSync } from 'node:child_process';
import * as path from 'node:path';

/**
 * .what = the exit status git gives when the cwd is not inside a repo
 */
const STATUS_OF_GIT_NOT_A_REPO = 128;

/**
 * .what = whether an exec error is git's own "not a git repository" exit
 * .why = only that failure means "outside a repo"; a git binary absent (ENOENT), a permission
 *        fault, or any other spawn error is a real fault and must fail loud
 */
const isGitNotARepoError = (input: { error: unknown }): boolean =>
  input.error instanceof Error &&
  'status' in input.error &&
  input.error.status === STATUS_OF_GIT_NOT_A_REPO;

/**
 * .what = the git root of a cwd; the cwd itself outside a repo
 * .why = a seat may run a skill from any subdir; its state belongs to the tree, not the subdir
 */
const getOneGitRoot = (input: { cwd: string }): string => {
  try {
    return execFileSync('git', ['rev-parse', '--show-toplevel'], {
      cwd: input.cwd,
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'pipe'],
    }).trim();
  } catch (error) {
    if (!isGitNotARepoError({ error })) throw error;
    return input.cwd; // outside a git repo, the cwd is the only root there is
  }
};

/**
 * .what = the root of the tree, and the cache dir one learner skill keeps its state in
 * .why = every learner skill keeps its state under the one gitignored learner cache, by skill,
 *        so a reader computes a peer's path from its name
 * .note = the git root lookup is injected via context (default: git rev-parse), so the path
 *         rule is unit-testable with no repo on disk
 */
export const getOneLearnerSkillCacheDir = (
  input: {
    cwd: string;
    skill: string;
  },
  context: { getGitRoot: (input: { cwd: string }) => string } = {
    getGitRoot: getOneGitRoot,
  },
): { repoRoot: string; dir: string } => {
  const repoRoot = context.getGitRoot({ cwd: input.cwd });
  return {
    repoRoot,
    dir: path.join(
      repoRoot,
      '.agent/.cache/repo=bhrain/role=learner',
      `skill=${input.skill}`,
    ),
  };
};
