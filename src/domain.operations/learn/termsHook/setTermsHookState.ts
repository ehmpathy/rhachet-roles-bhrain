import { promises as fs } from 'fs';

import { genMeterDirIgnored } from '@src/domain.operations/meter/genMeterDirIgnored';
import { setOneFileAtomic } from '@src/infra/fs/setOneFileAtomic';

import { getOneTermsHookState } from './getOneTermsHookState';
import { withTermsHookStateHold } from './withTermsHookStateHold';

/**
 * .what = turn this clone's onStop term hook on or off
 * .why = the learner declares the Stop hook, so every seat that holds the role runs it; the
 *        hook reads this state at each stop and exits 0 before node starts while it is off
 *        (fulcrum F063)
 *
 * .note = idempotent: `on` over a present file and `off` over an absent one write naught
 * .note = the file's body is a label for a human who opens it; the hook reads only presence
 * .note = the read and the write share one hold, so two concurrent calls report one write
 */
export const setTermsHookState = async (input: {
  repoRoot: string;
  mode: 'on' | 'off';
}): Promise<{
  outcome: 'added' | 'removed' | 'already-enabled' | 'already-disabled';
  pathShown: string;
}> =>
  withTermsHookStateHold({ repoRoot: input.repoRoot }, () =>
    setTermsHookStateUnheld(input),
  );

/**
 * .what = the read-then-write, run only under withTermsHookStateHold
 */
const setTermsHookStateUnheld = async (input: {
  repoRoot: string;
  mode: 'on' | 'off';
}): Promise<{
  outcome: 'added' | 'removed' | 'already-enabled' | 'already-disabled';
  pathShown: string;
}> => {
  const state = getOneTermsHookState({ repoRoot: input.repoRoot });

  // a no-op writes naught
  if (input.mode === 'on' && state.status === 'enabled')
    return { outcome: 'already-enabled', pathShown: state.pathShown };
  if (input.mode === 'off' && state.status === 'disabled')
    return { outcome: 'already-disabled', pathShown: state.pathShown };

  // on: write the marker, in a `.meter/` that git ignores
  if (input.mode === 'on') {
    await genMeterDirIgnored({ repoRoot: input.repoRoot });
    await setOneFileAtomic({
      path: state.path,
      content: `${JSON.stringify({ status: 'enabled' }, null, 2)}\n`,
      mtime: null,
    });
    return { outcome: 'added', pathShown: state.pathShown };
  }

  // off: remove the marker
  await fs.rm(state.path, { force: true });
  return { outcome: 'removed', pathShown: state.pathShown };
};
