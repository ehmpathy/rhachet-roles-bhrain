import { existsSync } from 'fs';
import * as path from 'path';

/**
 * .what = where the term hook's opt-in state lives, relative to the repo root
 * .why = the learner declares its Stop hook, and the hook's shell wrapper tests this one path
 *        before node starts; `.meter/` is gitignored whole, so a toggle never lands in a pr
 *        (fulcrums F063, F065)
 *
 * .note = the shell guard in `learn.domain.terms.sh` names the same path; the two must agree
 */
export const TERMS_HOOK_STATE_PATH_SHOWN = '.meter/learn.terms.hook.json';

/**
 * .what = whether this clone opted into the onStop term hook
 * .why = one read `get` and every write share, so they never disagree on what is on
 *
 * .note = presence is the state: a file is `enabled`, no file is `disabled`, the default
 */
export const getOneTermsHookState = (input: {
  repoRoot: string;
}): { status: 'enabled' | 'disabled'; path: string; pathShown: string } => {
  const filePath = path.join(input.repoRoot, TERMS_HOOK_STATE_PATH_SHOWN);
  return {
    status: existsSync(filePath) ? 'enabled' : 'disabled',
    path: filePath,
    pathShown: TERMS_HOOK_STATE_PATH_SHOWN,
  };
};
