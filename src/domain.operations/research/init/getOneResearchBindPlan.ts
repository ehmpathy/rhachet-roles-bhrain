import { execSync } from 'child_process';
import { existsSync, realpathSync } from 'fs';
import { BadRequestError } from 'helpful-errors';
import * as path from 'path';

import { enumFilesFromGlob } from '@src/utils/enumFilesFromGlob';
import { sanitizeBranchName } from '@src/utils/git/sanitizeBranchName';

/**
 * .what = resolves a path through every symlink in it, even where its tail does not exist yet
 * .why = git names its root by the physical path, and the research dir may not be laid yet when
 *        the bind is planned. the longest extant ancestor resolves; the rest rides along as typed
 */
const asPathPhysical = (input: { path: string }): string => {
  const parent = path.dirname(input.path);
  if (existsSync(input.path)) return realpathSync(input.path);
  if (parent === input.path) return input.path;
  return path.join(asPathPhysical({ path: parent }), path.basename(input.path));
};

/**
 * .what = the branches research may never bind to
 */
const BRANCHES_PROTECTED = ['main', 'master'];

/**
 * .what = locates the git root that holds a dir, or refuses when the dir is not in a git repo
 * .why = every later git call and glob runs from the git root, never from a subdir
 *        (rule.forbid.cwd-outside-gitroot); this one call is the only way to learn which root.
 *        a bare `git rev-parse` outside a repo throws a plain error, which the cli would print as
 *        a raw stack; a caller who ran init in the wrong dir needs a refusal that names the fix
 */
const getOneGitRoot = (input: {
  cwd: string;
  researchName: string;
}): string => {
  // a dir that does not exist cannot hold a repo; git would die with a bare spawn ENOENT
  if (!existsSync(input.cwd))
    throw new BadRequestError('the target dir does not exist', {
      dir: input.cwd,
      fix: 'create the dir first, or name a dir that exists:',
      run: [`mkdir -p '${path.relative(process.cwd(), input.cwd)}'`],
    });

  try {
    return execSync('git rev-parse --show-toplevel', {
      cwd: input.cwd,
      stdio: ['ignore', 'pipe', 'pipe'],
    })
      .toString()
      .trim();
  } catch (error) {
    if (!(error instanceof Error)) throw error;
    if (!/not a git repository/i.test(error.message)) throw error;
    throw new BadRequestError(
      'research binds to a branch, and this dir is not a git repo',
      {
        dir: input.cwd,
        fix: 'run it inside a git repo, on a branch of its own, for example:',
        run: ['git init', `git checkout -b research/${input.researchName}`],
      },
    );
  }
};

/**
 * .what = reads the branch HEAD points at, or refuses a detached HEAD
 * .why = `symbolic-ref` names the branch even before its first commit, where
 *        `rev-parse --abbrev-ref HEAD` dies on an unborn HEAD. a detached HEAD has no branch to
 *        bind to, and `rev-parse` would name it `HEAD`, a flag no later lookup could match
 */
const getOneBranchCurrent = (input: {
  gitRoot: string;
  researchName: string;
}): string => {
  try {
    return execSync('git symbolic-ref --short HEAD', {
      cwd: input.gitRoot,
      stdio: ['ignore', 'pipe', 'pipe'],
    })
      .toString()
      .trim();
  } catch (error) {
    if (!(error instanceof Error)) throw error;
    if (!/not a symbolic ref/i.test(error.message)) throw error;
    throw new BadRequestError(
      'research binds to a branch, and HEAD is detached',
      {
        fix: 'checkout a branch of its own first:',
        run: [`git checkout -b research/${input.researchName}`],
      },
    );
  }
};

/**
 * .what = decides whether a research dir may bind to the current branch, before any write
 * .why = init lays the research dir and its stones, then binds. a refusal that fires after the
 *        lay leaves a stray, unbound dir behind. so every refusal is decided here, first, and the
 *        lay runs only once the bind is known to land
 */
export const getOneResearchBindPlan = async (input: {
  researchDir: string;
  cwd: string;
}): Promise<{
  branch: string;
  branchFlat: string;
  researchName: string;
  flagPathFound: string | null;
}> => {
  // name the research, so each refusal's fix names a branch the human can paste
  const researchName = path
    .basename(input.researchDir)
    .replace(/^v\d{4}_\d{2}_\d{2}\./, '');

  // locate the git root; refuse a dir outside a repo
  const gitRoot = getOneGitRoot({ cwd: input.cwd, researchName });

  // read the branch, from the git root
  const branch = getOneBranchCurrent({ gitRoot, researchName });

  // the target resolves through realpath, as git's root does, so a symlinked --dir still
  // matches a bind laid through its physical path
  const researchAbsolute = asPathPhysical({
    path: path.resolve(input.cwd, input.researchDir),
  });

  // refuse a protected branch
  if (BRANCHES_PROTECTED.includes(branch))
    throw new BadRequestError('cannot bind research on protected branch', {
      branch,
      fix: 'checkout a branch of its own first:',
      run: [`git checkout -b research/${researchName}`],
    });

  // name the flag by the branch
  const branchFlat = sanitizeBranchName({ branch });

  // find a flag this branch already holds, anywhere in the repo (temp dirs from tests excluded)
  const flagFilesFound = await enumFilesFromGlob({
    glob: `**/.research/**/.bind/${branchFlat}.*.flag`,
    cwd: gitRoot,
    dot: true,
    ignore: ['**/.temp/**', '**/node_modules/**'],
  });
  const flagPathMatched = flagFilesFound[0] ?? null;
  if (!flagPathMatched)
    return { branch, branchFlat, researchName, flagPathFound: null };

  // the glob also reaches a flag through a symlinked dir; resolve it, as the target was, so one
  // research read through two paths still compares equal
  const flagPathFound = realpathSync(path.resolve(gitRoot, flagPathMatched));

  // the same research already bound → the bind is a no-op
  const researchDirFound =
    path.relative(gitRoot, path.dirname(path.dirname(flagPathFound))) || '.';
  const researchRelative = path.relative(gitRoot, researchAbsolute) || '.';
  if (researchDirFound === researchRelative)
    return { branch, branchFlat, researchName, flagPathFound };

  // a different research already bound → refuse, and name both ways out
  throw new BadRequestError(
    `this branch is already bound to ${researchDirFound}`,
    {
      branch,
      researchBound: researchDirFound,
      researchRequested: researchRelative,
      fix: 'one research per branch. checkout a branch of its own, or unbind the prior one:',
      // each command pastes as is, from where the human stands
      run: [
        `git checkout -b research/${researchName}`,
        `rhx rmsafe '${path.relative(process.cwd(), flagPathFound)}'`,
      ],
    },
  );
};
