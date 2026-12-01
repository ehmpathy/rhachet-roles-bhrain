import { asInstinctNudgeText } from './asInstinctNudgeText';
import type { InstinctPlan } from './asInstinctPlansOfStop';
import type { InstinctResult } from './stepInstinct';

/**
 * .what = the faults and the nudge texts of a set of asks: the hard ones of a stop, or the soft
 * .why = a rejected ask is a fault that fails open; a fulfilled ask with concerns is a nudge,
 *        which holds the stop when hard, and is printed when soft
 * .note = `settled` is `Promise.allSettled` over `plans`, which keeps input order by contract,
 *         so the pair is made here, once, and the caller never pairs by index
 */
export const asInstinctAsksSettled = (input: {
  plans: InstinctPlan[];
  settled: PromiseSettledResult<InstinctResult>[];
}): {
  faults: Array<{ slug: string; fault: string }>;
  texts: string[];

  /**
   * .what = the words that hold the stop: every nudge text, joined; null when none spoke
   */
  held: string | null;
} => {
  const asks = input.plans.map((plan, index) => ({
    plan,
    outcome: input.settled[index]!,
  }));
  const texts = asks.flatMap(({ plan, outcome }) =>
    outcome.status === 'fulfilled' &&
    outcome.value.status !== 'planned' &&
    outcome.value.concerns.length > 0
      ? [
          asInstinctNudgeText({
            instinct: plan.instinct,
            concerns: outcome.value.concerns,
            contradictions: outcome.value.contradictions,
          }),
        ]
      : [],
  );
  return {
    texts,
    held: texts.length > 0 ? texts.join('\n\n') : null,
    faults: asks.flatMap(({ plan, outcome }) =>
      outcome.status === 'rejected'
        ? [
            {
              slug: plan.instinct.slug,
              fault:
                outcome.reason instanceof Error
                  ? outcome.reason.message
                  : String(outcome.reason),
            },
          ]
        : [],
    ),
  };
};
