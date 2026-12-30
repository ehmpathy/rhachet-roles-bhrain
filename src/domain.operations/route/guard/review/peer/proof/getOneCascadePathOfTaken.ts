import { asRoutePathAbs } from '@src/domain.operations/route/asRoutePathAbs';
import {
  asCascadePathOfText,
  CASCADE_KINDS,
} from '@src/domain.operations/route/cascades/asCascadePathOfText';
import { getOneFileTextOrNull } from '@src/utils/fs/getOneFileTextOrNull';

import { asConcernSection } from './asConcernSection';
import { asLineValue } from './asLineValue';

/**
 * .what = the path of the cascade a `.taken` names for a concern put off; null where it names none
 * .why = the ack of a repair put off says where it waits, as the ack of a dispute names its
 *        fulcrum. so a driver sees which file was read, and a wrong one is caught as it lands
 */
export const getOneCascadePathOfTaken = async (input: {
  pathTaken: string;
  about: string;
  repoRoot: string;
}): Promise<string | null> => {
  const text = await getOneFileTextOrNull({
    path: asRoutePathAbs({ path: input.pathTaken, repoRoot: input.repoRoot }),
  });
  const section = asConcernSection({ text: text ?? '', about: input.about });
  const later = asLineValue({
    text: section ?? '',
    key: CASCADE_KINDS.later.key,
  });
  return asCascadePathOfText({ text: later })?.path ?? null;
};
