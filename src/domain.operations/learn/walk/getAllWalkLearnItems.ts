/**
 * .what = the tag that opens a learn item: `prevent:` or `protect:`, or the bracket form
 */
const TAG_NONCAPTURE = '(?:\\[(?:prevent|protect)\\]|(?:prevent|protect):)';

/**
 * .what = the seam between two items on one line: a `;` before the next tag
 */
const RE_ITEM_SEAM = new RegExp(`;\\s+(?=${TAG_NONCAPTURE})`, 'i');

/**
 * .what = an item's tag and its text
 */
const RE_ITEM_LEAD = /^(?:\[(prevent|protect)\]|(prevent|protect):)\s*(.*)$/i;

/**
 * .what = the tag a matched item lead names, as one of the two tags
 * .why = a total function in place of a cast: any word that is not `protect` reads `prevent`,
 *        and RE_ITEM_LEAD admits only those two words, so the fallback never fires
 */
const asWalkLearnTag = (input: { word: string }): 'prevent' | 'protect' =>
  input.word.toLowerCase() === 'protect' ? 'protect' : 'prevent';

/**
 * .what = the tagged items of a learn stop, and every piece that carries no tag
 * .why = each lesson is either a defect to stop from a repeat or a practice to keep; an item
 *        that names neither is a note, not a lesson, so the stop refuses it by name
 */
export const getAllWalkLearnItems = (input: {
  say: string;
}): {
  items: { tag: 'prevent' | 'protect'; text: string }[];
  untagged: string[];
} => {
  const pieces = input.say
    .split(/\r?\n/)
    .flatMap((line) => line.split(RE_ITEM_SEAM))
    .map((piece) => piece.trim())
    .filter((piece) => piece.length > 0);
  const matched = pieces.map((piece) => ({
    piece,
    match: RE_ITEM_LEAD.exec(piece),
  }));
  return {
    items: matched
      .filter(({ match }) => match !== null)
      .map(({ match }) => ({
        tag: asWalkLearnTag({ word: (match![1] ?? match![2])! }),
        text: match![3]!.trim(),
      })),
    untagged: matched
      .filter(({ match }) => match === null)
      .map(({ piece }) => piece),
  };
};
