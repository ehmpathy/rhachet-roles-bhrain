import type { SkepticismRecord } from './SkepticismRecord';

/**
 * .what = one case file's parse: a record, or the fault that names why it did not parse
 */
export type SkepticismRecordOutcome =
  | { kind: 'record'; record: SkepticismRecord }
  | { kind: 'fault'; slug: string; fault: string };

/**
 * .what = the parsed records, and the faults of the case files that did not parse
 * .why = the read settles each file once; its caller reports both halves
 */
export const asSkepticismRecordsSettled = (input: {
  outcomes: SkepticismRecordOutcome[];
}): {
  records: SkepticismRecord[];
  faults: Array<{ slug: string; fault: string }>;
} => ({
  records: input.outcomes.flatMap((outcome) =>
    outcome.kind === 'record' ? [outcome.record] : [],
  ),
  faults: input.outcomes.flatMap((outcome) =>
    outcome.kind === 'fault'
      ? [{ slug: outcome.slug, fault: outcome.fault }]
      : [],
  ),
});
