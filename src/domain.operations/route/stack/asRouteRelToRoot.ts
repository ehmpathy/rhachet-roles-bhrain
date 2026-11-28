import * as path from 'path';

/**
 * .what = a route path, relative to the repo root, with no trailed slash
 * .why = `--route .behavior/x/` and `.behavior/x` name one route, and a frame compares them
 */
export const asRouteRelToRoot = (input: {
  root: string;
  cwd: string;
  route: string;
}): string => {
  const routeAbs = path.isAbsolute(input.route)
    ? input.route
    : path.join(input.cwd, input.route);
  return path.relative(input.root, routeAbs) || '.';
};
