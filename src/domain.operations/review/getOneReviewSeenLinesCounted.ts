/**
 * .what = the words a look line must have to count: it names its rule and says what was seen
 * .why = a look of dots, a bare "ok", or one word names no rule and says naught seen
 *        (measured on PrimaLabs: 45 of 120 guarded runs answered with dots alone)
 */
export const WORDS_OF_LOOK_LINE_MIN = 3;

/**
 * .what = the text of the look example the prompt shows, after the rule path
 * .why = the prompt and the counter read one constant, so a host that copies the example
 *        earns no look line
 */
export const SEEN_EXAMPLE_TEXT =
  'the parts of the target you checked — what you saw in them';

/**
 * .what = how many of the look lines count as a look, by what each one says
 * .why = no look, no verdict. a line counts where it says what was seen, in words; dots, one
 *        line said over and over, or a bare "ok" count as no line
 *
 * .note = a word is a run of two or more letters; a line needs WORDS_OF_LOOK_LINE_MIN of them
 * .note = a line said again counts once, compared without case or edge space
 * .note = a line that copies the prompt's placeholder (`<what you saw>`) counts as no line: it
 *         says naught seen, however many words it has
 */
export const getOneReviewSeenLinesCounted = (input: {
  seen: string[];
}): number => {
  // the rule path before the first colon supplies no word, and no word of it counts where the
  // said part echoes it; a line with no colon says naught
  const asWords = (text: string): string[] => text.match(/\p{L}{2,}/gu) ?? [];
  const asPath = (line: string): string =>
    line.includes(':') ? line.slice(0, line.indexOf(':')) : '';
  const asSaid = (line: string): string =>
    line.includes(':') ? line.slice(line.indexOf(':') + 1) : '';

  // a dash of any kind reads as a space, so an echo of the example with another dash is an echo
  const asWithoutDashes = (text: string): string =>
    text.replace(/[-–—]/g, ' ').replace(/\s+/g, ' ');
  const example = asWithoutDashes(SEEN_EXAMPLE_TEXT.toLowerCase());

  const saidWithWords = input.seen
    .flatMap((line) => [line.trim().toLowerCase()])
    .filter((line) => !asSaid(line).includes('<what you saw>'))
    .filter((line) => !asWithoutDashes(asSaid(line)).includes(example))
    .flatMap((line) => {
      // a word of the rule path, echoed in the said part, says naught
      const wordsOfPath = new Set(asWords(asPath(line)));
      const words = asWords(asSaid(line)).filter(
        (word) => !wordsOfPath.has(word),
      );
      return words.length >= WORDS_OF_LOOK_LINE_MIN ? [words.join(' ')] : [];
    });

  // one claim said under many rule paths counts once
  return new Set(saidWithWords).size;
};
