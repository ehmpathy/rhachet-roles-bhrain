import * as fs from 'fs/promises';
import * as path from 'path';

import { ASK_HOLD_DIR } from './ASK_HOLD_DIR';
import { getAllHeldAsks } from './getAllHeldAsks';
import { setAsk } from './setAsk';
import { ASKS_INVENTORY_FILENAME } from './setGoalsDirIgnored';

/**
 * .what = moves every held ask into a branch's goal scope, then clears the hold
 * .why = once the clone branches, the held orders join the inventory the stop check reads
 */
export const setHeldAsksMoved = async (input: {
  scopeDir: string;
  holdDir: string | null;
}): Promise<{ moved: number }> => {
  const holdDir = input.holdDir ?? ASK_HOLD_DIR;
  const held = await getAllHeldAsks({ holdDir });
  if (!held.length) return { moved: 0 };

  // write each into the branch scope first; only then clear the hold, so a fault loses none
  for (const ask of held)
    await setAsk({ content: ask.content, scopeDir: input.scopeDir });
  await fs.rm(path.join(holdDir, ASKS_INVENTORY_FILENAME), { force: true });
  return { moved: held.length };
};
