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

describe('setGoal.integration', () => {
  given('[case1] file system persistence', () => {
    const tempDir = path.join(
      os.tmpdir(),
      `test-setGoal-persist-${Date.now()}`,
    );

    afterEach(async () => {
      await fs.rm(tempDir, { recursive: true, force: true });
    });

    when('[t0] goal is created with full schema', () => {
      then('goal.yaml file exists on disk', async () => {
        const goal = new AchieverGoal({
          slug: 'fix-auth-test',
          why: new AchieverGoalWhy({
            ask: 'fix the flaky test',
            purpose: 'ci should pass',
            benefit: 'team can ship',
          }),
          what: new AchieverGoalWhat({
            outcome: 'auth.test.ts passes reliably',
          }),
          how: new AchieverGoalHow({
            task: 'run test in isolation, find flake source',
            gate: 'test passes 10 consecutive runs',
          }),
          status: new AchieverGoalStatus({
            choice: 'enqueued',
            reason: 'goal created from triage',
          }),
          source: 'peer:human',
          createdAt: '2026-04-02',
          updatedAt: '2026-04-02',
        });

        const result = await setGoal({
          goal,
          scopeDir: tempDir,
        });

        // verify path returned
        expect(result.path).toContain('.fix-auth-test.goal.yaml');

        // verify file exists
        const stat = await fs.stat(result.path);
        expect(stat.isFile()).toBe(true);

        // verify yaml content
        const content = await fs.readFile(result.path, 'utf-8');
        expect(content).toContain('slug:');
        expect(content).toContain('fix-auth-test');
        expect(content).toContain('fix the flaky test');
      });

      then('status flag file exists on disk', async () => {
        const goal = new AchieverGoal({
          slug: 'update-readme',
          why: new AchieverGoalWhy({
            ask: 'update the readme',
            purpose: 'docs should be current',
            benefit: 'new contributors onboard faster',
          }),
          what: new AchieverGoalWhat({
            outcome: 'readme mentions env var',
          }),
          how: new AchieverGoalHow({
            task: 'edit readme, add env var section',
            gate: 'readme contains env var name and example',
          }),
          status: new AchieverGoalStatus({
            choice: 'enqueued',
            reason: 'created from triage',
          }),
          source: 'peer:human',
          createdAt: '2026-04-02',
          updatedAt: '2026-04-02',
        });

        await setGoal({
          goal,
          scopeDir: tempDir,
        });

        // verify status flag exists
        const files = await fs.readdir(tempDir);
        const statusFlag = files.find((f) =>
          f.includes('.status=enqueued.flag'),
        );
        expect(statusFlag).toBeDefined();
      });
    });

    when('[t1] goal is created with coverage', () => {
      then('coverage entries are appended to asks.coverage.jsonl', async () => {
        const goal = new AchieverGoal({
          slug: 'fix-test',
          why: new AchieverGoalWhy({
            ask: 'fix the test',
            purpose: 'ci should pass',
            benefit: 'ship faster',
          }),
          what: new AchieverGoalWhat({
            outcome: 'test passes',
          }),
          how: new AchieverGoalHow({
            task: 'debug and fix',
            gate: 'test passes',
          }),
          status: new AchieverGoalStatus({
            choice: 'enqueued',
            reason: 'triage',
          }),
          source: 'peer:human',
          createdAt: '2026-04-02',
          updatedAt: '2026-04-02',
        });

        const result = await setGoal({
          goal,
          covers: ['hash1', 'hash2'],
          scopeDir: tempDir,
        });

        // verify covered hashes returned
        expect(result.covered).toEqual(['hash1', 'hash2']);

        // verify coverage file exists
        const coveragePath = path.join(tempDir, 'asks.coverage.jsonl');
        const content = await fs.readFile(coveragePath, 'utf-8');
        const lines = content.trim().split('\n');
        expect(lines).toHaveLength(2);

        const parsed = lines.map((line) => JSON.parse(line));
        expect(parsed[0].hash).toEqual('hash1');
        expect(parsed[0].goalSlug).toEqual('fix-test');
        expect(parsed[1].hash).toEqual('hash2');
      });
    });
  });

  given('[case2] goal status update', () => {
    const tempDir = path.join(os.tmpdir(), `test-setGoalStatus-${Date.now()}`);

    afterEach(async () => {
      await fs.rm(tempDir, { recursive: true, force: true });
    });

    when('[t0] goal status is updated', () => {
      then('old status flag is removed, new flag created', async () => {
        // first create a goal
        const goal = new AchieverGoal({
          slug: 'my-goal',
          why: new AchieverGoalWhy({
            ask: 'do the task',
            purpose: 'needs done',
            benefit: 'progress',
          }),
          what: new AchieverGoalWhat({
            outcome: 'task is done',
          }),
          how: new AchieverGoalHow({
            task: 'do it',
            gate: 'done',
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

        // verify enqueued flag exists
        let files = await fs.readdir(tempDir);
        expect(files.some((f) => f.includes('.status=enqueued.flag'))).toBe(
          true,
        );

        // update status to inflight
        await setGoalStatus({
          slug: 'my-goal',
          status: {
            choice: 'inflight',
            reason: 'work started',
          },
          scopeDir: tempDir,
        });

        // verify enqueued flag removed, inflight flag exists
        files = await fs.readdir(tempDir);
        expect(files.some((f) => f.includes('.status=enqueued.flag'))).toBe(
          false,
        );
        expect(files.some((f) => f.includes('.status=inflight.flag'))).toBe(
          true,
        );
      });

      then('goal yaml is updated with new reason', async () => {
        // create a goal
        const goal = new AchieverGoal({
          slug: 'test-goal',
          why: new AchieverGoalWhy({
            ask: 'test',
            purpose: 'test',
            benefit: 'test',
          }),
          what: new AchieverGoalWhat({
            outcome: 'test',
          }),
          how: new AchieverGoalHow({
            task: 'test',
            gate: 'test',
            gateSelfAttestedWhy: 'the gate is a stand-in word in this fixture',
          }),
          status: new AchieverGoalStatus({
            choice: 'enqueued',
            reason: 'initial reason',
          }),
          source: 'peer:human',
          createdAt: '2026-04-02',
          updatedAt: '2026-04-02',
        });

        await setGoal({ goal, scopeDir: tempDir });

        // update with new reason
        const result = await setGoalStatus({
          slug: 'test-goal',
          status: {
            choice: 'fulfilled',
            reason: 'test passes 10 consecutive runs',
          },
          scopeDir: tempDir,
        });

        // verify yaml contains new reason
        const content = await fs.readFile(result.path, 'utf-8');
        expect(content).toContain('test passes 10 consecutive runs');
      });
    });

    when('[t1] goal not found', () => {
      then('error is thrown', async () => {
        await fs.mkdir(tempDir, { recursive: true });

        await expect(
          setGoalStatus({
            slug: 'nonexistent',
            status: {
              choice: 'fulfilled',
              reason: 'done',
            },
            scopeDir: tempDir,
          }),
        ).rejects.toThrow('goal not found: nonexistent');
      });
    });
  });

  given('[case3] scope dir mtime ahead of now', () => {
    // .why = regression guard; offset = seconds since dir creation, computed
    //        as floor((now - mtime)/1000). when the filesystem mtime is briefly
    //        ahead of now (timestamp resolution/clock skew), the raw value went
    //        negative and rendered as "00000-1" via padStart, which broke the
    //        numeric offset contract. offset must clamp at 0.
    const tempDir = path.join(
      os.tmpdir(),
      `test-setGoal-future-mtime-${Date.now()}`,
    );

    afterEach(async () => {
      await fs.rm(tempDir, { recursive: true, force: true });
    });

    when('[t0] goal is created', () => {
      then('offset stays non-negative (no dash in filename)', async () => {
        await fs.mkdir(tempDir, { recursive: true });

        // force the dir mtime one hour into the future
        const future = new Date(Date.now() + 60 * 60 * 1000);
        await fs.utimes(tempDir, future, future);

        const goal = new AchieverGoal({
          slug: 'future-goal',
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

        const result = await setGoal({ goal, scopeDir: tempDir });

        // the offset prefix must be a clean 7-digit number, never "00000-1"
        const fileName = path.basename(result.path);
        const offsetStr = fileName.split('.')[0] ?? '';
        expect(offsetStr).toMatch(/^\d{7}$/);
        expect(offsetStr).toEqual('0000000');
      });
    });
  });

  given('[case4] a slug that nests in another slug', () => {
    const tempDir = path.join(
      os.tmpdir(),
      `test-setGoal-nested-slug-${Date.now()}`,
    );
    const genGoalOf = (slug: string): AchieverGoal =>
      new AchieverGoal({
        slug,
        why: new AchieverGoalWhy({
          ask: 'ask',
          purpose: 'purpose',
          benefit: 'benefit',
        }),
        what: new AchieverGoalWhat({ outcome: 'outcome' }),
        how: new AchieverGoalHow({ task: 'task', gate: 'true' }),
        status: new AchieverGoalStatus({ choice: 'enqueued', reason: 'new' }),
        source: 'peer:human',
        createdAt: '2026-04-02',
        updatedAt: '2026-04-02',
      });

    afterEach(async () => {
      await fs.rm(tempDir, { recursive: true, force: true });
    });

    when('[t0] the outer slug is set aside', () => {
      then('the nested goal keeps its own status flag', async () => {
        await setGoal({ goal: genGoalOf('v1.fix'), scopeDir: tempDir });
        await setGoal({ goal: genGoalOf('fix'), scopeDir: tempDir });

        await setGoalStatus({
          slug: 'fix',
          status: {
            choice: 'declined',
            reason: 'not wanted',
            reasonStated: true,
          },
          scopeDir: tempDir,
        });

        const files = await fs.readdir(tempDir);
        expect(
          files.some((f) => f.endsWith('.v1.fix.status=enqueued.flag')),
        ).toBe(true);
        expect(files.some((f) => f.endsWith('.fix.status=declined.flag'))).toBe(
          true,
        );
      });
    });

    when('[t0b] the outer slug is read by name', () => {
      then('only the outer goal is returned', async () => {
        await setGoal({ goal: genGoalOf('v1.fix'), scopeDir: tempDir });
        await setGoal({ goal: genGoalOf('fix'), scopeDir: tempDir });

        const result = await getGoals({
          scopeDir: tempDir,
          filter: { slug: 'fix' },
        });

        expect(result.goals.map((g) => g.slug)).toEqual(['fix']);
      });
    });

    when('[t0c] a goal is set blocked with no stated reason', () => {
      then('the status halts and names what the reason owes', async () => {
        await setGoal({ goal: genGoalOf('fix'), scopeDir: tempDir });

        await expect(
          setGoalStatus({
            slug: 'fix',
            status: { choice: 'blocked', reason: 'status updated' },
            scopeDir: tempDir,
          }),
        ).rejects.toThrow("status 'blocked' owes a reason");
      });
    });

    when('[t1] a slug holds a slash', () => {
      then('the create is refused', async () => {
        await expect(
          setGoal({ goal: genGoalOf('../escape'), scopeDir: tempDir }),
        ).rejects.toThrow('unrecognized slug');
      });
    });
  });
});
