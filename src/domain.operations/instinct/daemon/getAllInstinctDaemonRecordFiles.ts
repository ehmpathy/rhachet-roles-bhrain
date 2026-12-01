import { getAllNamesOfDirOrEmpty } from '@src/infra/fs/getAllNamesOfDirOrEmpty';

import { asInstinctDaemonRecordFiles } from './asInstinctDaemonRecordFiles';

/**
 * .what = the record files of one daemon dir, in name order, or none where the dir is absent
 * .why = every daemon dir holds one json record per key; each reader walks the same set in the
 *        same order, so the outbox, the sessions, and the breakers are read alike
 */
export const getAllInstinctDaemonRecordFiles = async (input: {
  dir: string;
}): Promise<string[]> =>
  asInstinctDaemonRecordFiles({
    names: await getAllNamesOfDirOrEmpty({ dir: input.dir }),
  });
