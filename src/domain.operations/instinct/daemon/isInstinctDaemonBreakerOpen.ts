import { asInstinctDaemonBreakerKey } from './asInstinctDaemonBreakerKey';
import { asInstinctDaemonPaths } from './asInstinctDaemonPaths';
import { getOneInstinctDaemonRecord } from './getOneInstinctDaemonRecord';
import type { InstinctDaemonBreaker } from './InstinctDaemonRecord';

/**
 * .what = whether the breaker of one brain env is open
 * .why = the tick reads it before each ask, so a login that fails every ask is not asked again
 */
export const isInstinctDaemonBreakerOpen = async (input: {
  home: string | null;
  brainEnv: string | null;
}): Promise<boolean> => {
  const paths = asInstinctDaemonPaths({ home: input.home });
  const { record } = await getOneInstinctDaemonRecord<InstinctDaemonBreaker>({
    path: paths.breakerOf({
      envKey: asInstinctDaemonBreakerKey({ brainEnv: input.brainEnv }),
    }),
  });
  return record?.open ?? false;
};
