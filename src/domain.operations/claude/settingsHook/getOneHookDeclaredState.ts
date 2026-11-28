import {
  asHookDeclaredDrift,
  type HookDeclaredStatus,
} from './asHookDeclaredDrift';
import { asHooksOfDeclared } from './asHooksOfDeclared';
import type { ClaudeHookDeclared } from './ClaudeHookDeclared';
import type {
  ClaudeHookOfRepo,
  ClaudeSettingsOfRepo,
} from './ClaudeSettingsOfRepo';

export type { HookDeclaredStatus } from './asHookDeclaredDrift';

/**
 * .what = the declared entry's state in a parsed settings object
 * .why = one read every verb shares: `get` reports it, `on` and `off` decide from it whether
 *        to write
 *
 * .note = `status` is `off` when no inner hook runs the entry, `current` when exactly one does
 *         and it is the declared one, and `drifted` otherwise: a second copy, an older body, or
 *         a foreign author, which `on` rewrites and `get` names
 */
export const getOneHookDeclaredState = (input: {
  settings: ClaudeSettingsOfRepo | null;
  declared: ClaudeHookDeclared;
}): {
  status: HookDeclaredStatus;
  drift: number;
  found: ClaudeHookOfRepo[];
  drifted: ClaudeHookOfRepo[];
} => {
  const found = asHooksOfDeclared(input);
  const { status, drift, drifted } = asHookDeclaredDrift({
    found,
    declared: input.declared,
  });
  return { status, drift, found, drifted };
};
