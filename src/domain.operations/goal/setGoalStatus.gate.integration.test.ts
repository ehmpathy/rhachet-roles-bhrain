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

const genGoal = (input: {
  slug: string;
  gate: string;
  gateSelfAttestedWhy?: string;
}): AchieverGoal =>
  new AchieverGoal({
    slug: input.slug,
    why: new AchieverGoalWhy({
      ask: 'ask',
      purpose: 'purpose',
      benefit: 'benefit',
    }),
    what: new AchieverGoalWhat({ outcome: 'outcome' }),
    how: new AchieverGoalHow({
      task: 'task',
      gate: input.gate,
      gateSelfAttestedWhy: input.gateSelfAttestedWhy,
    }),
    status: new AchieverGoalStatus({ choice: 'enqueued', reason: 'initial' }),
    source: 'peer:human',
    createdAt: '2026-04-02',
    updatedAt: '2026-04-02',
  });

const asScopeDir = (): Promise<string> =>
  fs.mkdtemp(path.join(os.tmpdir(), 'goal-gate-'));

const CLOSE_CHOICES = [
  ['declined', 'the ask conflicts with a settled rule'],
  ['deferred', 'resumes when the release freeze lifts'],
] as const;

describe('setGoalStatus, the done check on a close', () => {
  given('[case1] a goal whose gate exits 1', () => {
    when('[t0] it is closed as fulfilled', () => {
      const scene = useThen('set, close attempt, get', async () => {
        const scopeDir = await asScopeDir();
        await setGoal({
          goal: genGoal({ slug: 'g', gate: 'exit 1' }),
          scopeDir,
        });
        const attempt = await setGoalStatus({
          slug: 'g',
          status: { choice: 'fulfilled', reason: 'done' },
          scopeDir,
        }).then(
          () => null,
          (error: Error) => error,
        );
        const { goals } = await getGoals({ scopeDir });
        return { attempt, goals };
      });

      then('the close is refused', () => {
        expect(scene.attempt?.message).toContain('is not proven done');
      });

      then('the goal stays open', () => {
        expect(scene.goals[0]?.status.choice).toEqual('enqueued');
      });
    });
  });

  given('[case2] a goal whose gate exits 0', () => {
    when('[t0] it is closed as fulfilled', () => {
      const result = useThen('set, close, get', async () => {
        const scopeDir = await asScopeDir();
        await setGoal({
          goal: genGoal({ slug: 'g', gate: 'true' }),
          scopeDir,
        });
        await setGoalStatus({
          slug: 'g',
          status: { choice: 'fulfilled', reason: 'done' },
          scopeDir,
        });
        return getGoals({ scopeDir });
      });

      then('the gate closes the goal', () => {
        expect(result.goals[0]?.status.choice).toEqual('fulfilled');
      });
    });
  });

  given('[case3] a prose gate that carries its why', () => {
    when('[t0] it is closed as fulfilled', () => {
      const result = useThen('set, close, get', async () => {
        const scopeDir = await asScopeDir();
        await setGoal({
          goal: genGoal({
            slug: 'g',
            gate: 'a human reads the page',
            gateSelfAttestedWhy: 'no command can judge a page by eye',
          }),
          scopeDir,
        });
        await setGoalStatus({
          slug: 'g',
          status: { choice: 'fulfilled', reason: 'done' },
          scopeDir,
        });
        return getGoals({ scopeDir });
      });

      then('it closes with no run', () => {
        expect(result.goals[0]?.status.choice).toEqual('fulfilled');
      });
    });
  });

  CLOSE_CHOICES.forEach(([choice, reason]) => {
    given(`[case4] a goal closed as ${choice}`, () => {
      when('[t0] the close carries no stated reason', () => {
        const scene = useThen('set, close attempt', async () => {
          const scopeDir = await asScopeDir();
          await setGoal({
            goal: genGoal({ slug: 'g', gate: 'exit 1' }),
            scopeDir,
          });
          const attempt = await setGoalStatus({
            slug: 'g',
            status: { choice, reason: 'status updated' },
            scopeDir,
          }).then(
            () => null,
            (error: Error) => error,
          );
          return { attempt };
        });

        then('the close is refused, and the goal stays open', () => {
          expect(scene.attempt?.message).toContain('owes a reason');
        });
      });

      when('[t1] the close states a reason', () => {
        const result = useThen('set, close, get', async () => {
          const scopeDir = await asScopeDir();
          await setGoal({
            goal: genGoal({ slug: 'g', gate: 'exit 1' }),
            scopeDir,
          });
          // the gate does not run: the goal is set aside, not done
          await setGoalStatus({
            slug: 'g',
            status: { choice, reason, reasonStated: true },
            scopeDir,
          });
          return getGoals({ scopeDir });
        });

        then('the goal closes with that reason', () => {
          expect(result.goals[0]?.status).toMatchObject({ choice, reason });
        });
      });
    });
  });

  given('[case6] a gate that fails, is cured, and then passes', () => {
    when('[t0] the close is refused, cured, and retried', () => {
      const scene = useThen('refuse, cure, retry', async () => {
        const scopeDir = await asScopeDir();
        const marker = path.join(scopeDir, 'cured.flag');
        await setGoal({
          goal: genGoal({ slug: 'g', gate: `test -f ${marker}` }),
          scopeDir,
        });

        // the done check fails: the close is refused
        const refused = await setGoalStatus({
          slug: 'g',
          status: { choice: 'fulfilled', reason: 'done' },
          scopeDir,
        }).then(
          () => null,
          (error: Error) => error,
        );
        const afterRefusal = (await getGoals({ scopeDir })).goals[0]?.status
          .choice;

        // the clone runs the cure the check names, then retries the close
        await fs.writeFile(marker, 'cured');
        await setGoalStatus({
          slug: 'g',
          status: { choice: 'fulfilled', reason: 'done' },
          scopeDir,
        });
        const afterRetry = (await getGoals({ scopeDir })).goals[0]?.status
          .choice;
        return { refused, afterRefusal, afterRetry };
      });

      then('the first close is refused as not proven done', () => {
        expect(scene.refused?.message).toContain('is not proven done');
      });

      then('the goal is open, never blocked, after the refusal', () => {
        expect(scene.afterRefusal).toEqual('enqueued');
      });

      then('the retried close passes and the goal is fulfilled', () => {
        expect(scene.afterRetry).toEqual('fulfilled');
      });
    });
  });

  given('[case5] a prose gate with no why', () => {
    when('[t0] it is closed as fulfilled', () => {
      const error = useThen('set, close attempt', async () => {
        const scopeDir = await asScopeDir();
        await setGoal({
          goal: genGoal({ slug: 'g', gate: 'a human reads the page' }),
          scopeDir,
        });
        const caught = await setGoalStatus({
          slug: 'g',
          status: { choice: 'fulfilled', reason: 'done' },
          scopeDir,
        }).catch((thrown: Error & { metadata?: { hint?: string } }) => thrown);
        return {
          isError: caught instanceof Error,
          metadata: JSON.stringify((caught as { metadata?: unknown }).metadata),
        };
      });

      then('the refusal names the escape for a prose gate', () => {
        expect(error.isError).toEqual(true);
        expect(error.metadata).toContain('--how.gate.self-attested-why');
      });
    });
  });
});
