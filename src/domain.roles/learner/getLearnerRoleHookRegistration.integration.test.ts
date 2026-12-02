import { BadRequestError } from 'helpful-errors';
import { given, then, useThen, when } from 'test-fns';

import { getAllRepoClaudeHookSites } from '@src/.test/getAllRepoClaudeHookSites';

import { ROLE_LEARNER } from './getLearnerRole';

/**
 * .what = the repo root, where jest runs; the committed claude hooks live here
 * .why = getLearnerRole.test proves the role DECLARES its hooks in-memory, but Claude Code
 *        fires hooks from the committed hook registration — files no boot step writes. a
 *        role can declare an onStop/onTool command that is ABSENT from them, and the whole
 *        hook silently never fires (exactly the gap that shipped the inert sweephook). the
 *        drift runs both ways: a registered entry can also outlive the role declaration
 *        that authored it, and then fires with no role behind it. this asserts the two
 *        sides agree — declared commands are registered, withdrawn ones are gone — so
 *        neither direction can drift unnoticed (rule.forbid.failhide)
 *
 * .note = the registration is read via `getAllRepoClaudeHookSites`, which covers both the
 *         settings layer and rhachet's dispatch manifest
 */
const REPO_ROOT = process.cwd();

describe('getLearnerRole hook registration (integration)', () => {
  given('[case1] the committed claude hook registration', () => {
    when('[t0] it is read alongside the role declaration', () => {
      const result = useThen('the hook sites are read', async () => {
        const { file, sites } = await getAllRepoClaudeHookSites({
          repoRoot: REPO_ROOT,
        });
        // .why `BadRequestError` = this repo's caller-must-fix class, with metadata
        if (sites === null)
          throw new BadRequestError(
            'the claude hook settings could not be read or parsed',
            {
              expected: file,
              hint: 'run `rhx init --hooks` to re-derive them',
            },
          );
        return { commands: sites.map((site) => site.command) };
      });

      then('the withdrawn onStop sweephook is absent from both sides', () => {
        // the domain-term sweephook was withdrawn. the drift hazard runs BOTH ways:
        // a declared-but-unregistered hook never fires, and an undeclared-but-still-
        // registered hook fires with no role behind it. so the withdrawal is only
        // real when the declaration AND the registered entry are gone together
        const onStop = ROLE_LEARNER.hooks?.onBrain?.onStop ?? [];
        expect(onStop).toHaveLength(0);
        expect(
          result.commands.filter((command) =>
            command.includes('learn.domain.terms'),
          ),
        ).toEqual([]);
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
