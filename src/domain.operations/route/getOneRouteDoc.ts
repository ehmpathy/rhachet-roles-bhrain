import { isAbsolute, join } from 'path';

import { getOneFileTextOrNull } from '@src/utils/fs/getOneFileTextOrNull';

/**
 * .what = finds a doc a driver named by path, and reads it; `found` is null where none is there
 * .why = a driver names a path from the route, the form a doc writes, or from the repo root, the
 *        form a shell completes. either is found, and where none is, every place looked at is said
 */
export const getOneRouteDoc = async (input: {
  path: string;
  route: string;
  repoRoot: string;
}): Promise<{
  found: { path: string; text: string } | null;
  looked: string[];
}> => {
  const routeAbs = isAbsolute(input.route)
    ? input.route
    : join(input.repoRoot, input.route);
  const looked = isAbsolute(input.path)
    ? [input.path]
    : [
        // where the route is the repo root, the two are one place, so it is said once
        ...new Set([
          join(routeAbs, input.path),
          join(input.repoRoot, input.path),
        ]),
      ];

  for (const path of looked) {
    const text = await getOneFileTextOrNull({ path });
    if (text !== null) return { found: { path, text }, looked };
  }
  return { found: null, looked };
};
