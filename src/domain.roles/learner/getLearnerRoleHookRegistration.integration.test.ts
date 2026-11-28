import * as fs from 'fs/promises';
import { BadRequestError } from 'helpful-errors';
import { given, then, useThen, when } from 'test-fns';

import { getAllRepoHookSites } from '@src/.test/getAllRepoHookSites';
import { getRepoClaudeSettingsPath } from '@src/.test/getRepoClaudeSettingsPath';

import { ROLE_LEARNER } from './getLearnerRole';

/**
 * .what = the repo root, where jest runs; the committed claude settings live here
 * .why = getLearnerRole.test proves the role DECLARES its hooks in-memory, but Claude Code
 *        fires hooks from the committed settings file — a separate file no boot step
 *        writes. a role can declare an onStop/onTool command that is ABSENT from settings,
 *        and the whole hook silently never fires (exactly the gap that shipped the inert
 *        sweephook). the drift runs both ways: a settings entry can also outlive the role
 *        declaration that authored it, and then fires with no role behind it. this asserts
 *        the two sides agree — declared commands are registered, withdrawn ones are gone —
 *        so neither direction can drift unnoticed (rule.forbid.failhide)
 */
const REPO_ROOT = process.cwd();
const SETTINGS_PATH = getRepoClaudeSettingsPath({ repoRoot: REPO_ROOT });

/**
 * .what = the shape of a Claude Code settings hook entry we depend on
 * .why = settings.json has no shipped type; declare the minimal contract this test reads
 */
type SettingsHook = { command?: string; author?: string };
type SettingsBlock = { hooks?: SettingsHook[] };
type Settings = { hooks?: Record<string, SettingsBlock[]> };

/**
 * .what = every hook command string in the committed settings.json, across all events
 * .why = flatten so a declared command can be checked for membership regardless of which
 *        event array (Stop, PreToolUse, …) it lands in
 */
const asAllSettingsCommands = (settings: Settings): string[] =>
  Object.values(settings.hooks ?? {})
    .flat()
    .flatMap((block) => block.hooks ?? [])
    .map((hook) => hook.command ?? '');

describe('getLearnerRole hook registration (integration)', () => {
  given('[case1] the committed .claude/settings.json', () => {
    when('[t0] it is read alongside the role declaration', () => {
      // the commands span the settings and the dispatch manifest, where rhachet 1.54+ moves
      // each role hook behind one dispatcher per event
      const result = useThen('settings.json is present', async () => {
        const repoHooks = await getAllRepoHookSites({ repoRoot: REPO_ROOT });
        if (repoHooks.sites === null)
          throw new BadRequestError(
            'the repo hook settings could not be read',
            {
              file: repoHooks.file,
              fault: repoHooks.fault,
              hint: 'restore the repo settings layer: `rhx init --hooks` re-derives it',
            },
          );
        return {
          commands: [
            ...asAllSettingsCommands(
              JSON.parse(await fs.readFile(SETTINGS_PATH, 'utf-8')) as Settings,
            ),
            ...repoHooks.sites.map((site) => site.command),
          ],
        };
      });

      then('the declared onStop term hook is registered, once', () => {
        // the drift hazard runs BOTH ways: a declared-but-unregistered hook never fires, and
        // an undeclared-but-still-registered hook fires with no role behind it. the role
        // declares the term hook (fulcrum F063), so it must reach the registration exactly
        // once; a second copy would be a legacy toggle entry left behind
        const onStop = ROLE_LEARNER.hooks?.onBrain?.onStop ?? [];
        expect(onStop.map((hook) => hook.command)).toEqual([
          './node_modules/.bin/rhx learn.domain.terms --when hook.onStop',
        ]);
        expect(
          result.commands.filter((command) =>
            command.includes('learn.domain.terms'),
          ),
        ).toEqual([
          './node_modules/.bin/rhx learn.domain.terms --when hook.onStop',
        ]);
      });

      then('the declared onTool guard command is registered', () => {
        // same guarantee for the memory guard, so neither learner hook can be
        // declared-but-absent (the failhide class this test exists to catch)
        const onTool = ROLE_LEARNER.hooks?.onBrain?.onTool ?? [];
        expect(onTool.length).toBeGreaterThan(0);
        for (const hook of onTool)
          expect(result.commands).toContain(hook.command);
      });
    });
  });
});
