import type { TranscriptTurn } from '@src/domain.operations/reflect/occurrences/genTranscriptTurnFold';

/**
 * .what = the full text of a turn's last assistant text step; null when the turn held none
 * .why = an answer line is written in the clone's last words; a head cut could lose it
 */
export const asLastTextOfTurn = (input: {
  turn: TranscriptTurn;
}): string | null =>
  input.turn.steps.reduce<string | null>(
    (last, step) => (step.kind === 'text' ? step.text : last),
    null,
  );
