import * as path from 'node:path';
import { asInstinctDaemonPaths } from './asInstinctDaemonPaths';
import { asInstinctDaemonRecordName } from './asInstinctDaemonRecordName';
import { getAllInstinctDaemonRecordFiles } from './getAllInstinctDaemonRecordFiles';
import { getOneInstinctDaemonRecord } from './getOneInstinctDaemonRecord';
import type { InstinctDaemonBreaker } from './InstinctDaemonRecord';

/**
 * .what = the env key of every breaker that stands open on this machine
 * .why = a caller that may not close a breaker (a clone) can still say how many wait on a human
 */
export const getAllInstinctDaemonBreakersOpen = async (input: {
  home: string | null;
}): Promise<string[]> => {
  const paths = asInstinctDaemonPaths({ home: input.home });
  const dir = path.dirname(paths.breakerOf({ envKey: 'default' }));
  const files = await getAllInstinctDaemonRecordFiles({ dir });
  const breakers = await Promise.all(
    files.map(async (file) => ({
      envKey: asInstinctDaemonRecordName({ file }),
      record: (
        await getOneInstinctDaemonRecord<InstinctDaemonBreaker>({
          path: path.join(dir, file),
        })
      ).record,
    })),
  );
  return breakers
    .filter((each) => each.record?.open === true)
    .map((each) => each.envKey);
};
