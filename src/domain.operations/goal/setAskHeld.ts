import { ASK_HOLD_DIR } from './ASK_HOLD_DIR';
import { setAsk } from './setAsk';

/**
 * .what = writes one ask into the hold, for a turn on main
 * .why = the goal store forbids main, so an order given there waits in the hold, never lost
 */
export const setAskHeld = async (input: {
  content: string;
  holdDir: string | null;
}): Promise<void> => {
  await setAsk({
    content: input.content,
    scopeDir: input.holdDir ?? ASK_HOLD_DIR,
  });
};
