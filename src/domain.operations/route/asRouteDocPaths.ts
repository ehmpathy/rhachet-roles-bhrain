import { isAbsolute, join } from 'path';

/**
 * .what = each place a doc a driver named by path may be, in the order it is looked for
 * .why = a driver names a path from the route, the form a doc writes, or from the repo root, the
 *        form a shell completes. a dispute asserts its fulcrum is there, then reads it, so both
 *        ask here: two copies of the order could find one file and read another
 */
export const asRouteDocPaths = (input: {
  path: string;
  route: string;
  repoRoot: string;
}): string[] => {
  if (isAbsolute(input.path)) return [input.path];

  const routeAbs = isAbsolute(input.route)
    ? input.route
    : join(input.repoRoot, input.route);
  // where the route is the repo root, the two are one place, so it is said once
  return [
    ...new Set([join(routeAbs, input.path), join(input.repoRoot, input.path)]),
  ];
};
