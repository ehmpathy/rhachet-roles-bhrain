import { isInstinctLineMarked } from './isInstinctLineMarked';

/**
 * .what = the judged text with every line that states its own basis removed
 * .why = it decides whether a brain is asked at all: an empty result means every line is backed,
 *        so the ask is skipped at no cost
 *
 * .note = it never shapes what the brain reads. a claim whose `read:` sits on the next line would
 *         reach the brain bare, and be flagged for a basis the seat did state; the live eval of
 *         2026-11-27 measured that at 3 of 3 on each such case. the brain reads the whole reply,
 *         and `asInstinctConcernsOffMarkedLines` keeps a marked line unflaggable
 */
export const asInstinctTextPrefiltered = (input: { text: string }): string =>
  input.text
    .split('\n')
    .filter((line) => !isInstinctLineMarked({ line }))
    .join('\n')
    .trim();
