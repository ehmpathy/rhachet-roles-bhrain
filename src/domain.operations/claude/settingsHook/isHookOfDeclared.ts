import type { ClaudeHookDeclared } from './ClaudeHookDeclared';
import type { ClaudeHookOfRepo } from './ClaudeSettingsOfRepo';

/**
 * .what = whether one inner hook runs the declared entry, whoever wrote it
 * .why = the command fragment is the ownership marker: `off` must leave no stop that runs the
 *        entry, so it matches an older body or a hand copy too
 */
export const isHookOfDeclared = (input: {
  hook: ClaudeHookOfRepo;
  declared: ClaudeHookDeclared;
}): boolean =>
  typeof input.hook.command === 'string' &&
  input.hook.command.includes(input.declared.fragment);
