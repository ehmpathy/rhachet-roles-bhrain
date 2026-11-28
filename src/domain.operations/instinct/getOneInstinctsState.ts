import { getOneFileTextOrNull } from '@src/domain.operations/claude/settingsHook/getOneFileTextOrNull';

import * as path from 'node:path';
import {
  asInstinctsStateFromText,
  type InstinctsState,
} from './asInstinctsStateFromText';

/**
 * .what = where the instinct toggle state lives, relative to the repo root
 * .why = `.meter/` is gitignored whole (`setInstinctsState` findserts its `.gitignore`), so a phase flip by the human or the seat never lands
 *        in a pr (fulcrum F045)
 */
export const INSTINCTS_STATE_PATH_SHOWN = '.meter/instinct.of.json';

/**
 * .what = read the toggle state of every instinct in this repo
 * .why = the run reads it before any ask; `get` reports it; `set` and `del` rewrite it
 */
export const getOneInstinctsState = async (input: {
  repoRoot: string;
}): Promise<{ state: InstinctsState; path: string; pathShown: string }> => {
  const filePath = path.join(input.repoRoot, INSTINCTS_STATE_PATH_SHOWN);
  const text = await getOneFileTextOrNull({ path: filePath });
  return {
    state: asInstinctsStateFromText({
      text,
      pathShown: INSTINCTS_STATE_PATH_SHOWN,
    }),
    path: filePath,
    pathShown: INSTINCTS_STATE_PATH_SHOWN,
  };
};
