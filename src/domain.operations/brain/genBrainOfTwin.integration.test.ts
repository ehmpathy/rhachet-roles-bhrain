import type { BrainChoice, ContextBrain } from 'rhachet';
import { getBrainAtomsByOpenRouter } from 'rhachet-brains-openrouter';
import { given, then, useBeforeAll, when } from 'test-fns';
import { z } from 'zod';

import { REPEATABLY_CONFIG } from '@src/.test/infra/repeatably';
import { RUN_BRAIN_TEST } from '@src/.test/utils/RUN_BRAIN_TEST';
import { genBrainOfTwin } from '@src/domain.operations/brain/genBrainOfTwin';
import { genReviewBrain } from '@src/domain.operations/brain/genReviewBrain';
import { asReviewRunSupplyOfAnswer } from '@src/domain.operations/review/asReviewRunSupplyOfAnswer';
import { asReviewThoughtOfAnswer } from '@src/domain.operations/review/asReviewThoughtOfAnswer';

/**
 * a brain of the slug, with the fields the twin reads; its ask is never sent
 */
const asBrainOfSlug = (slug: unknown): ContextBrain<BrainChoice> =>
  ({ brain: { choice: { slug } } }) as unknown as ContextBrain<BrainChoice>;

// the suite unlocks the test env, so it boots under it, as every live suite does
const creds = { keyrack: { owner: 'ehmpath', env: 'test' } } as const;

// the test registers the atoms it asks for, so it needs no peer suite to have done so first,
// and it leaves no trace: the atoms ride the call, never a shared registry
const brains = { atoms: getBrainAtomsByOpenRouter(), repls: [] };

describe('genBrainOfTwin', () => {
  given('[case1] a brain with no slug', () => {
    when('[t0] its twin is asked for', () => {
      then('it has no twin', async () => {
        const brain = asBrainOfSlug(undefined);
        expect(await genBrainOfTwin({ brain })).toEqual(null);
      });
    });
  });

  given('[case2] a brain whose slug names no twin', () => {
    when('[t0] its twin is asked for', () => {
      then('it has none to meet', async () => {
        const brain = asBrainOfSlug('anthropic/claude/code');
        expect(await genBrainOfTwin({ brain })).toEqual(null);
      });
    });
  });

  given('[case3] a tier the package registers', () => {
    when('[t0] its twin is booted', () => {
      then('the twin rides the floor slug the package registers', async () => {
        const { brain: tier } = await genReviewBrain({
          choice: 'openrouter/deepseek/flash',
          creds,
          brains,
        });
        const got = await genBrainOfTwin({ brain: tier, creds, brains });
        expect(got).not.toEqual(null);
        expect(got?.brain.choice.slug).toContain(
          '/floor&speed=min50tps&privacy=full&sort=throughput',
        );
      });
    });
  });

  given('[case4] a twin the package does not register', () => {
    when('[t0] its twin is asked for', () => {
      then('it is no twin', async () => {
        const brain = asBrainOfSlug('openrouter/no-such-family/no-such-tier');
        expect(await genBrainOfTwin({ brain })).toEqual(null);
      });
    });
  });

  // a live brain: runs only on BRAIN_LIVE=true (bulletin live-brain-tests-three-tiers)
  given.runIf(RUN_BRAIN_TEST)(
    '[case5] a real ask sent through the twin',
    () => {
      /**
       * .why = the boot above proves the slug is registered. this proves the provider
       *        serves it, and that the two fields the guard reads off an answer, the
       *        served host and the thought count, come back in the shape the readers
       *        expect (rule.require.external-contract-integration-tests). one tiny
       *        prompt, a fraction of a cent
       */
      when.repeatably(REPEATABLY_CONFIG)('[t0] one tiny ask is sent', () => {
        const scene = useBeforeAll(async () => {
          const { brain: tier } = await genReviewBrain({
            choice: 'openrouter/deepseek/flash',
            creds,
            brains,
          });
          const twin = await genBrainOfTwin({ brain: tier, creds, brains });
          if (!twin) throw new Error('the tier has no twin to ask');
          const answer = await twin.brain.choice.ask({
            role: { briefs: [] },
            prompt: 'reply with exactly: {"ack":"ack"}',
            schema: { output: z.object({ ack: z.string() }) },
          });
          return { answer, supply: asReviewRunSupplyOfAnswer({ answer }) };
        });

        then('the provider answered in the schema shape', () => {
          expect(typeof scene.answer.output.ack).toEqual('string');
        });

        then('the served host is named, as the re-ask promises', () => {
          expect(typeof scene.supply.provider).toEqual('string');
        });

        then('the thought count reads as a count or as unreported', () => {
          const thought = asReviewThoughtOfAnswer({ answer: scene.answer });
          expect(thought === null || Number.isFinite(thought)).toEqual(true);
        });
      });
    },
  );
});
