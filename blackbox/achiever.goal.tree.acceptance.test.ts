import * as fs from 'fs/promises';
import { MalfunctionError } from 'helpful-errors';
import * as path from 'path';
import { given, then, when } from 'test-fns';

import {
  execAsync,
  genTempDirForGoals,
  invokeGoalSkill,
} from './.test/invokeGoalSkill';

const setGoal = (input: { cwd: string; args: Record<string, string> }) =>
  invokeGoalSkill({
    skill: 'goal.memory.set',
    args: { scope: 'repo', ...input.args },
    cwd: input.cwd,
  });

const readGoalYaml = async (input: { cwd: string; slug: string }) => {
  const files = await fs.readdir(path.join(input.cwd, '.goals'), {
    recursive: true,
  });
  const file = files.find((name) => name.endsWith(`.${input.slug}.goal.yaml`));
  if (!file)
    throw new MalfunctionError('the goal yaml is absent after the set', {
      slug: input.slug,
      hint: 'check the set output; the file lands under .goals/',
    });
  return fs.readFile(path.join(input.cwd, '.goals', file), 'utf-8');
};

describe('achiever goal tree faces', () => {
  given('[case0] the two tree faces', () => {
    const SKILLS_DIR = path.join(
      process.cwd(),
      'dist/domain.roles/achiever/skills',
    );

    when('[t0] each face runs with --help', () => {
      then('goal.tree.set prints its usage and exits 0', async () => {
        const { stdout } = await execAsync(
          `bash ${SKILLS_DIR}/goal.tree.set.sh --help`,
          { cwd: process.cwd() },
        );
        expect(stdout).toContain('--blocked-by');
        expect(stdout).toMatchSnapshot();
      });

      then('goal.tree.get prints its usage and exits 0', async () => {
        const { stdout } = await execAsync(
          `bash ${SKILLS_DIR}/goal.tree.get.sh --help`,
          { cwd: process.cwd() },
        );
        expect(stdout).toContain('goal.tree.get');
        expect(stdout).toMatchSnapshot();
      });
    });
  });

  given('[case1] a goal made under a parent, with blends and blockers', () => {
    const cwd = genTempDirForGoals({ slug: 'achiever-tree' });

    when('[t0] the goal is set with the three link flags', () => {
      then('the links persist in the goal record', async () => {
        await execAsync('git checkout -B feat/tree', { cwd });
        const result = await setGoal({
          cwd,
          args: {
            slug: 'child',
            'why.ask': 'split the work',
            'why.purpose': 'one act per goal',
            'why.benefit': 'each close is proven',
            'what.outcome': 'the child is done',
            'how.task': 'do the child',
            'how.gate': 'true',
            under: 'parent',
            blends: 'peer-a, peer-b',
            'blocked-by': 'prior',
            source: 'peer:human',
          },
        });
        expect(result.code).toEqual(0);
        const yaml = await readGoalYaml({ cwd, slug: 'child' });
        expect(yaml).toContain("under: 'parent'");
        expect(yaml).toContain("- 'peer-a'");
        expect(yaml).toContain("- 'peer-b'");
        expect(yaml).toContain("- 'prior'");
        expect(result.stdout).toMatchSnapshot();
      });
    });

    when('[t1] a status update names no link flag', () => {
      then('the goal keeps every link it held', async () => {
        const result = await setGoal({
          cwd,
          args: {
            slug: 'child',
            'status.choice': 'inflight',
            'status.reason': 'start now',
          },
        });
        expect(result.code).toEqual(0);
        const yaml = await readGoalYaml({ cwd, slug: 'child' });
        expect(yaml).toContain("under: 'parent'");
        expect(yaml).toContain("- 'prior'");
        expect(result.stdout).toMatchSnapshot();
      });
    });

    when('[t2] the goal is set under another parent', () => {
      then('the parent changes and the other links stay', async () => {
        const result = await setGoal({
          cwd,
          args: { slug: 'child', under: 'other-parent' },
        });
        expect(result.code).toEqual(0);
        const yaml = await readGoalYaml({ cwd, slug: 'child' });
        expect(yaml).toContain("under: 'other-parent'");
        expect(yaml).toContain("- 'prior'");
        expect(result.stdout).toMatchSnapshot();
      });
    });
  });
});
