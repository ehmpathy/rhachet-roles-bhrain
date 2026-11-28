import type { ClaudeHookDeclared } from './ClaudeHookDeclared';
import type {
  ClaudeHookOfRepo,
  ClaudeSettingsOfRepo,
} from './ClaudeSettingsOfRepo';
import { isHookOfDeclared } from './isHookOfDeclared';

/**
 * .what = every inner hook, across every event and matcher block, that runs the declared entry
 * .why = the settings nest hooks by event, then by block; the declared state reads them flat
 */
export const asHooksOfDeclared = (input: {
  settings: ClaudeSettingsOfRepo | null;
  declared: ClaudeHookDeclared;
}): ClaudeHookOfRepo[] =>
  Object.values(input.settings?.hooks ?? {})
    .flat()
    .flatMap((block) => block.hooks ?? [])
    .filter((hook) => isHookOfDeclared({ hook, declared: input.declared }));
