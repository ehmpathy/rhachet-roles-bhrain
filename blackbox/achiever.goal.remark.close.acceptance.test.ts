import * as fs from 'fs/promises';
import * as path from 'path';

import { given, then, useBeforeAll, useThen, when } from 'test-fns';

import {
  genTempDirForGoals,
  invokeGoalSkill,
  sanitizeGoalOutputForSnapshot,
} from './.test/invokeGoalSkill';
import { execAsync } from './.test/invokeRouteSkill';

/**
 * .what = acceptance for vision case 11: a remark closed in one line
 * .why = a question or remark owes no goal; it owes a stated reason, and a close with no
 *        reason must be refused so no ask leaves the stop by silence
 */
describe('achiever.goal.remark.close', () => {
  given('[case1] a remark that one line answers', () => {
    const scene = useBeforeAll(async () => {
      const tempDir = genTempDirForGoals({ slug: 'remark-close' });

      // link the achiever role
      await execAsync('npx rhachet roles link --role achiever', {
        cwd: tempDir,
      });

      // create feature branch (goals on main are forbidden)
      await execAsync('git checkout -b feat/remark-close', { cwd: tempDir });

      // the commander says a remark
      await invokeGoalSkill({
        skill: 'goal.triage.infer',
        args: { when: 'hook.onTalk' },
        cwd: tempDir,
        stdin: JSON.stringify({ prompt: 'what does the stop hook read?' }),
      });

      // read the ask hash
      const inventoryPath = path.join(
        tempDir,
        '.goals/feat.remark-close/asks.inventory.jsonl',
      );
      const content = await fs.readFile(inventoryPath, 'utf-8');
      const hash = (JSON.parse(content.trim().split('\n')[0]!) as { hash: string })
        .hash;

      return { tempDir, hash };
    });

    when('[t0] the remark is uncovered', () => {
      const res = useThen('run triage', async () =>
        invokeGoalSkill({
          skill: 'goal.triage.infer',
          args: {},
          cwd: scene.tempDir,
        }),
      );

      then('triage shows one uncovered ask', () => {
        expect(res.stdout).toContain('uncovered = 1');
        expect(sanitizeGoalOutputForSnapshot(res.stdout)).toMatchSnapshot();
      });
    });

    when('[t1] the close carries no reason', () => {
      const res = useThen('close with a blank reason', async () =>
        invokeGoalSkill({
          skill: 'goal.memory.set',
          args: { covers: scene.hash, 'closed.why': '  ' },
          cwd: scene.tempDir,
        }),
      );

      then('the close is refused with exit 2', () => {
        expect(res.code).toEqual(2);
        expect(sanitizeGoalOutputForSnapshot(res.stderr)).toMatchSnapshot();
      });

      then('the ask stays uncovered', async () => {
        const triage = await invokeGoalSkill({
          skill: 'goal.triage.infer',
          args: {},
          cwd: scene.tempDir,
        });
        expect(triage.stdout).toContain('uncovered = 1');
      });
    });

    when('[t2] the close states a reason in one line', () => {
      const res = useThen('close with a stated reason', async () =>
        invokeGoalSkill({
          skill: 'goal.memory.set',
          args: {
            covers: scene.hash,
            'closed.why': 'answered in one line: the stop reads the last turn',
          },
          cwd: scene.tempDir,
        }),
      );

      then('the close succeeds with exit 0', () => {
        expect(res.code).toEqual(0);
      });

      then('the output names the ask closed with no goal and its reason', () => {
        expect(res.stdout).toContain('with no goal');
        expect(res.stdout).toContain('answered in one line');
      });

      then('stdout matches snapshot', () => {
        expect(sanitizeGoalOutputForSnapshot(res.stdout)).toMatchSnapshot();
      });

      then('the ask is covered, and triage shows none uncovered', async () => {
        const triage = await invokeGoalSkill({
          skill: 'goal.triage.infer',
          args: {},
          cwd: scene.tempDir,
        });
        expect(triage.stdout).toContain('uncovered = 0');
      });
    });
  });
});
