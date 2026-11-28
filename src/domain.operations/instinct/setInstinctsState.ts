import { genMeterDirIgnored } from '@src/domain.operations/meter/genMeterDirIgnored';
import { setOneFileAtomic } from '@src/infra/fs/setOneFileAtomic';

import * as path from 'node:path';
import type { InstinctsState } from './asInstinctsStateFromText';
import { INSTINCTS_STATE_PATH_SHOWN } from './getOneInstinctsState';

/**
 * .what = write the instinct toggle state whole, as an atomic swap
 * .why = the stop hook reads the file with no lock, so it must see the prior state or the new
 *        one, never a torn write
 *
 * .note = an empty state removes no file; it writes `{}`, which reads the same as absent
 * .note = no lock: two concurrent `set` calls on one clone may lose one update, which the next
 *         `get` shows and a rerun repairs; no harm ships from a lost toggle
 */
export const setInstinctsState = async (input: {
  repoRoot: string;
  state: InstinctsState;
}): Promise<{ pathShown: string }> => {
  // keep the state and the claim markers out of git status, in a repo with no ignore of its own
  await genMeterDirIgnored({ repoRoot: input.repoRoot });

  // write the state whole
  await setOneFileAtomic({
    path: path.join(input.repoRoot, INSTINCTS_STATE_PATH_SHOWN),
    content: `${JSON.stringify(input.state, null, 2)}\n`,
    mtime: null,
  });
  return { pathShown: INSTINCTS_STATE_PATH_SHOWN };
};
