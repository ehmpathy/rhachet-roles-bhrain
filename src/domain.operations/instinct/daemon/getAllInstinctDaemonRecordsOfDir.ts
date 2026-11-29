import * as path from 'node:path';
import { asInstinctDaemonRecordName } from './asInstinctDaemonRecordName';
import { asInstinctDaemonRecordsPresent } from './asInstinctDaemonRecordsPresent';
import { getAllInstinctDaemonRecordFiles } from './getAllInstinctDaemonRecordFiles';
import { getOneInstinctDaemonRecord } from './getOneInstinctDaemonRecord';

/**
 * .what = every json record in one dir, each with its name and path; torn and absent ones skipped
 * .why = sessions, owners, breakers, and outbox entries are each one file per record, and each
 *        reader wants the same list
 */
export const getAllInstinctDaemonRecordsOfDir = async <T>(input: {
  dir: string;
}): Promise<Array<{ name: string; file: string; record: T }>> => {
  const files = await getAllInstinctDaemonRecordFiles({ dir: input.dir });
  const reads = await Promise.all(
    files.map(async (file) => ({
      name: asInstinctDaemonRecordName({ file }),
      file: path.join(input.dir, file),
      record: (
        await getOneInstinctDaemonRecord<T>({
          path: path.join(input.dir, file),
        })
      ).record,
    })),
  );
  return asInstinctDaemonRecordsPresent({ reads });
};
