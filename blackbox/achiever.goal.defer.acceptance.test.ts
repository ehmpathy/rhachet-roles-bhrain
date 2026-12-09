import { given, then, when } from 'test-fns';

import { execAsync, genTempDirForGoals, invokeGoalSkill } from './.test/invokeGoalSkill';

const setGoal = (input: { cwd: string; args: Record<string, string> }) =>
  invokeGoalSkill({
    skill: 'goal.memory.set',
    args: { scope: 'repo', ...input.args },
    cwd: input.cwd,
  });

describe('achiever goal defer (the commander says pause)', () => {
  given('[case1] an inflight goal, on a branch', () => {
    const cwd = genTempDirForGoals({ slug: 'achiever-defer' });

    when('[t0] the goal is deferred with no when', () => {
      then('the set refuses and names the flag to add', async () => {
        await execAsync('git checkout -B feat/defer', { cwd });
        await setGoal({
          cwd,
          args: {
            slug: 'pause-me',
            'why.ask': 'ship the notes',
            'why.purpose': 'readers need them',
            'why.benefit': 'the release reads well',
            'what.outcome': 'notes are published',
            'how.task': 'write and publish',
            'how.gate': 'true',
            'status.choice': 'inflight',
            'status.reason': 'start now',
            source: 'peer:human',
          },
        });
        const result = await setGoal({
          cwd,
          args: { slug: 'pause-me', 'status.choice': 'deferred' },
        });
        expect(result.code).toEqual(2);
        expect(result.stderr).toContain('✋ ConstraintError');
        expect(result.stderr).toContain('owes a reason');
        expect(result.stderr).toContain('--status.when');
        expect(result.stderr).toMatchSnapshot();
      });
    });

    when('[t1] the goal is deferred with a when', () => {
      then('the set passes', async () => {
        const result = await setGoal({
          cwd,
          args: {
            slug: 'pause-me',
            'status.choice': 'deferred',
            'status.when': 'the commander returns',
          },
        });
        expect(result.code).toEqual(0);
        expect(result.stdout).toMatchSnapshot();
      });
    });

    when('[t2] the next session boots', () => {
      then('the boot lists the deferred goal and when it resumes', async () => {
        const result = await invokeGoalSkill({
          skill: 'goal.triage.next',
          args: { when: 'hook.onBoot', scope: 'repo' },
          cwd,
        });
        expect(result.code).toEqual(0);
        expect(result.stdout).toContain('deferred (1)');
        expect(result.stdout).toContain('slug = pause-me');
        expect(result.stdout).toContain('resumes = the commander returns');
        expect(result.stdout).toMatchSnapshot();
      });
    });
  });
});
