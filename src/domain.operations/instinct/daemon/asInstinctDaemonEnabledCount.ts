import type { InstinctsState } from '../asInstinctsStateFromText';

/**
 * .what = how many instincts are switched on for the roles a session runs
 * .why = `get` shows it beside the cursor; a session with none enabled costs zero asks
 */
export const asInstinctDaemonEnabledCount = (input: {
  roles: string[];
  state: InstinctsState;
}): number =>
  input.roles
    .map(
      (role) =>
        Object.values(input.state[role] ?? {}).filter(
          (phase) => phase === 'enabled',
        ).length,
    )
    .reduce((sum, count) => sum + count, 0);
