import type { InstinctConcerns } from './INSTINCT_CONCERNS_SCHEMA';

/**
 * .what = the concerns split into fresh (never flagged this session) and unanswered (flagged
 *         before, the claim still unbacked)
 * .why = the loop guard says the fresh and records the unanswered as the miss
 */
export const asInstinctConcernsByFreshness = (input: {
  marked: Array<{
    concern: InstinctConcerns['concerns'][number];
    isFresh: boolean;
  }>;
}): {
  concernsFresh: InstinctConcerns['concerns'];
  concernsUnanswered: InstinctConcerns['concerns'];
} => ({
  concernsFresh: input.marked.flatMap((one) =>
    one.isFresh ? [one.concern] : [],
  ),
  concernsUnanswered: input.marked.flatMap((one) =>
    one.isFresh ? [] : [one.concern],
  ),
});
