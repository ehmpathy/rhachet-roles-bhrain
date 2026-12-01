import type { HookDeclaredStatus } from './getOneHookDeclaredState';

/**
 * .what = the no-op a toggle settles at, or null when a write is owed
 * .why = one rule for both reads: the lock-free look that lets a no-op skip the hold, and the
 *        re-read under the hold that decides for real
 */
export const asHookToggleNoopOutcome = (input: {
  mode: 'on' | 'off';
  status: HookDeclaredStatus;
}): 'already-enabled' | 'already-disabled' | null => {
  if (input.mode === 'on' && input.status === 'current')
    return 'already-enabled';
  if (input.mode === 'off' && input.status === 'off') return 'already-disabled';
  return null;
};
