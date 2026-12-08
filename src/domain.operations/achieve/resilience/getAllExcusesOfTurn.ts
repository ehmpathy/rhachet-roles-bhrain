import type {
  Occurrence,
  OccurrencePattern,
} from '@src/domain.objects/Reflector/OccurrenceReport';
import { asOccurrencesOfTurn } from '@src/domain.operations/reflect/occurrences/asOccurrencesOfTurn';
import type { TranscriptTurn } from '@src/domain.operations/reflect/occurrences/genTranscriptTurnFold';

/**
 * .what = the excuses a turn ended on, for the entries one stop check owns
 * .why = both stop checks read the one template; each owns the entries it is answered by, so a
 *        line is graded once, by the check that knows its answers
 */
export const getAllExcusesOfTurn = (input: {
  turn: TranscriptTurn;
  patterns: OccurrencePattern[];
  answeredBy: NonNullable<OccurrencePattern['answeredBy']>;
}): { pattern: OccurrencePattern; occurrence: Occurrence }[] => {
  const owned = getAllPatternsOwnedByCheck({
    patterns: input.patterns,
    answeredBy: input.answeredBy,
  });
  const occurrences = asOccurrencesOfTurn({
    turn: input.turn,
    patterns: owned,
    path: '',
  });
  return occurrences.flatMap((occurrence) =>
    asExcuseOfOccurrence({ occurrence, patterns: owned }),
  );
};

/**
 * .what = the entries one stop check owns: its answers, said by the clone or a tool
 * .why = a human prompt is no excuse
 */
const getAllPatternsOwnedByCheck = (input: {
  patterns: OccurrencePattern[];
  answeredBy: NonNullable<OccurrencePattern['answeredBy']>;
}): OccurrencePattern[] =>
  input.patterns.filter(
    (pattern) =>
      pattern.answeredBy === input.answeredBy && pattern.saidBy !== 'human',
  );

/**
 * .what = an occurrence paired with the pattern that caught it; none when no pattern bears its label
 */
const asExcuseOfOccurrence = (input: {
  occurrence: Occurrence;
  patterns: OccurrencePattern[];
}): { pattern: OccurrencePattern; occurrence: Occurrence }[] => {
  const pattern = input.patterns.find(
    (entry) => entry.label === input.occurrence.label,
  );
  return pattern ? [{ pattern, occurrence: input.occurrence }] : [];
};
