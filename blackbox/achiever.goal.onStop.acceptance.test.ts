import * as fs from 'fs/promises';
import * as path from 'path';
import { given, then, when } from 'test-fns';

import {
  execAsync,
  genTempDirForGoals,
  invokeGoalSkill,
} from './.test/invokeGoalSkill';

const talk = (input: { cwd: string; prompt: string }) =>
  invokeGoalSkill({
    skill: 'goal.triage.infer',
    args: { when: 'hook.onTalk', scope: 'repo' },
    cwd: input.cwd,
    stdin: JSON.stringify({ prompt: input.prompt }),
  });

const stop = (input: { cwd: string }) =>
  invokeGoalSkill({
    skill: 'goal.triage.infer',
    args: { when: 'hook.onStop', scope: 'repo' },
    cwd: input.cwd,
  });

describe('achiever goal onStop (clamp 1 and the main hold)', () => {
  given('[case1] an ask with no goal, on a branch', () => {
    const cwd = genTempDirForGoals({ slug: 'achiever-onstop-uncovered' });

    when('[t0] the stop runs', () => {
      then('it holds the stop and names the uncovered ask', async () => {
        await execAsync('git checkout -b feat/onstop-uncovered', { cwd });
        await talk({ cwd, prompt: 'please fix the login bug' });
        const result = await stop({ cwd });
        expect(result.code).toEqual(2);
        expect(result.stderr).toContain('uncovered asks = 1');
        expect(result.stderr).toMatchSnapshot();
      });
    });
  });

  given('[case2] an order that arrives while the clone sits on main', () => {
    const cwd = genTempDirForGoals({ slug: 'achiever-onstop-main-hold' });

    when('[t0] the talk hook runs on main', () => {
      then('the ask is held, not thrown away', async () => {
        await execAsync('git checkout -B main', { cwd });
        const result = await talk({ cwd, prompt: 'ship the release notes' });
        expect(result.code).toEqual(0);
        expect(result.stderr).toContain('✋ ConstraintError: this order was not recorded');
        expect(result.stderr).toContain('order: "ship the release notes"');
        expect(result.stderr).toContain('git checkout -b <branch>');
        const held = await fs.readFile(
          path.join(cwd, '.goals/.hold/asks.inventory.jsonl'),
          'utf-8',
        );
        expect(held).toContain('ship the release notes');
        expect(result.stderr).toMatchSnapshot();
      });
    });

    when('[t1] the stop runs on main', () => {
      then('it holds the stop until a branch can hold the ask', async () => {
        const result = await stop({ cwd });
        expect(result.code).toEqual(2);
        expect(result.stderr).toContain('held asks = 1');
        expect(result.stderr).toMatchSnapshot();
      });
    });

    when('[t2] the clone branches and the stop runs', () => {
      then('the held ask joins the branch scope, and the stop holds on it', async () => {
        await execAsync('git checkout -b feat/after-hold', { cwd });
        const result = await stop({ cwd });
        expect(result.code).toEqual(2);
        expect(result.stderr).toContain('uncovered asks = 1');
        const left = await fs
          .readFile(
            path.join(cwd, '.goals/.hold/asks.inventory.jsonl'),
            'utf-8',
          )
          .catch(() => null);
        expect(left).toBeNull();
        expect(result.stderr).toMatchSnapshot();
      });
    });
  });
});
