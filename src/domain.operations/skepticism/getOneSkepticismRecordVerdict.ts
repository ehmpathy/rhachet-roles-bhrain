import { getOneSha256OfFileOrNull } from '@src/infra/fs/getOneSha256OfFileOrNull';

import * as path from 'node:path';
import type { SkepticismRecord } from './SkepticismRecord';

/**
 * .what = whether one record still holds: its source file unchanged, gone, or changed
 * .why = a record is a claim about a source at one moment; a hash compare tells whether that
 *        moment still stands, with no brain
 *
 * .note = a source path is repo-relative, so it is joined to the cwd (the repo root)
 * .note = a command source is never re-run (a re-run may cost or mutate), so it reads
 *         `unchecked`, a stated limit rather than a silent pass
 */
export const getOneSkepticismRecordVerdict = async (input: {
  record: SkepticismRecord;
  cwd: string;
}): Promise<'holds' | 'gone' | 'changed' | 'unchecked'> => {
  const { source } = input.record;
  if (source.kind === 'command') return 'unchecked';
  const sha256 = await getOneSha256OfFileOrNull({
    path: path.join(input.cwd, source.path),
  });
  if (sha256 === null) return 'gone';
  return sha256 === source.sha256 ? 'holds' : 'changed';
};
