/**
 * .what = the reads of a record dir with every torn or absent record dropped
 * .why = a torn record is skipped, never fatal: the next write rewrites it; each reader of a
 *        record dir keeps only what parsed
 */
export const asInstinctDaemonRecordsPresent = <T>(input: {
  reads: Array<{ name: string; file: string; record: T | null }>;
}): Array<{ name: string; file: string; record: T }> =>
  input.reads.flatMap((read) =>
    read.record === null
      ? []
      : [{ name: read.name, file: read.file, record: read.record }],
  );
