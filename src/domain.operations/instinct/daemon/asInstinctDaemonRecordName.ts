import * as path from 'node:path';

/**
 * .what = the key a record file names: its file name, less `.json`
 * .why = a breaker's env key, an owner's version, a session's key: each record is named by its key
 */
export const asInstinctDaemonRecordName = (input: { file: string }): string =>
  path.basename(input.file, '.json');
