import { given, then, when } from 'test-fns';

import { asInstinctPlansOfStop } from './asInstinctPlansOfStop';
import type { InstinctOfRole } from './asInstinctsConfig';

const asInstinct = (input: {
  slug: string;
  nudge: InstinctOfRole['nudge'];
  replayRate: number | null;
  toggle: 'enabled' | 'disabled';
}) => ({
  slug: input.slug,
  purpose: `purpose of ${input.slug}`,
  filter: 'reply' as const,
  rules: [],
  refs: [],
  nudge: input.nudge,
  requires: null,
  replayRate: input.replayRate,
  toggle: input.toggle,
});

describe('asInstinctPlansOfStop', () => {
  given(
    '[case1] three instincts: one disabled, one soft, one hard past the gate',
    () => {
      const instincts = [
        asInstinct({
          slug: 'off',
          nudge: 'soft',
          replayRate: null,
          toggle: 'disabled',
        }),
        asInstinct({
          slug: 'quiet',
          nudge: 'soft',
          replayRate: null,
          toggle: 'enabled',
        }),
        asInstinct({
          slug: 'loud',
          nudge: 'hard',
          replayRate: 0.95,
          toggle: 'enabled',
        }),
      ];

      when('[t0] the stop was never held', () => {
        then(
          'the disabled is dropped, and each enabled lands in its nudge',
          () => {
            const plans = asInstinctPlansOfStop({
              instincts,
              isStopHeldBefore: false,
            });
            expect(plans.enabled.map((plan) => plan.instinct.slug)).toEqual([
              'quiet',
              'loud',
            ]);
            expect(plans.soft.map((plan) => plan.instinct.slug)).toEqual([
              'quiet',
            ]);
            expect(plans.hard.map((plan) => plan.instinct.slug)).toEqual([
              'loud',
            ]);
          },
        );
      });

      when('[t1] the stop was held once', () => {
        then('the hard instinct runs soft: the loop guard', () => {
          const plans = asInstinctPlansOfStop({
            instincts,
            isStopHeldBefore: true,
          });
          expect(plans.hard).toEqual([]);
          expect(plans.soft.map((plan) => plan.instinct.slug)).toEqual([
            'quiet',
            'loud',
          ]);
        });
      });
    },
  );
});
