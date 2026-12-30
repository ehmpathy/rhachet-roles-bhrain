import { readFile } from 'fs/promises';
import { relative } from 'path';

import { compareStrings } from '@src/utils/compareStrings';
import { enumFilesFromGlob } from '@src/utils/enumFilesFromGlob';

import { asDocWithHead } from '../asDocWithHead';
import { asCascadeName } from './asCascadeName';
import { asCascadeKind, type CascadeKind } from './asCascadePathOfText';
import { asCascadeStatus, type CascadeStatus } from './asCascadeStatus';

/**
 * .what = a cascade as its file declares it
 */
export interface Cascade {
  name: string;
  kind: CascadeKind;
  /** its path from the route, as a driver would type it */
  path: string;
  /** who owes the repair; null where its head does not say */
  repo: string | null;
  /** its task once sent, or `dropped. <why>`; null while it waits */
  task: string | null;
  status: CascadeStatus;
  text: string;
}

/**
 * .what = every cascade a route has filed, in order of its name
 * .why = the directory is the list: a cascade is found by its file, so none can be left off one
 *
 * .note = a route with no `.cascades/` has none
 */
export const getAllCascades = async (input: {
  route: string;
}): Promise<Cascade[]> => {
  const paths = await enumFilesFromGlob({
    glob: '.cascades/C*.md',
    cwd: input.route,
    dot: true,
  });

  const cascades: Cascade[] = [];
  for (const path of [...paths].sort((a, b) => compareStrings(a, b))) {
    const kind = asCascadeKind({ path });
    if (!kind) continue;
    const text = await readFile(path, 'utf-8');
    const { head } = asDocWithHead({ text });
    const task = head.task ?? null;
    cascades.push({
      name: asCascadeName({ path }),
      kind,
      path: relative(input.route, path),
      repo: head.repo ?? null,
      task,
      status: asCascadeStatus({ task }),
      text,
    });
  }
  return cascades;
};
