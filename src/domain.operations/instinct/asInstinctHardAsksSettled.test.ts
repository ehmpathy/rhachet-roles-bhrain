import { given, then, when } from 'test-fns';

import { asInstinctHardAsksSettled } from './asInstinctHardAsksSettled';
import type { InstinctPlan } from './asInstinctPlansOfStop';

const asPlan = (input: { slug: string }): InstinctPlan => ({
  instinct: {
    slug: input.slug,
    purpose: `purpose of ${input.slug}`,
    filter: 'reply',
    rules: [],
    refs: [],
    nudge: 'hard',
    requires: null,
    replayRate: 0.95,
  },
  nudge: 'hard',
});

describe('asInstinctHardAsksSettled', () => {
  given(
    '[case1] three hard asks: one faulted, one with a concern, one clean',
    () => {
      const plans = [
        asPlan({ slug: 'faulted' }),
        asPlan({ slug: 'flagged' }),
        asPlan({ slug: 'clean' }),
      ];
      const settled: Parameters<
        typeof asInstinctHardAsksSettled
      >[0]['settled'] = [
        { status: 'rejected', reason: new Error('the ask timed out') },
        {
          status: 'fulfilled',
          value: {
            status: 'skipped',
            reason: 'no unbacked text left after the prefilter',
            concerns: [{ claim: 'it deploys', concern: 'no read backs it' }],
            contradictions: [],
            logDir: null,
          },
        },
        {
          status: 'fulfilled',
          value: {
            status: 'skipped',
            reason: 'no unbacked text left after the prefilter',
            concerns: [],
            contradictions: [],
            logDir: null,
          },
        },
      ];

      when('[t0] the outcomes are read', () => {
        const result = asInstinctHardAsksSettled({ plans, settled });

        then('the rejected ask is a fault named by its own slug', () => {
          expect(result.faults).toEqual([
            { slug: 'faulted', fault: 'the ask timed out' },
          ]);
        });

        then(
          'only the ask with a concern yields a nudge text, under its own slug',
          () => {
            expect(result.texts).toHaveLength(1);
            expect(result.texts[0]).toContain('🫧 instinct flagged');
            expect(result.texts[0]).toContain('no read backs it');
          },
        );
      });
    },
  );
});
