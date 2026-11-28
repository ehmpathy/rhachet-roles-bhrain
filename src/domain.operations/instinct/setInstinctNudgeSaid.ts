import { getRouteDriverCloneAddr } from '@src/domain.operations/route/reminder/getRouteDriverCloneAddr';
import { sayToClone } from '@src/domain.operations/route/reminder/sayToClone';

import type { InstinctAskNudgeRecord } from './meter/InstinctAskRecord';
import { setInstinctAskArtifact } from './meter/setInstinctAskArtifact';

/**
 * .what = say a soft nudge into this seat's own clone, via the route reminder's paved delivery
 * .why = one way to say into a clone: the address from the spawn env (`getRouteDriverCloneAddr`),
 *        the say through `sayToClone`, which reads a reach failure as an outcome, never a fault
 */
const setInstinctNudgeIntoClone = async (input: {
  text: string;
}): Promise<InstinctAskNudgeRecord> => {
  // this seat's own address; a session the enroller never spawned has none
  const clone = getRouteDriverCloneAddr();
  if (!clone)
    return {
      said: false,
      reason: 'this session is no clone, so it has no address',
    };

  // say it
  const said = await sayToClone({ addr: clone.cloneAddr, what: input.text });
  if (!said.reached) return { said: false, reason: said.reason };
  return { said: true, address: clone.cloneAddr };
};

/**
 * .what = deliver a soft nudge into this seat's own clone, and record the outcome in the ask's trail
 * .why = a soft nudge never holds the stop; it lands as a message the seat reads on its next
 *        turn, so the seat pays no wait. the child that says it runs after the hook returned, so
 *        no terminal reads its outcome: `output.nudge.json` is the one trace an unsaid nudge leaves
 *
 * .note = a session that is no clone (a plain claude run) has no address to say into; the
 *         nudge is then not said, and the reason is recorded. a nudge is advice, so its absence
 *         never fails the stop
 * .note = a genuine fault of `sayToClone` (rhx absent, a timeout) is recorded, then rethrown: the
 *         detached child exits loud, and the trail still names the cause
 */
export const setInstinctNudgeSaid = async (input: {
  text: string;

  /**
   * .what = the ask's log dir, or null where the ask opened no trail
   */
  logDir: string | null;
}): Promise<InstinctAskNudgeRecord> => {
  const outcome = await setInstinctNudgeIntoClone({ text: input.text }).catch(
    async (error: unknown) => {
      if (!(error instanceof Error)) throw error;
      if (input.logDir)
        await setInstinctAskArtifact({
          logDir: input.logDir,
          artifact: 'nudge',
          content: { said: false, reason: error.message },
        });
      throw error;
    },
  );
  if (input.logDir)
    await setInstinctAskArtifact({
      logDir: input.logDir,
      artifact: 'nudge',
      content: outcome,
    });
  return outcome;
};
