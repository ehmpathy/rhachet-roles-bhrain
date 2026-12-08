import { ASK_HOLD_DIR } from './ASK_HOLD_DIR';
import { getTriageState } from './getTriageState';

/**
 * .what = the asks held while the clone sat on main
 * .why = an order given on main must survive until a branch can hold it; the stop reads the
 *        hold to know that an order still waits
 */
export const getAllHeldAsks = async (input: { holdDir: string | null }) =>
  (await getTriageState({ scopeDir: input.holdDir ?? ASK_HOLD_DIR })).asks;
