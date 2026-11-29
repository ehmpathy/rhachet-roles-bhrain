import { ConstraintError } from 'helpful-errors';

import { getAllSkepticismRecords } from './getAllSkepticismRecords';
import { getOneSkepticismRecordVerdict } from './getOneSkepticismRecordVerdict';
import { isSkepticismRecordOfSlug } from './isSkepticismRecordOfSlug';
import type { SkepticismRecord } from './SkepticismRecord';

/**
 * .what = each record of a `.skepticism/` dir with whether it still holds, and each case file
 *         that does not parse; narrowed to one slug when one is named
 * .why = `get` reports each record beside its verdict; the verdict travels with its record, so
 *        no reader pairs two lists by index. a named slug with no record is the caller's to fix
 */
export const getAllSkepticismRecordVerdicts = async (input: {
  dir: string;
  cwd: string;
  slug: string | null;
}): Promise<{
  verdicts: Array<{
    record: SkepticismRecord;
    verdict: Awaited<ReturnType<typeof getOneSkepticismRecordVerdict>>;
  }>;
  faults: Array<{ slug: string; fault: string }>;
}> => {
  const all = await getAllSkepticismRecords({ dir: input.dir });
  const records = all.records.filter((record) =>
    isSkepticismRecordOfSlug({ record, slug: input.slug }),
  );
  // a named slug whose case file is present but does not parse is named as such, never as absent
  const faultOfSlug = all.faults.find((one) => one.slug === input.slug) ?? null;
  if (input.slug !== null && records.length === 0 && faultOfSlug)
    throw new ConstraintError(
      `skepticism.record: record "${input.slug}" does not parse`,
      {
        fault: faultOfSlug.fault,
        hint: 'repair the case file, or write it again with: rhx skepticism.record set',
      },
    );
  if (input.slug !== null && records.length === 0)
    throw new ConstraintError(`skepticism.record: no record "${input.slug}"`, {
      hint: 'list them all with: rhx skepticism.record get',
    });
  const verdicts = await Promise.all(
    records.map(async (record) => ({
      record,
      verdict: await getOneSkepticismRecordVerdict({ record, cwd: input.cwd }),
    })),
  );
  // a named slug narrows the faults too: its own fault threw above, so a neighbour's never shows
  const faults = input.slug === null ? all.faults : [];
  return { verdicts, faults };
};
