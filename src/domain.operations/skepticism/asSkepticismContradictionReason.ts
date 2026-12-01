import type { getOneSkepticismRecordVerdict } from './getOneSkepticismRecordVerdict';
import type { SkepticismRecord } from './SkepticismRecord';

/**
 * .what = why one cited record does not back its citation, or null when it does
 * .why = the reason is pure: the caller reads the records and the verdict, this names the fix
 */
export const asSkepticismContradictionReason = (input: {
  slug: string;
  isFault: boolean;
  record: SkepticismRecord | null;
  verdict: Awaited<ReturnType<typeof getOneSkepticismRecordVerdict>> | null;
}): string | null => {
  // a case that does not parse, or no case at all
  if (input.isFault)
    return `record "${input.slug}" does not parse; rewrite it via rhx skepticism.record set`;
  if (!input.record)
    return `record "${input.slug}" is absent; write it via rhx skepticism.record set, or mark the claim with a guess: marker`;

  // a record whose source moved since it was written
  const sourceShown =
    input.record.source.kind === 'path'
      ? input.record.source.path
      : input.record.source.command;
  if (input.verdict === 'gone')
    return `record "${input.slug}" is stale: its source ${sourceShown} is gone; read again`;
  if (input.verdict === 'changed')
    return `record "${input.slug}" is stale: its source ${sourceShown} changed since ${input.record.on}; read it again`;
  return null;
};
