import { isErrnoOfCode } from '@src/infra/fs/isErrnoOfCode';

import { appendFile, mkdir, rename, stat } from 'node:fs/promises';
import * as path from 'node:path';
import { withInstinctDaemonHold } from './withInstinctDaemonHold';

/**
 * .what = append kept lines to `daemon.log`, after one rotation if the log reached its cap
 * .why = the log must say what the daemon does, and must never grow without bound: at the cap the
 *        log moves to `daemon.log.1` (one prior log kept) and a fresh one begins
 */
export const setInstinctDaemonLogLines = async (input: {
  log: string;
  lines: string[];
  capBytes: number;
}): Promise<void> => {
  if (input.lines.length === 0) return;
  await mkdir(path.dirname(input.log), { recursive: true });

  // the daemons of two live versions share one log; the rotate and the append run under one
  // short hold, so a second rotation never renames a log the first already moved, nor drops
  // the `.1` the first just wrote
  await withInstinctDaemonHold(
    { locks: path.join(path.dirname(input.log), 'locks'), key: 'hold.log' },
    async () => {
      // rotate once the log reached its cap
      const size = await stat(input.log)
        .then((found) => found.size)
        .catch((error: unknown) => {
          if (isErrnoOfCode({ error, code: 'ENOENT' })) return 0;
          throw error;
        });
      if (size >= input.capBytes) await rename(input.log, `${input.log}.1`);

      await appendFile(input.log, `${input.lines.join('\n')}\n`);
    },
  );
};
