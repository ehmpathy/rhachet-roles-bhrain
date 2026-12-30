import { getOneFileTextOrNull } from '@src/utils/fs/getOneFileTextOrNull';

import { asRouteDocPaths } from './asRouteDocPaths';

/**
 * .what = finds a doc a driver named by path, and reads it; `found` is null where none is there
 * .why = where none is there, a refusal says every place looked at, so the driver sees which base
 *        was meant
 */
export const getOneRouteDoc = async (input: {
  path: string;
  route: string;
  repoRoot: string;
}): Promise<{
  found: { path: string; text: string } | null;
  looked: string[];
}> => {
  const looked = asRouteDocPaths(input);
  for (const path of looked) {
    const text = await getOneFileTextOrNull({ path });
    if (text !== null) return { found: { path, text }, looked };
  }
  return { found: null, looked };
};
