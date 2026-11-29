/**
 * .what = narrows an unknown value to a string-keyed record
 * .why = a real type guard at the json boundary, never a cast (rule.forbid.as-cast)
 */
const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

/**
 * .what = the parsed value of one json line, or a tear marker where it does not parse
 */
const asParsedOrTorn = (input: {
  line: string;
}): { parsed: unknown } | { torn: true } => {
  try {
    return { parsed: JSON.parse(input.line) };
  } catch (error) {
    if (!(error instanceof SyntaxError)) throw error;
    return { torn: true };
  }
};

/**
 * .what = one line of a jsonl transcript as an entry, or null for a torn line
 * .why = a transcript may end mid-write; one torn line must not hide the turn before it, so a
 *        SyntaxError is tolerated. any other fault is a defect, and is thrown
 *
 * .note = a line that parses to aught but an object is no entry, and reads as torn too
 * .note = the hand run's full read and the daemon's slice read both parse through it, so the
 *         two never drift on which lines count as torn
 */
export const asTranscriptEntryOrNull = (input: {
  line: string;
}): Record<string, unknown> | null => {
  const read = asParsedOrTorn(input);
  if ('torn' in read) return null;
  return isRecord(read.parsed) ? read.parsed : null;
};
