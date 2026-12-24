import * as fs from 'fs/promises';
import * as os from 'os';
import * as path from 'path';
import { given, then, useThen, when } from 'test-fns';

import {
  AchieverGoal,
  AchieverGoalHow,
  AchieverGoalStatus,
  AchieverGoalWhat,
  AchieverGoalWhy,
} from '@src/domain.objects/Achiever/AchieverGoal';

import { getGoals } from './getGoals';
import { setGoal, setGoalStatus } from './setGoal';

const genGoal = (input: { slug: string; under?: string }): AchieverGoal =>
  new AchieverGoal({
    slug: input.slug,
    why: new AchieverGoalWhy({
      ask: 'ask',
      purpose: 'purpose',
      benefit: 'benefit',
    }),
    what: new AchieverGoalWhat({ outcome: 'outcome' }),
    how: new AchieverGoalHow({ task: 'task', gate: 'true' }),
    status: new AchieverGoalStatus({ choice: 'enqueued', reason: 'initial' }),
    under: input.under,
    blends: input.under ? ['peer-goal'] : undefined,
    blockedBy: input.under ? ['prior-goal'] : undefined,
    source: 'peer:human',
    createdAt: '2026-04-02',
    updatedAt: '2026-04-02',
  });

const asScopeDir = (): Promise<string> =>
  fs.mkdtemp(path.join(os.tmpdir(), 'goal-tree-'));

describe('goal tree links', () => {
  given(
    '[case1] a goal written under a parent, with blends and blockers',
    () => {
      when('[t0] the goal is read back', () => {
        const result = useThen('set, then get', async () => {
          const scopeDir = await asScopeDir();
          await setGoal({
            goal: genGoal({ slug: 'child', under: 'parent' }),
            scopeDir,
          });
          return getGoals({ scopeDir });
        });

        then(
          'under, blends, and blockedBy round trip through the store',
          () => {
            expect(result.goals[0]).toMatchObject({
              under: 'parent',
              blends: ['peer-goal'],
              blockedBy: ['prior-goal'],
            });
          },
        );
      });

      when('[t1] its status changes', () => {
        const result = useThen('set, set status, get', async () => {
          const scopeDir = await asScopeDir();
          await setGoal({
            goal: genGoal({ slug: 'child', under: 'parent' }),
            scopeDir,
          });
          await setGoalStatus({
            slug: 'child',
            status: { choice: 'inflight', reason: 'started' },
            scopeDir,
          });
          return getGoals({ scopeDir });
        });

        then('the status change keeps the links the goal already holds', () => {
          expect(result.goals[0]).toMatchObject({
            under: 'parent',
            blends: ['peer-goal'],
            blockedBy: ['prior-goal'],
          });
        });
      });
    },
  );

  given('[case2] a goal written with no links', () => {
    when('[t0] the goal is read back', () => {
      const result = useThen('set, then get', async () => {
        const scopeDir = await asScopeDir();
        await setGoal({ goal: genGoal({ slug: 'solo' }), scopeDir });
        return getGoals({ scopeDir });
      });

      then('it reads with none', () => {
        expect(result.goals[0]?.under).toBeUndefined();
        expect(result.goals[0]?.blockedBy).toBeUndefined();
      });
    });
  });
});
