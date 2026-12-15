import { asLearnWords } from '../asLearnWords';
import { isLearnTextRepeat } from '../isLearnTextRepeat';
import { asReflectionSolidCount } from './asReflectionSolidCount';
import { REFLECT_RULES } from './REFLECT_RULES';
import type { Reflection } from './Reflection';

/**
 * .what = the words that mark a promise held in memory
 * .why = a solid fix refuses or fires on its own; a fix that leans on a brain to recall it
 *        is fluid at best
 */
const PATTERN_PROMISE =
  /\b(remember to|next time|i will check|i'll check|keep in mind|be more careful|try to)\b/i;

/**
 * .what = the count of lowercase words of 3+ letters in a text
 */
const asWordCount = (input: { text: string }): number =>
  asLearnWords(input).length;

/**
 * .what = every reason a wide fix is refused; empty when it lands
 * .why = the seven fixes must differ in kind, each names who lands it, and at least four
 *        must be mechanisms; a fix that puts that floor out of reach is refused at once,
 *        never at close
 */
export const getAllReflectFixRefusals = (input: {
  reflection: Reflection;
  k: number;
  fix: string;
  kind: string | null;
  owner: string;
}): string[] => {
  const isKindKnown = input.kind === 'solid' || input.kind === 'fluid';
  const isThin =
    input.fix.length < REFLECT_RULES.fixCharsMin ||
    asWordCount({ text: input.fix }) < REFLECT_RULES.fixWordsMin;
  const isOwnerAbsent = input.owner.trim().length < REFLECT_RULES.ownerCharsMin;
  const repeats = input.reflection.wides
    .filter((wide) => isLearnTextRepeat({ a: input.fix, b: wide.fix }))
    .map(
      (wide) =>
        `--fix repeats wide ${wide.k}: the seven fixes must differ in kind, not in words`,
    );
  const isPromise = input.kind === 'solid' && PATTERN_PROMISE.test(input.fix);
  const solidAfter =
    asReflectionSolidCount({ reflection: input.reflection }) +
    (input.kind === 'solid' ? 1 : 0);
  const left = REFLECT_RULES.wides - input.k;
  const isSolidOutOfReach = solidAfter + left < REFLECT_RULES.solidMin;
  return [
    ...(isKindKnown
      ? []
      : [`--kind takes solid | fluid, not '${input.kind ?? ''}'`]),
    ...(isThin
      ? [
          `--fix is thin: it needs ${REFLECT_RULES.fixCharsMin}+ chars and ${REFLECT_RULES.fixWordsMin}+ words that name the change and where it lands (got ${input.fix.length} chars)`,
        ]
      : []),
    ...(isOwnerAbsent
      ? ['--owner is required: the seat or repo that lands the fix']
      : []),
    ...repeats,
    ...(isPromise
      ? [
          'a solid fix is a mechanism that refuses or fires; "remember", "next time", "i will check" is a promise held in memory, and that is fluid at best',
        ]
      : []),
    ...(isSolidOutOfReach
      ? [
          `only ${solidAfter} solid after this fix with ${left} left: the reflection needs ${REFLECT_RULES.solidMin} solid of ${REFLECT_RULES.wides}, and this fix makes that out of reach. make it a mechanism`,
        ]
      : []),
  ];
};
