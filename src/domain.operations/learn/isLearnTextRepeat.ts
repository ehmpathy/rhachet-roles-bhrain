import { asLearnCauseWords } from './asLearnCauseWords';

/**
 * .what = the share of cause words two texts must share to read as a repeat
 * .why = one bar for every learner skill that refuses a restated answer (reflect, walk)
 */
const REPEAT_OVERLAP = 0.6;

/**
 * .what = the share of the smaller set of cause words that the other text also holds
 * .why = the smaller set is the denominator, so a short answer that restates a long one reads
 *        as the repeat it is, rather than diluted by the long one's extra words
 */
const asWordOverlap = (input: { a: string; b: string }): number => {
  const wordsA = asLearnCauseWords({ text: input.a });
  const wordsB = asLearnCauseWords({ text: input.b });
  if (!wordsA.size || !wordsB.size) return 0;
  const both = [...wordsA].filter((word) => wordsB.has(word)).length;
  return both / Math.min(wordsA.size, wordsB.size);
};

/**
 * .what = a text with case folded and runs of whitespace collapsed
 */
const asTextFolded = (input: { text: string }): string =>
  input.text.toLowerCase().replace(/\s+/g, ' ').trim();

/**
 * .what = whether two answers repeat each other
 * .why = each answer (a depth, a fix, a walk stop) must look from a new place; a restated
 *        thought is no new one, so near the same words, or one text held whole in the other, repeats
 */
export const isLearnTextRepeat = (input: { a: string; b: string }): boolean => {
  const foldedA = asTextFolded({ text: input.a });
  const foldedB = asTextFolded({ text: input.b });
  if (foldedA === foldedB) return true;
  const isLongEnough = Math.min(foldedA.length, foldedB.length) >= 60;
  if (isLongEnough && (foldedA.includes(foldedB) || foldedB.includes(foldedA)))
    return true;
  return asWordOverlap(input) >= REPEAT_OVERLAP;
};
