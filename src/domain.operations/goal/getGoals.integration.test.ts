import * as fs from 'fs/promises';
import * as os from 'os';
import * as path from 'path';
import { given, then, when } from 'test-fns';

import {
  AchieverGoal,
  AchieverGoalHow,
  AchieverGoalStatus,
  AchieverGoalWhat,
  AchieverGoalWhy,
} from '@src/domain.objects/Achiever/AchieverGoal';

import { getGoals } from './getGoals';
import { setGoal, setGoalStatus } from './setGoal';

describe('getGoals.integration', () => {
  given('[case1] read all goals', () => {
    const tempDir = path.join(os.tmpdir(), `test-getGoals-all-${Date.now()}`);

    afterEach(async () => {
      await fs.rm(tempDir, { recursive: true, force: true });
    });

    when('[t0] multiple goals exist', () => {
      then('all goals are returned', async () => {
        // create two goals
        const goal1 = new AchieverGoal({
          slug: 'goal-one',
          why: new AchieverGoalWhy({
            ask: 'first ask',
            purpose: 'first purpose',
            benefit: 'first benefit',
          }),
          what: new AchieverGoalWhat({ outcome: 'first outcome' }),
          how: new AchieverGoalHow({ task: 'first task', gate: 'first gate' }),
          status: new AchieverGoalStatus({
            choice: 'enqueued',
            reason: 'triage',
          }),
          source: 'peer:human',
          createdAt: '2026-04-02',
          updatedAt: '2026-04-02',
        });

        const goal2 = new AchieverGoal({
          slug: 'goal-two',
          why: new AchieverGoalWhy({
            ask: 'second ask',
            purpose: 'second purpose',
            benefit: 'second benefit',
          }),
          what: new AchieverGoalWhat({ outcome: 'second outcome' }),
          how: new AchieverGoalHow({
            task: 'second task',
            gate: 'second gate',
          }),
          status: new AchieverGoalStatus({
            choice: 'inflight',
            reason: 'started',
          }),
          source: 'peer:human',
          createdAt: '2026-04-02',
          updatedAt: '2026-04-02',
        });

        await setGoal({ goal: goal1, scopeDir: tempDir });
        await setGoal({ goal: goal2, scopeDir: tempDir });

        const result = await getGoals({ scopeDir: tempDir });

        expect(result.goals).toHaveLength(2);
        expect(result.goals.map((g) => g.slug).sort()).toEqual([
          'goal-one',
          'goal-two',
        ]);
      });
    });

    when('[t1] no goals exist', () => {
      then('empty list is returned', async () => {
        await fs.mkdir(tempDir, { recursive: true });

        const result = await getGoals({ scopeDir: tempDir });

        expect(result.goals).toHaveLength(0);
      });
    });

    when('[t2] directory does not exist', () => {
      then('empty list is returned', async () => {
        const result = await getGoals({
          scopeDir: path.join(tempDir, 'nonexistent'),
        });

        expect(result.goals).toHaveLength(0);
      });
    });
  });

  given('[case2] filter by status', () => {
    const tempDir = path.join(
      os.tmpdir(),
      `test-getGoals-filter-${Date.now()}`,
    );

    afterEach(async () => {
      await fs.rm(tempDir, { recursive: true, force: true });
    });

    when('[t0] filter by inflight status', () => {
      then('only inflight goals are returned', async () => {
        // create goals with different statuses
        const enqueuedGoal = new AchieverGoal({
          slug: 'enqueued-goal',
          why: new AchieverGoalWhy({
            ask: 'ask',
            purpose: 'purpose',
            benefit: 'benefit',
          }),
          what: new AchieverGoalWhat({ outcome: 'outcome' }),
          how: new AchieverGoalHow({ task: 'task', gate: 'gate' }),
          status: new AchieverGoalStatus({ choice: 'enqueued', reason: 'new' }),
          source: 'peer:human',
          createdAt: '2026-04-02',
          updatedAt: '2026-04-02',
        });

        const inflightGoal = new AchieverGoal({
          slug: 'inflight-goal',
          why: new AchieverGoalWhy({
            ask: 'ask',
            purpose: 'purpose',
            benefit: 'benefit',
          }),
          what: new AchieverGoalWhat({ outcome: 'outcome' }),
          how: new AchieverGoalHow({ task: 'task', gate: 'gate' }),
          status: new AchieverGoalStatus({
            choice: 'inflight',
            reason: 'started',
          }),
          source: 'peer:human',
          createdAt: '2026-04-02',
          updatedAt: '2026-04-02',
        });

        await setGoal({ goal: enqueuedGoal, scopeDir: tempDir });
        await setGoal({ goal: inflightGoal, scopeDir: tempDir });

        const result = await getGoals({
          scopeDir: tempDir,
          filter: { status: 'inflight' },
        });

        expect(result.goals).toHaveLength(1);
        expect(result.goals[0]?.slug).toEqual('inflight-goal');
      });
    });
  });

  given('[case3] filter by slug', () => {
    const tempDir = path.join(os.tmpdir(), `test-getGoals-slug-${Date.now()}`);

    afterEach(async () => {
      await fs.rm(tempDir, { recursive: true, force: true });
    });

    when('[t0] filter by specific slug', () => {
      then('only that goal is returned', async () => {
        const goal1 = new AchieverGoal({
          slug: 'target-goal',
          why: new AchieverGoalWhy({
            ask: 'target ask',
            purpose: 'target purpose',
            benefit: 'target benefit',
          }),
          what: new AchieverGoalWhat({ outcome: 'target outcome' }),
          how: new AchieverGoalHow({
            task: 'target task',
            gate: 'target gate',
          }),
          status: new AchieverGoalStatus({ choice: 'enqueued', reason: 'new' }),
          source: 'peer:human',
          createdAt: '2026-04-02',
          updatedAt: '2026-04-02',
        });

        const goal2 = new AchieverGoal({
          slug: 'other-goal',
          why: new AchieverGoalWhy({
            ask: 'other ask',
            purpose: 'other purpose',
            benefit: 'other benefit',
          }),
          what: new AchieverGoalWhat({ outcome: 'other outcome' }),
          how: new AchieverGoalHow({ task: 'other task', gate: 'other gate' }),
          status: new AchieverGoalStatus({ choice: 'enqueued', reason: 'new' }),
          source: 'peer:human',
          createdAt: '2026-04-02',
          updatedAt: '2026-04-02',
        });

        await setGoal({ goal: goal1, scopeDir: tempDir });
        await setGoal({ goal: goal2, scopeDir: tempDir });

        const result = await getGoals({
          scopeDir: tempDir,
          filter: { slug: 'target-goal' },
        });

        expect(result.goals).toHaveLength(1);
        expect(result.goals[0]?.slug).toEqual('target-goal');
        expect(result.goals[0]?.why?.ask).toEqual('target ask');
      });
    });
  });

  given('[case5] deterministic order across reads', () => {
    // .why = regression guard; getGoals once used raw fs.readdir order which
    //        varies per machine/run and leaked into acceptance snapshots.
    //        goal filenames carry a numeric offset prefix, so a lexical sort
    //        yields a stable, meaningful (creation) order.
    const tempDir = path.join(os.tmpdir(), `test-getGoals-order-${Date.now()}`);

    afterEach(async () => {
      await fs.rm(tempDir, { recursive: true, force: true });
    });

    when('[t0] multiple goals exist', () => {
      then('returns the same order on every read', async () => {
        const slugs = ['gamma-goal', 'alpha-goal', 'beta-goal'];
        for (const slug of slugs) {
          await setGoal({
            goal: new AchieverGoal({
              slug,
              why: new AchieverGoalWhy({
                ask: 'ask',
                purpose: 'purpose',
                benefit: 'benefit',
              }),
              what: new AchieverGoalWhat({ outcome: 'outcome' }),
              how: new AchieverGoalHow({ task: 'task', gate: 'gate' }),
              status: new AchieverGoalStatus({
                choice: 'enqueued',
                reason: 'new',
              }),
              source: 'peer:human',
              createdAt: '2026-04-02',
              updatedAt: '2026-04-02',
            }),
            scopeDir: tempDir,
          });
        }

        // read twice; order must be identical and deterministic
        const first = await getGoals({ scopeDir: tempDir });
        const second = await getGoals({ scopeDir: tempDir });

        const firstOrder = first.goals.map((g) => g.slug);
        const secondOrder = second.goals.map((g) => g.slug);
        expect(firstOrder).toEqual(secondOrder);
        // each goal gets a strictly-monotonic offset (max extant + 1), so the
        // order is creation order — the order the slugs were written above
        expect(firstOrder).toEqual(['gamma-goal', 'alpha-goal', 'beta-goal']);
      });
    });
  });

  given('[case4] status from flag file', () => {
    const tempDir = path.join(
      os.tmpdir(),
      `test-getGoals-status-${Date.now()}`,
    );

    afterEach(async () => {
      await fs.rm(tempDir, { recursive: true, force: true });
    });

    when('[t0] goal status is updated via setGoalStatus', () => {
      then('getGoals returns updated status', async () => {
        // create goal with enqueued status
        const goal = new AchieverGoal({
          slug: 'status-test',
          why: new AchieverGoalWhy({
            ask: 'ask',
            purpose: 'purpose',
            benefit: 'benefit',
          }),
          what: new AchieverGoalWhat({ outcome: 'outcome' }),
          how: new AchieverGoalHow({
            task: 'task',
            gate: 'gate',
            gateSelfAttestedWhy: 'the gate is a stand-in word in this fixture',
          }),
          status: new AchieverGoalStatus({
            choice: 'enqueued',
            reason: 'initial',
          }),
          source: 'peer:human',
          createdAt: '2026-04-02',
          updatedAt: '2026-04-02',
        });

        await setGoal({ goal, scopeDir: tempDir });

        // verify enqueued
        let result = await getGoals({ scopeDir: tempDir });
        expect(result.goals[0]?.status.choice).toEqual('enqueued');

        // update to fulfilled
        await setGoalStatus({
          slug: 'status-test',
          status: { choice: 'fulfilled', reason: 'completed' },
          scopeDir: tempDir,
        });

        // verify fulfilled
        result = await getGoals({ scopeDir: tempDir });
        expect(result.goals[0]?.status.choice).toEqual('fulfilled');
        expect(result.goals[0]?.status.reason).toEqual('completed');
      });
    });
  });
});
