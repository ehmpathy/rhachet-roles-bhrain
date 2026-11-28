/**
 * .what = one report row per record (its verdict) and per case file that does not parse
 * .why = `get` lists both in one tree; a case that does not parse is named, never skipped
 */
export const asSkepticismRecordRows = (input: {
  verdicts: Array<{ record: { slug: string }; verdict: string }>;
  faults: Array<{ slug: string; fault: string }>;
}): string[] => [
  ...input.verdicts.map(({ record, verdict }) => `${record.slug}: ${verdict}`),
  ...input.faults.map(
    (fault) => `${fault.slug}: does not parse (${fault.fault})`,
  ),
];
