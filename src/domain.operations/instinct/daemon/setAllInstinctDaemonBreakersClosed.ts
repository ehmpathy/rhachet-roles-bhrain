import * as path from 'node:path';
import { asInstinctDaemonEnvKeysClosed } from './asInstinctDaemonEnvKeysClosed';
import { asInstinctDaemonPaths } from './asInstinctDaemonPaths';
import { asInstinctDaemonRecordName } from './asInstinctDaemonRecordName';
import { getAllInstinctDaemonRecordFiles } from './getAllInstinctDaemonRecordFiles';
import { setOneInstinctDaemonBreakerClosed } from './setOneInstinctDaemonBreakerClosed';

/**
 * .what = close every open breaker: a human says the logins are alive again
 * .why = `set --as alive` with no env named; the human fixed the credential and wants asks back
 */
export const setAllInstinctDaemonBreakersClosed = async (input: {
  home: string | null;
}): Promise<{ closed: string[] }> => {
  const paths = asInstinctDaemonPaths({ home: input.home });
  const dir = path.dirname(paths.breakerOf({ envKey: 'default' }));
  const files = await getAllInstinctDaemonRecordFiles({ dir });
  const envKeys = files.map((file) => asInstinctDaemonRecordName({ file }));
  const results = await Promise.all(
    envKeys.map(async (envKey) => ({
      envKey,
      ...(await setOneInstinctDaemonBreakerClosed({
        home: input.home,
        envKey,
      })),
    })),
  );
  return { closed: asInstinctDaemonEnvKeysClosed({ results }) };
};
