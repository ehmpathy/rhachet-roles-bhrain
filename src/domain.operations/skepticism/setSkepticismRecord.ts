import { ConstraintError } from 'helpful-errors';
import { today } from 'iso-time';

import { getOneSha256OfFileOrNull } from '@src/infra/fs/getOneSha256OfFileOrNull';
import { setOneFileAtomic } from '@src/infra/fs/setOneFileAtomic';

import * as path from 'node:path';
import { asSkepticismIndexText } from './asSkepticismIndexText';
import { asSkepticismRecordText } from './asSkepticismRecordText';
import { getAllSkepticismRecords } from './getAllSkepticismRecords';
import { isPathOutsideRoot } from './isPathOutsideRoot';
import { isSkepticismSlugKebab } from './isSkepticismSlugKebab';
import { SKEPTICISM_FILES } from './SKEPTICISM_FILES';
import type { SkepticismRecord } from './SkepticismRecord';
import { withSkepticismIndexHold } from './withSkepticismIndexHold';

/**
 * .what = a field value, checked to fit on one line of its case file
 */
const asFieldValue = (input: { key: string; value: string }): string => {
  const value = input.value.trim();
  if (!value)
    throw new ConstraintError(`skepticism.record: --${input.key} is empty`, {
      hint: `pass --${input.key} '<one line>'`,
    });
  if (value.includes('\n'))
    throw new ConstraintError(
      `skepticism.record: --${input.key} spans more than one line`,
      {
        hint: 'a record holds one line per field; cut it to the line that backs the claim',
      },
    );
  return value;
};

/**
 * .what = the record's source, with a file hashed at the moment of the write
 * .why = the hash is what later proves the record still holds; a source that is absent now
 *        cannot back a claim, so the write is refused
 */
const getOneRecordSource = async (input: {
  source: { path: string } | { command: string; exit: number };
  cwd: string;
}): Promise<SkepticismRecord['source']> => {
  if ('command' in input.source)
    return {
      kind: 'command',
      command: asFieldValue({
        key: 'source-command',
        value: input.source.command,
      }),
      exit: input.source.exit,
    };
  const sourcePath = asFieldValue({
    key: 'source-path',
    value: input.source.path,
  });
  if (path.isAbsolute(sourcePath))
    throw new ConstraintError('skepticism.record: --source-path is absolute', {
      sourcePath,
      hint: 'name the file from the repo root, so the record holds on every clone',
    });
  if (isPathOutsideRoot({ path: sourcePath }))
    throw new ConstraintError(
      'skepticism.record: --source-path leaves the repo root',
      {
        sourcePath,
        hint: 'name a file inside the repo, so the record holds on every clone',
      },
    );
  const sha256 = await getOneSha256OfFileOrNull({
    path: path.join(input.cwd, sourcePath),
  });
  if (!sha256)
    throw new ConstraintError('skepticism.record: --source-path is absent', {
      sourcePath,
      hint: 'a record backs a claim with a file it read; name a file that exists',
    });
  return { kind: 'path', path: sourcePath, sha256 };
};

/**
 * .what = upsert one record: its case file, then the index rendered from every case
 * .why = one writer sets the case and its index row together, so the index never drifts from the
 *        cases (research 7); the dir is a findsert, so the first record creates it
 *
 * .note = the read of the cases and the write of the index run under one short hold
 *         (`withSkepticismIndexHold`), so two writers in the same instant cannot drop a row
 */
export const setSkepticismRecord = async (input: {
  dir: string;
  cwd: string;
  slug: string;
  claim: string;
  read: string;
  source: { path: string } | { command: string; exit: number };
}): Promise<{
  record: SkepticismRecord;
  caseFile: string;
  indexFile: string;
}> => {
  // the slug is the key a reply cites, so it is a name, never an ordinal
  if (!isSkepticismSlugKebab({ slug: input.slug }))
    throw new ConstraintError('skepticism.record: --slug is not kebab-case', {
      slug: input.slug,
      hint: 'name the claim, e.g. --slug stage-is-prep',
    });

  // the record, with its source read now
  const record: SkepticismRecord = {
    slug: input.slug,
    claim: asFieldValue({ key: 'claim', value: input.claim }),
    read: asFieldValue({ key: 'read', value: input.read }),
    source: await getOneRecordSource({ source: input.source, cwd: input.cwd }),
    on: today(),
  };

  // the case, then the index from every case on disk; the atomic write makes the dir
  const caseFile = path.join(
    input.dir,
    SKEPTICISM_FILES.caseOf({ slug: record.slug }),
  );
  await setOneFileAtomic({
    path: caseFile,
    content: asSkepticismRecordText({ record }),
    mtime: null,
  });
  const indexFile = path.join(input.dir, SKEPTICISM_FILES.index);
  await withSkepticismIndexHold(
    { cwd: input.cwd, dir: input.dir },
    async () => {
      const { records } = await getAllSkepticismRecords({ dir: input.dir });
      await setOneFileAtomic({
        path: indexFile,
        content: asSkepticismIndexText({ records }),
        mtime: null,
      });
    },
  );
  return { record, caseFile, indexFile };
};
