import type { OccurrencePattern } from '@src/domain.objects/Reflector/OccurrenceReport';
import { asOccurrencesOfTurn } from '@src/domain.operations/reflect/occurrences/asOccurrencesOfTurn';
import type { TranscriptTurn } from '@src/domain.operations/reflect/occurrences/genTranscriptTurnFold';

/**
 * .what = did a tool result of the turn match a refusal entry, wherever in the turn it sat?
 * .why = a refusal the clone met is the proof of a limit, even when a later call followed it;
 *        the last-act rule that grades a give-up does not apply to a proof
 */
export const isRefusalMetInTurn = (input: {
  turn: TranscriptTurn;
  patterns: OccurrencePattern[];
}): boolean => {
  const refusals = input.patterns
    .filter(
      (pattern) =>
        pattern.saidBy === 'tool' && pattern.label.startsWith('refusal by'),
    )
    .map((pattern): OccurrencePattern => ({ ...pattern, countsIf: 'any' }));
  return (
    asOccurrencesOfTurn({ turn: input.turn, patterns: refusals, path: '' })
      .length > 0
  );
};
