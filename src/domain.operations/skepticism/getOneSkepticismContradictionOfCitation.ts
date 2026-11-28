import type { asSkepticismCitationsOfText } from './asSkepticismCitationsOfText';
import { asSkepticismContradictionReason } from './asSkepticismContradictionReason';
import { getOneSkepticismRecordVerdict } from './getOneSkepticismRecordVerdict';
import type { SkepticismConcern } from './SkepticismConcern';
import type { SkepticismRecord } from './SkepticismRecord';

/**
 * .what = a value cut to the concern shape's cap
 */
const asCapped = (input: { value: string }): string =>
  input.value.length <= 210 ? input.value : `${input.value.slice(0, 209)}…`;

/**
 * .what = the concern one citation raises against its record, or null when the record backs it
 * .why = a citation is checked by a file read and a hash compare: its record absent, unreadable,
 *        or stale is a contradiction; a backed one raises none
 */
export const getOneSkepticismContradictionOfCitation = async (input: {
  citation: ReturnType<typeof asSkepticismCitationsOfText>[number];
  records: SkepticismRecord[];
  faults: Array<{ slug: string; fault: string }>;
  cwd: string;
}): Promise<SkepticismConcern | null> => {
  const record =
    input.records.find((one) => one.slug === input.citation.slug) ?? null;
  const reason = asSkepticismContradictionReason({
    slug: input.citation.slug,
    isFault: input.faults.some((one) => one.slug === input.citation.slug),
    record,
    verdict: record
      ? await getOneSkepticismRecordVerdict({ record, cwd: input.cwd })
      : null,
  });
  if (!reason) return null;
  return {
    claim: asCapped({ value: input.citation.line }),
    concern: asCapped({ value: reason }),
  };
};
