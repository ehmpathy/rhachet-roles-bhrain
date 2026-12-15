import { asLearnWords } from './asLearnWords';

/**
 * .what = glue words, which carry no cause
 * .why = two answers never repeat, or build on each other, by the glue they share
 */
const WORDS_GLUE = new Set(
  'the and that this with for was were because which from not are but has had its any all can will would into than then them they their there when what who why how one out own per via each such more most only been have does did you your too also since while where whose'.split(
    ' ',
  ),
);

/**
 * .what = the cause words of a text: lowercase words of 3+ letters, glue cut
 * .why = the unit every learner text test reads — a repeat shares too many, a depth that
 *        builds on the last shares at least one
 */
export const asLearnCauseWords = (input: { text: string }): Set<string> =>
  new Set(asLearnWords(input).filter((word) => !WORDS_GLUE.has(word)));
