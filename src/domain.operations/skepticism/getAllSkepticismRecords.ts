import { ConstraintError } from 'helpful-errors';

import { getAllNamesOfDirOrEmpty } from '@src/infra/fs/getAllNamesOfDirOrEmpty';
import { getOneFileTextOrNull } from '@src/utils/fs/getOneFileTextOrNull';

import * as path from 'node:path';
import { asSkepticismRecordFaultCause } from './asSkepticismRecordFaultCause';
import { asSkepticismRecordFromText } from './asSkepticismRecordFromText';
import {
  asSkepticismRecordsSettled,
  type SkepticismRecordOutcome,
} from './asSkepticismRecordsSettled';
import { asSkepticismSlugsOfNames } from './asSkepticismSlugsOfNames';
import { SKEPTICISM_FILES } from './SKEPTICISM_FILES';
import type { SkepticismRecord } from './SkepticismRecord';

/**
 * .what = every record in a `.skepticism/` dir, and each case file that does not parse
 * .why = the index is rendered from these, and `get` reports each; a case that does not parse is
 *        named, never skipped in silence. an absent dir holds no records (first run)
 */
export const getAllSkepticismRecords = async (input: {
  dir: string;
}): Promise<{
  records: SkepticismRecord[];
  faults: Array<{ slug: string; fault: string }>;
}> => {
  // the case files; an absent dir is the first run, never a fault
  const names = await getAllNamesOfDirOrEmpty({ dir: input.dir });
  const slugs = asSkepticismSlugsOfNames({ names });

  // parse each; a bad one is named, and so is one removed between the list and the read
  const outcomes = await Promise.all(
    slugs.map(async (slug): Promise<SkepticismRecordOutcome> => {
      // the fault names the case file by its name: the reader already knows the dir from `get`
      const name = SKEPTICISM_FILES.caseOf({ slug });
      const file = path.join(input.dir, name);
      const text = await getOneFileTextOrNull({ path: file });
      if (text === null)
        return {
          kind: 'fault',
          slug,
          fault: `the case ${name} was removed before it could be read`,
        };
      try {
        return {
          kind: 'record',
          record: asSkepticismRecordFromText({ slug, text, pathShown: name }),
        };
      } catch (error) {
        // a bad field is a ConstraintError, named per file; any other fault is a defect
        if (!(error instanceof ConstraintError)) throw error;
        return {
          kind: 'fault',
          slug,
          fault: asSkepticismRecordFaultCause({ error }),
        };
      }
    }),
  );
  return asSkepticismRecordsSettled({ outcomes });
};
