import { asSettingsWithoutHookDeclared } from './asSettingsWithoutHookDeclared';
import type { ClaudeHookDeclared } from './ClaudeHookDeclared';
import type { ClaudeSettingsOfRepo } from './ClaudeSettingsOfRepo';

/**
 * .what = a settings object that holds exactly one copy of the declared entry
 * .why = `on` converges: an older body, a second copy, or a hand copy under another author is
 *        replaced, so after any run the file holds one entry rhachet will not prune
 *
 * .note = the entry rides in its own `{ matcher, hooks }` block at the end of its event's list,
 *         so the other hooks of that event keep their order
 */
export const asSettingsWithHookDeclared = (input: {
  settings: ClaudeSettingsOfRepo | null;
  declared: ClaudeHookDeclared;
}): ClaudeSettingsOfRepo => {
  // start from a slate with no copy of the entry
  const settingsClean = asSettingsWithoutHookDeclared({
    settings: input.settings,
    declared: input.declared,
  });

  // append the declared entry to its event
  const hooks = settingsClean.hooks ?? {};
  const blocksOfEvent = hooks[input.declared.event] ?? [];
  return {
    ...settingsClean,
    hooks: {
      ...hooks,
      [input.declared.event]: [
        ...blocksOfEvent,
        {
          matcher: input.declared.matcher,
          hooks: [{ ...input.declared.hook }],
        },
      ],
    },
  };
};
