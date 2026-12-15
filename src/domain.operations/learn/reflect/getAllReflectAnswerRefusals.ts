import { asLearnCauseWords } from '../asLearnCauseWords';
import { asLearnWords as asWords } from '../asLearnWords';
import { isLearnTextRepeat } from '../isLearnTextRepeat';
import { getAllReflectCaseTells } from './getAllReflectCaseTells';
import { REFLECT_RULES } from './REFLECT_RULES';
import type { Reflection } from './Reflection';

/**
 * .what = whether a why falls under the floor of length, words, or distinct words
 */
const isWhyThin = (input: { why: string }): boolean => {
  const words = asWords({ text: input.why });
  return (
    input.why.length < REFLECT_RULES.whyCharsMin ||
    words.length < REFLECT_RULES.whyWordsMin ||
    new Set(words).size < REFLECT_RULES.whyWordsMin * 0.6
  );
};

/**
 * .what = whether a skepticized answer falls under the floor of length or words
 */
const isSkepThin = (input: { skepticized: string }): boolean =>
  input.skepticized.length < REFLECT_RULES.skepCharsMin ||
  asWords({ text: input.skepticized }).length < REFLECT_RULES.skepWordsMin;

/**
 * .what = every reason a depth answer is refused; empty when it lands
 * .why = a thin answer is the same shallow thought in fewer words, a sideways answer leaves
 *        the last cause rather than climbs from it, a repeat restates a cause, and depth 7 must
 *        state the class; all are named at once so the caller fixes them in one retry. the
 *        sideways law, not a turn clock, sets the pace: each depth builds on the last answer
 */
export const getAllReflectAnswerRefusals = (input: {
  reflection: Reflection;
  n: number;
  why: string;
  skepticized: string;
}): string[] => {
  const thin = [
    ...(isWhyThin({ why: input.why })
      ? [
          `--why is thin: it needs ${REFLECT_RULES.whyCharsMin}+ chars and ${REFLECT_RULES.whyWordsMin}+ words that say a cause (got ${input.why.length} chars). a thin why is the same shallow answer in fewer words`,
        ]
      : []),
    ...(isSkepThin({ skepticized: input.skepticized })
      ? [
          `--skepticized is thin: it needs ${REFLECT_RULES.skepCharsMin}+ chars: the strongest case that the why is wrong, then the revision (got ${input.skepticized.length} chars)`,
        ]
      : []),
  ];
  // depth N>1 builds on depth N-1: it shares a cause word with that why or its revision
  const depthPrior =
    input.n > 1
      ? (input.reflection.depths.find((depth) => depth.n === input.n - 1) ??
        null)
      : null;
  const wordsPrior = depthPrior
    ? asLearnCauseWords({ text: `${depthPrior.why} ${depthPrior.skepticized}` })
    : null;
  const sideways =
    wordsPrior &&
    ![...asLearnCauseWords({ text: input.why })].some((word) =>
      wordsPrior.has(word),
    )
      ? [
          `depth ${input.n} goes sideways: it shares no cause word with depth ${input.n - 1}'s why or skepticized revision. name the cause of THAT answer, in its own words`,
        ]
      : [];
  const repeats = input.reflection.depths.flatMap((depth) => [
    ...(isLearnTextRepeat({ a: input.why, b: depth.why })
      ? [
          `--why repeats depth ${depth.n}: each depth climbs one cause above the last, it never restates one`,
        ]
      : []),
    ...(isLearnTextRepeat({ a: input.skepticized, b: depth.skepticized })
      ? [`--skepticized repeats depth ${depth.n}'s: argue against THIS why`]
      : []),
  ]);
  const tells =
    input.n === REFLECT_RULES.depths
      ? getAllReflectCaseTells({ text: input.why })
      : [];
  const classed = tells.length
    ? [
        `depth ${REFLECT_RULES.depths} names ${tells.join(' and ')}: it must state the class, a law of any seat, any repo, any day. strip the case`,
      ]
    : [];
  return [...thin, ...sideways, ...repeats, ...classed];
};
