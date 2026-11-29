/**
 * .what = the json record files among a dir's entries, in name order
 * .why = a dir may also hold a temp file mid-write or a stray; only `.json` is a record, and a
 *        fixed order keeps each walk, and each log line, the same across ticks
 */
export const asInstinctDaemonRecordFiles = (input: {
  names: string[];
}): string[] => input.names.filter((name) => name.endsWith('.json')).sort();
