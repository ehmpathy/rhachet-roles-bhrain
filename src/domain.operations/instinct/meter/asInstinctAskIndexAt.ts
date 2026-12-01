import * as path from 'node:path';
import type { InstinctAskMeter } from './InstinctAskMeter';

/**
 * .what = the position of the ask a caller named, by its dir name; the latest when none is named,
 *         -1 when the named one is absent
 * .why = `--at` takes a dir path or a bare dir name, so both are compared by the name alone
 */
export const asInstinctAskIndexAt = (input: {
  asks: Pick<InstinctAskMeter, 'dir'>[];
  at: string | null;
}): number => {
  if (!input.at) return input.asks.length - 1;
  const nameAt = path.basename(input.at);
  return input.asks.findIndex((ask) => path.basename(ask.dir) === nameAt);
};
