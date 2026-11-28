import { isDeepStrictEqual } from 'node:util';
import type { ClaudeHookDeclared } from './ClaudeHookDeclared';
import type { ClaudeHookOfRepo } from './ClaudeSettingsOfRepo';

/**
 * .what = whether the declared entry is off, on as declared, or on with drift to repair
 */
export type HookDeclaredStatus = 'off' | 'current' | 'drifted';

/**
 * .what = the status, and the entries `on` must replace or remove, of the hooks found
 * .why = `on` is a no-op only when the one entry found is the declared one, whole: a field the
 *        writer adds counts too, and a foreign extra key counts as drift
 * .note = `drifted` is every entry found less the one declared copy kept, if one is there; so two
 *         byte-identical declared copies are a drift of one, never of two
 */
export const asHookDeclaredDrift = (input: {
  found: ClaudeHookOfRepo[];
  declared: ClaudeHookDeclared;
}): {
  status: HookDeclaredStatus;
  drift: number;
  drifted: ClaudeHookOfRepo[];
} => {
  const indexDeclared = input.found.findIndex((hook) =>
    isDeepStrictEqual(hook, input.declared.hook),
  );
  const drifted = input.found.filter((_, index) => index !== indexDeclared);
  if (input.found.length === 0) return { status: 'off', drift: 0, drifted: [] };
  if (drifted.length === 0) return { status: 'current', drift: 0, drifted };
  return { status: 'drifted', drift: drifted.length, drifted };
};
