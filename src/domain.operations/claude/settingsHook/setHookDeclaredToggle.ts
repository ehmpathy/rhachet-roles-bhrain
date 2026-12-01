import { ConstraintError } from 'helpful-errors';

import { asHookAuthors } from './asHookAuthors';
import { asHookToggleNoopOutcome } from './asHookToggleNoopOutcome';
import { asSettingsWithHookDeclared } from './asSettingsWithHookDeclared';
import { asSettingsWithoutHookDeclared } from './asSettingsWithoutHookDeclared';
import type { ClaudeHookDeclared } from './ClaudeHookDeclared';
import { getOneClaudeSettings } from './getOneClaudeSettings';
import {
  type ClaudeSettingsTarget,
  getOneClaudeSettingsTarget,
} from './getOneClaudeSettingsTarget';
import { getOneHookDeclaredState } from './getOneHookDeclaredState';
import { setClaudeSettings } from './setClaudeSettings';
import { withClaudeSettingsHold } from './withClaudeSettingsHold';

/**
 * .what = what one `on` or `off` did
 * .why = the cli names the outcome, the file, and any foreign authors it removed
 */
export type HookToggleOutcome =
  | 'added'
  | 'updated'
  | 'removed'
  | 'already-enabled'
  | 'already-disabled';

/**
 * .what = turn one declared hook entry on or off in this repo's claude settings
 * .why = the one write path for every toggle skill (learn.terms.hook, instinct.of): read,
 *        decide, and write inside rhachet's hold on the file, so a concurrent `rhx init` or a
 *        second toggle never interleaves
 *
 * .note = `skill` names the caller in every refusal, so a human reads which command refused
 * .note = idempotent: `on` over a current entry and `off` over no entry write naught, and an
 *         absent target is never created by `off`
 * .note = the target is picked to choose the key, then picked again under the hold. a layout
 *         that flipped between the two (a concurrent `rhx init` that split it) is refused, so
 *         the write never lands on a path rhachet no longer reads
 * .note = a no-op is settled by a lock-free look first, so it never waits behind a live
 *         rhachet write and never makes the lock dir in a repo that never asked. rhachet
 *         writes by atomic swap, so the look reads a whole file, as `get` does
 */
export const setHookDeclaredToggle = async (input: {
  repoRoot: string;
  mode: 'on' | 'off';
  declared: ClaudeHookDeclared;
  skill: string;
}): Promise<{
  outcome: HookToggleOutcome;
  target: ClaudeSettingsTarget;
  authorsRemoved: string[];
}> => {
  const targetToLock = getOneClaudeSettingsTarget({
    repoRoot: input.repoRoot,
    skill: input.skill,
  });

  // settle a no-op with no hold
  const noopSeen = asHookToggleNoopOutcome({
    mode: input.mode,
    status: getOneHookDeclaredState({
      settings: await getOneClaudeSettings({
        ...targetToLock,
        skill: input.skill,
      }),
      declared: input.declared,
    }).status,
  });
  if (noopSeen)
    return { outcome: noopSeen, target: targetToLock, authorsRemoved: [] };

  return withClaudeSettingsHold({
    repoRoot: input.repoRoot,
    path: targetToLock.path,
    pathShown: targetToLock.pathShown,
    skill: input.skill,
    logic: async () => {
      // confirm the held key still names the target
      const target = getOneClaudeSettingsTarget({
        repoRoot: input.repoRoot,
        skill: input.skill,
      });
      if (target.path !== targetToLock.path)
        throw new ConstraintError(
          `the settings file moved to a new path while ${input.skill} waited, so it changed no file`,
          {
            settings: target.pathShown,
            hint: 'rerun the command; it will write the new path',
          },
        );

      // read the state under the hold
      const settings = await getOneClaudeSettings({
        ...target,
        skill: input.skill,
      });
      const state = getOneHookDeclaredState({
        settings,
        declared: input.declared,
      });
      const authorsFound = asHookAuthors({ hooks: state.found });

      // a no-op decided under the hold writes naught
      const noop = asHookToggleNoopOutcome({
        mode: input.mode,
        status: state.status,
      });
      if (noop) return { outcome: noop, target, authorsRemoved: [] };

      // on: converge to the one declared entry; any copy it replaced is named
      if (input.mode === 'on') {
        await setClaudeSettings({
          path: target.path,
          settings: asSettingsWithHookDeclared({
            settings,
            declared: input.declared,
          }),
        });
        return {
          outcome: state.status === 'off' ? 'added' : 'updated',
          target,
          authorsRemoved: authorsFound,
        };
      }

      // off: remove every entry that runs the declared hook
      await setClaudeSettings({
        path: target.path,
        settings: asSettingsWithoutHookDeclared({
          settings,
          declared: input.declared,
        }),
      });
      return { outcome: 'removed', target, authorsRemoved: authorsFound };
    },
  });
};
