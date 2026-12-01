import type { InstinctConcerns } from './INSTINCT_CONCERNS_SCHEMA';

/**
 * .what = the concerns a filter dropped: in the full list, absent from the kept one
 * .why = the trail keeps both halves, so a drop is never silent
 */
export const asInstinctConcernsDropped = (input: {
  concernsAll: InstinctConcerns['concerns'];
  concernsKept: InstinctConcerns['concerns'];
}): InstinctConcerns['concerns'] =>
  input.concernsAll.filter((concern) => !input.concernsKept.includes(concern));
