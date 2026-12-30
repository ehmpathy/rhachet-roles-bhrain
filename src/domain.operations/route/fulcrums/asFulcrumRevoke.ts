/**
 * .what = whether a call can be taken back, as a fulcrum's head declares it; null where it does
 *         not say, says a word that is neither, or still has the template's `two-way | one-way`
 * .why = a word that is neither must not read as two-way, since that would let the dispute
 *        through. a caller refuses it, and asks `reckless` in the body only where no word is there
 */
export const asFulcrumRevoke = (input: {
  raw: string | null | undefined;
}): 'one-way' | 'two-way' | null => {
  const matched = input.raw?.match(
    /^[`*_"']*(one|two)-way\b(?![`*_"']*\s*\|)/i,
  );
  const word = matched?.[1]?.toLowerCase();
  if (word === 'one') return 'one-way';
  if (word === 'two') return 'two-way';
  return null;
};
