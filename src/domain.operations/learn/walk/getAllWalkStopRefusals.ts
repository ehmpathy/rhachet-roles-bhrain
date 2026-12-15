import { asLearnClip as asClip } from '../asLearnClip';
import { asLearnWords as asWords } from '../asLearnWords';
import { isLearnTextRepeat } from '../isLearnTextRepeat';
import { getAllWalkLearnItems } from './getAllWalkLearnItems';
import { WALK_RULES, type WalkStopKey } from './WALK_RULES';
import type { Walk } from './Walk';

/**
 * .what = every reason a stop's --say is refused; empty when it lands
 * .why = a thin or restated stop is a walk not taken; the learn stop owes each lesson a tag
 */
export const getAllWalkStopRefusals = (input: {
  walk: Walk;
  key: WalkStopKey;
  say: string;
}): string[] => {
  // the say must carry a point: enough chars, words, and distinct words
  const words = asWords({ text: input.say });
  const isThin =
    input.say.length < WALK_RULES.sayCharsMin ||
    words.length < WALK_RULES.sayWordsMin ||
    new Set(words).size < WALK_RULES.sayWordsMin * 0.6;
  const refusalsThin = isThin
    ? [
        `--say is thin: it needs ${WALK_RULES.sayCharsMin}+ chars and ${WALK_RULES.sayWordsMin}+ words that say a point (got ${input.say.length} chars). a thin stop is a walk not taken`,
      ]
    : [];

  // each stop looks from a new place
  const refusalsRepeat = input.walk.stops
    .filter((stop) => isLearnTextRepeat({ a: input.say, b: stop.say }))
    .map(
      (stop) =>
        `--say repeats the ${stop.key} stop: each stop looks from a new place, it never restates one`,
    );

  // the learn stop owes a tag per item, and each item a point
  if (input.key !== 'learn') return [...refusalsThin, ...refusalsRepeat];
  const { items, untagged } = getAllWalkLearnItems({ say: input.say });
  const refusalsLearn = [
    ...untagged.map(
      (piece) =>
        `learn item is untagged: '${asClip({ text: piece, n: 60 })}'. every item starts with \`prevent:\` (a defect to stop from a repeat) or \`protect:\` (what worked, to keep), one item per line`,
    ),
    ...(untagged.length === 0 && items.length === 0
      ? ['learn needs at least one tagged item: `prevent: …` or `protect: …`']
      : []),
    ...items
      .filter((item) => item.text.length < WALK_RULES.itemCharsMin)
      .map(
        (item) =>
          `learn item '${item.tag}: ${asClip({ text: item.text, n: 40 })}' is thin: ${WALK_RULES.itemCharsMin}+ chars after the tag, say what and why`,
      ),
  ];
  return [...refusalsThin, ...refusalsRepeat, ...refusalsLearn];
};
