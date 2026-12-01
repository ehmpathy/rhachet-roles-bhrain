/**
 * .what = the key of one daemon ask: its session and the cursor offset it reads from
 * .why = a claim marker reads fresh only for the ask that wrote it, so a retry must carry the same
 *        key. the cursor moves only once a verdict lands, so a retry reads from the same offset;
 *        its range end can grow (an open turn gains entries after a failed ask), so the end is
 *        left out of the key, or the retry would read its own claim as a flag the seat ignored
 */
export const asInstinctAskKey = (input: {
  sessionKey: string;
  range: { from: number; to: number };
}): string => `${input.sessionKey}:${input.range.from}`;
