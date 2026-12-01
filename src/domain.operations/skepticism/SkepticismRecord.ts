import type { IsoDateStamp } from 'iso-time';

/**
 * .what = the source a record read: a file and its content hash, or a command and its exit code
 * .why = a file source can be re-hashed to prove the record still holds; a command source is never
 *        re-run (a re-run may cost or mutate), so its staleness goes unchecked, a stated limit
 */
export type SkepticismRecordSource =
  | { kind: 'path'; path: string; sha256: string }
  | { kind: 'command'; command: string; exit: number };

/**
 * .what = one skepticized claim, durable: the claim, the read that backs it, the source it read
 * .why = a claim skepticized once is cited by slug, never re-derived, until its source moves
 */
export interface SkepticismRecord {
  /**
   * .what = the claim's kebab-case name, the key a reply cites as `(record: $slug)`
   */
  slug: string;
  claim: string;
  read: string;
  source: SkepticismRecordSource;
  on: IsoDateStamp;
}
