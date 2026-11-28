import * as fs from 'fs';

import { getRepoRootWithFallback } from '@src/domain.operations/route/guard/getRepoRootWithFallback';

import type { RouteBindCaller } from './asRouteBindCallerFromEnv';
import { asRouteBindPinPath } from './asRouteBindPinPath';

/**
 * .what = drops a clone's pin (a keyed driver's own pin, with a key); deleted = whether one stood
 * .why = an unbind by a clone drops its pin alone, never the branch bind other clones read
 * .note = idempotent: an absent pin is a no-op
 */
export const delRouteBindOfClone = async (input: {
  cwd: string;
  caller: RouteBindCaller & { seat: string };
}): Promise<{ deleted: boolean }> => {
  const root = await getRepoRootWithFallback({ from: input.cwd });
  const pinPath = asRouteBindPinPath({
    root,
    seat: input.caller.seat,
    key: input.caller.key,
  });
  if (!fs.existsSync(pinPath)) return { deleted: false };
  fs.rmSync(pinPath, { force: true });
  return { deleted: true };
};
