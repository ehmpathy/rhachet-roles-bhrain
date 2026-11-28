import { MalfunctionError } from 'helpful-errors';

import { asInstinctAskFaultRecord } from './asInstinctAskFaultRecord';
import type { InstinctAskFaultRecord } from './InstinctAskRecord';
import { setInstinctAskArtifact } from './setInstinctAskArtifact';

/**
 * .what = run one ask's body; on a throw, write `output.fault.json`, then rethrow
 * .why = the fault still reaches its caller (a hard ask fails open loud, a soft child exits);
 *        the trail just keeps a copy, so `get` and the meter can name an instinct that died
 * .note = a write that fails too is never swallowed: one MalfunctionError carries both, the
 *         ask's fault named and the write's fault as its cause
 */
export const withInstinctAskFaultRecorded = async <TResult>(
  input: { logDir: string; entry: InstinctAskFaultRecord['entry'] },
  logic: () => Promise<TResult>,
): Promise<TResult> => {
  try {
    return await logic();
  } catch (error) {
    const record = asInstinctAskFaultRecord({ error, entry: input.entry });
    try {
      await setInstinctAskArtifact({
        logDir: input.logDir,
        artifact: 'fault',
        content: record,
      });
    } catch (writeError) {
      throw new MalfunctionError(
        'instinct: an ask faulted, and its fault record could not be written',
        {
          fault: `${record.class}: ${record.headline}`,
          writeFault: String(writeError),
        },
      );
    }
    throw error;
  }
};
