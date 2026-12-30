import { isAbsolute, join } from 'path';

/**
 * .what = the absolute path of a route, or of any path given from the repo root
 * .why = a route reaches an operation either way, and each doc it owns is found from here: one
 *        form, so no two operations can take the same route for two places
 */
export const asRoutePathAbs = (input: {
  path: string;
  repoRoot: string;
}): string =>
  isAbsolute(input.path) ? input.path : join(input.repoRoot, input.path);
