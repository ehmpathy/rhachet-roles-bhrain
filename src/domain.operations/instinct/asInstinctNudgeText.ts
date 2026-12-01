import { asInstinctConcernLeaves } from './asInstinctConcernLeaves';
import type { InstinctOfRole } from './asInstinctsConfig';
import type { InstinctConcerns } from './INSTINCT_CONCERNS_SCHEMA';

/**
 * .what = the words a nudge says to the seat: each recorded contradiction under its own header,
 *         then each judged concern under the instinct that raised it
 * .why = a flag is a nudge, never a verdict: it reminds the seat to do the read itself. a
 *        contradiction is a fact about a record, never an instinct's question, so it is never
 *        signed with an instinct's purpose
 */
export const asInstinctNudgeText = (input: {
  instinct: Pick<InstinctOfRole, 'slug' | 'purpose'>;
  concerns: InstinctConcerns['concerns'];
  contradictions: InstinctConcerns['concerns'];
}): string => {
  const isContradiction = (concern: InstinctConcerns['concerns'][number]) =>
    input.contradictions.some(
      (each) =>
        each.claim === concern.claim && each.concern === concern.concern,
    );
  const recorded = input.concerns.filter(isContradiction);
  const judged = input.concerns.filter((each) => !isContradiction(each));
  return [
    ...(recorded.length > 0
      ? [
          '🫧 records: a cited record does not hold',
          ...asInstinctConcernLeaves({ concerns: recorded, indent: '   ' }),
        ]
      : []),
    ...(recorded.length > 0 && judged.length > 0 ? [''] : []),
    ...(judged.length > 0
      ? [
          `🫧 instinct ${input.instinct.slug}: ${input.instinct.purpose}`,
          ...asInstinctConcernLeaves({ concerns: judged, indent: '   ' }),
        ]
      : []),
    '',
    'this is your instinct, not the human. do the read yourself, then answer each: back it with `read:` (or keep it: `rhx skepticism.record set`), mark it `guess:`, or revise it.',
  ].join('\n');
};
